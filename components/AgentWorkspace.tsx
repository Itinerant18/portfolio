"use client";

import ToolStepsList from "@/components/ToolStepsList";
import {
  INITIAL_AGENT_SESSIONS,
  INTERVIEW_SCOPE_NOTES,
  RESUME_DIFFS,
  runLocalAgentTurn,
  type AgentChatMode,
  type AgentReviewState,
  type AgentSession,
  type AgentSessionId,
  type AgentTurn,
} from "@/data/agentSessions";
import { PROJECTS } from "@/src/data/projects";
import { useIDEStore } from "@/store/useIDEStore";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  VscAdd,
  VscArrowRight,
  VscArrowUp,
  VscCheck,
  VscCode,
  VscCopy,
  VscDiff,
  VscEdit,
  VscEye,
  VscFileCode,
  VscLayoutSidebarRight,
  VscMail,
  VscOpenPreview,
} from "react-icons/vsc";

type MobilePane = "sessions" | "chat" | "review";

const MODE_LABELS: { id: AgentChatMode; label: string; hint: string }[] = [
  { id: "ask", label: "Ask", hint: "Answer from local portfolio data" },
  { id: "plan", label: "Plan", hint: "Build a shortlist or tailoring diff" },
  { id: "agent", label: "Agent", hint: "Update review pane & jump to files" },
];

function statusDotClass(status: AgentSession["status"]) {
  if (status === "completed") return "bg-[var(--green)]";
  if (status === "review") return "bg-[var(--accent)]";
  return "bg-[var(--fg-dim)]";
}

function statusLabel(status: AgentSession["status"]) {
  if (status === "completed") return "ready";
  if (status === "review") return "review";
  return "idle";
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function AgentWorkspace() {
  const router = useRouter();
  const agentSessionsOpen = useIDEStore((s) => s.agentSessionsOpen);
  const agentReviewOpen = useIDEStore((s) => s.agentReviewOpen);
  const toggleAgentReview = useIDEStore((s) => s.toggleAgentReview);
  const setEditorMode = useIDEStore((s) => s.setEditorMode);
  const openFile = useIDEStore((s) => s.openFile);

  const [sessions, setSessions] = useState<AgentSession[]>(INITIAL_AGENT_SESSIONS);
  const [activeId, setActiveId] = useState<AgentSessionId>("explore-projects");
  const [composerMode, setComposerMode] = useState<AgentChatMode>("agent");
  const [model, setModel] = useState<"Auto" | "Local Guide">("Auto");
  const [input, setInput] = useState("");
  const [showContext, setShowContext] = useState(false);
  const [runningSteps, setRunningSteps] = useState<Record<string, number>>({});
  const [pending, setPending] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>("chat");
  const [isDesktop, setIsDesktop] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const update = () => setIsDesktop(window.innerWidth >= 1024);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeId) ?? sessions[0],
    [activeId, sessions],
  );

  useEffect(() => {
    setComposerMode(activeSession.mode);
  }, [activeSession.id, activeSession.mode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession.messages.length, pending]);

  useEffect(() => {
    const handleFocus = () => {
      inputRef.current?.focus();
    };
    const handleAgentAsk = (event: Event) => {
      const question = (event as CustomEvent<string>).detail;
      if (!question) return;
      const targetId: AgentSessionId = /experience|work|seple|go|scope/i.test(question)
        ? "interview-prep"
        : /contact|email|hire/i.test(question)
          ? "contact-aniket"
          : /pitch|tailor|resume/i.test(question)
            ? "tailor-pitch"
            : "explore-projects";
      setActiveId(targetId);
      setMobilePane("chat");
      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== targetId) return session;
          const dup = session.messages.some(
            (m) =>
              m.role === "user" &&
              m.content.trim().toLowerCase() === question.trim().toLowerCase(),
          );
          if (dup) return session;
          const result = runLocalAgentTurn(question, "ask", session);
          return {
            ...session,
            status: "review",
            messages: [
              ...session.messages,
              { id: makeId("u"), role: "user", mode: "ask", content: question },
              {
                id: makeId("a"),
                role: "assistant",
                mode: "ask",
                steps: result.steps,
                content: result.content,
              },
            ],
            review: result.reviewPatch ? { ...session.review, ...result.reviewPatch } : session.review,
          };
        }),
      );
    };

    window.addEventListener("focus-ai-input", handleFocus);
    window.addEventListener("agent-ask", handleAgentAsk);
    return () => {
      window.removeEventListener("focus-ai-input", handleFocus);
      window.removeEventListener("agent-ask", handleAgentAsk);
    };
  }, []);

  const updateReview = (patch: Partial<AgentReviewState>) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? { ...s, review: { ...s.review, ...patch } } : s)),
    );
  };

  const toggleProjectInShortlist = (id: string) => {
    const current = activeSession.review.projectIds;
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id].slice(-4);
    updateReview({ projectIds: next });
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be blocked in restricted contexts; still give transient UI feedback.
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApproveDraft = () => {
    const { to, subject, body } = activeSession.review.draft;
    const params = new URLSearchParams({ subject, body });
    window.location.href = `mailto:${to}?${params.toString().replaceAll("+", "%20")}`;
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? { ...s, status: "completed" } : s)),
    );
    setCopiedKey("draft-approved");
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  const openInEditor = (file: string, route?: string) => {
    openFile(file);
    setEditorMode("editor");
    if (route) router.push(route);
  };

  const handleResetSession = () => {
    const seed = INITIAL_AGENT_SESSIONS.find((s) => s.id === activeSession.id);
    if (!seed) return;
    setSessions((prev) => prev.map((s) => (s.id === seed.id ? { ...seed } : s)));
    setInput("");
    setEditingDraft(false);
  };

  const handleSend = (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || pending) return;

    const userMsg: AgentTurn = {
      id: makeId("u"),
      role: "user",
      mode: composerMode,
      content: trimmed,
    };
    const asstId = makeId("a");
    const localResult = runLocalAgentTurn(trimmed, composerMode, activeSession);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setInput("");
    setPending(true);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              status: "review",
              messages: [
                ...s.messages,
                userMsg,
                {
                  id: asstId,
                  role: "assistant",
                  mode: composerMode,
                  steps: localResult.steps,
                  content: reduced ? localResult.content : "",
                },
              ],
            }
          : s,
      ),
    );

    const finish = (finalContent: string) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeSession.id) return s;
          return {
            ...s,
            status: "review",
            messages: s.messages.map((m) =>
              m.id === asstId ? { ...m, content: finalContent } : m,
            ),
            review: localResult.reviewPatch
              ? { ...s.review, ...localResult.reviewPatch }
              : s.review,
          };
        }),
      );
      setRunningSteps((prev) => {
        const next = { ...prev };
        delete next[asstId];
        return next;
      });
      setPending(false);
      if (localResult.navigateRoute) {
        openInEditor(activeSession.targetFile, localResult.navigateRoute);
      }
    };

    if (reduced) {
      finish(localResult.content);
      return;
    }

    // Progressive honest reveal of local steps (~180ms per step).
    const stepCount = localResult.steps.length;
    setRunningSteps((prev) => ({ ...prev, [asstId]: 1 }));
    localResult.steps.forEach((_, idx) => {
      if (idx === 0) return;
      window.setTimeout(() => {
        setRunningSteps((prev) => ({ ...prev, [asstId]: idx + 1 }));
      }, idx * 180);
    });

    window.setTimeout(async () => {
      if (model === "Auto" && composerMode === "ask") {
        try {
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: [{ role: "user", content: trimmed }],
            }),
          });
          if (response.ok && response.body) {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            let text = "";
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const events = buffer.split("\n\n");
              buffer = events.pop() ?? "";
              for (const ev of events) {
                for (const line of ev.split("\n").filter((l) => l.startsWith("data: "))) {
                  const data = line.slice(6);
                  if (data === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(data) as { text?: string };
                    if (parsed.text) text += parsed.text;
                  } catch {
                    continue;
                  }
                }
              }
            }
            if (text.trim()) {
              finish(text);
              return;
            }
          }
        } catch {
          // Fall back cleanly to honest local response.
        }
      }
      finish(localResult.content);
    }, Math.max(220, stepCount * 180 + 80));
  };

  const contextOptions = ["@projects", "@parry", "@seple", "@skills", "@experience"];
  const comparedProjects = activeSession.review.projectIds
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p);
  const currentDiff = RESUME_DIFFS[activeSession.review.diffRole];

  const sessionsPane = (
    <aside
      aria-label="Agent sessions"
      data-agent-pane="sessions"
      className="flex h-full min-h-0 flex-col border-r border-[var(--border)] bg-[var(--bg-soft)]"
    >
      <div className="flex h-[35px] shrink-0 items-center justify-between border-b border-[var(--border-soft)] px-3">
        <div className="flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-dim)]">
          <VscCode size={14} className="text-[var(--accent)]" aria-hidden="true" />
          <span>Agents</span>
        </div>
        <button
          type="button"
          onClick={handleResetSession}
          title="Reset active session"
          aria-label="Reset active session"
          className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
        >
          <VscAdd size={15} />
        </button>
      </div>

      <div className="ide-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {sessions.map((session) => {
          const isActive = session.id === activeSession.id;
          return (
            <button
              key={session.id}
              type="button"
              aria-current={isActive ? "true" : undefined}
              onClick={() => {
                setActiveId(session.id);
                setMobilePane("chat");
              }}
              className={`inset-focus relative flex flex-col gap-1 rounded-[var(--r-control)] border px-3 py-2.5 text-left transition-colors ${
                isActive
                  ? "border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                  : "border-transparent bg-transparent text-[var(--fg)] hover:bg-[var(--bg)]"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-[var(--accent)]"
                />
              )}
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass(session.status)}`}
                />
                <span className="truncate font-mono text-[13px] font-medium">
                  {session.title}
                </span>
                <span className="ml-auto font-mono text-[11px] uppercase text-[var(--fg-dim)]">
                  {statusLabel(session.status)}
                </span>
              </div>
              <div className="pl-4 font-sans text-[12px] leading-4 text-[var(--fg-dim)]">
                {session.subtitle}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 pl-4 font-mono text-[11px] text-[var(--fg-dim)]">
                <span className="rounded-[var(--r-chrome)] border border-[var(--border-soft)] bg-[var(--bg)] px-1.5 py-0.5 uppercase">
                  {session.mode}
                </span>
                <span className="truncate">{session.targetFile}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-[var(--border-soft)] p-3">
        <button
          type="button"
          onClick={() => setEditorMode("editor")}
          className="inset-focus flex h-8 w-full items-center justify-between gap-2 whitespace-nowrap rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <span>To Editor</span>
          <span className="text-[var(--fg-dim)]">Ctrl+Shift+L</span>
        </button>
      </div>
    </aside>
  );

  const chatPane = (
    <section
      aria-label="Agent conversation"
      data-agent-pane="chat"
      className="flex h-full min-h-0 min-w-0 flex-col bg-[var(--bg)]"
    >
      {/* Header */}
      <div className="flex h-[35px] shrink-0 items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-soft)] px-3">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[12px]">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass(activeSession.status)}`}
          />
          <span className="truncate font-semibold text-[var(--text-primary)]">
            {activeSession.title}
          </span>
          <span className="hidden text-[var(--fg-dim)] sm:inline">·</span>
          <span className="hidden truncate text-[var(--fg-dim)] sm:inline">
            {activeSession.targetFile}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            title={`Open ${activeSession.targetFile} in Editor`}
            aria-label={`Open ${activeSession.targetFile} in Editor`}
            onClick={() => openInEditor(activeSession.targetFile, activeSession.targetRoute)}
            className="inset-focus inline-flex h-7 items-center gap-1.5 rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <VscOpenPreview size={13} aria-hidden="true" />
            <span className="hidden sm:inline">Open in Editor</span>
          </button>
          <button
            type="button"
            onClick={toggleAgentReview}
            aria-pressed={agentReviewOpen}
            aria-label="Toggle review pane"
            title="Toggle review pane"
            className={`inset-focus hidden h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] lg:flex ${
              agentReviewOpen
                ? "border border-[var(--border)] bg-[var(--bg-card)] text-[var(--accent)]"
                : "text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
            }`}
          >
            <VscLayoutSidebarRight size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="ide-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-6"
      >
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5">
          {activeSession.messages.map((msg) => {
            const isAsst = msg.role === "assistant";
            const running = runningSteps[msg.id];
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                className={`flex flex-col gap-1.5 ${isAsst ? "items-start" : "items-end"}`}
              >
                <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--fg-dim)]">
                  {isAsst ? (
                    <>
                      <span className="flex h-5 w-5 items-center justify-center rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)] text-[var(--accent)]">
                        <VscCode size={12} aria-hidden="true" />
                      </span>
                      <span>Agent</span>
                    </>
                  ) : (
                    <span>You</span>
                  )}
                  {msg.mode && (
                    <span className="rounded-[var(--r-chrome)] border border-[var(--border-soft)] bg-[var(--bg-soft)] px-1.5 py-0.5 text-[11px] uppercase text-[var(--fg-dim)]">
                      {msg.mode}
                    </span>
                  )}
                </div>

                {isAsst && msg.steps?.length ? (
                  <ToolStepsList
                    steps={msg.steps}
                    defaultOpen={msg.id.startsWith("seed-")}
                    runningCount={running}
                  />
                ) : null}

                {msg.content ? (
                  <div
                    className={`w-full rounded-[var(--r-card)] border px-4 py-3 text-[14px] leading-6 ${
                      isAsst
                        ? "border-[var(--border-soft)] bg-[var(--bg-soft)] text-[var(--fg)]"
                        : "border-[var(--accent-deep)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                    }`}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        ul: ({ children }) => <ul className="mb-2 space-y-1 last:mb-0">{children}</ul>,
                        li: ({ children }) => (
                          <li className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                            <span>{children}</span>
                          </li>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>
                        ),
                        code: ({ children }) => (
                          <code className="rounded-[var(--r-chrome)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--accent)]">
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                ) : running !== undefined ? (
                  <div className="font-mono text-[12px] text-[var(--fg-dim)]">
                    Assembling local response...
                  </div>
                ) : null}
              </motion.div>
            );
          })}

          {/* Contextual Suggestions */}
          <div className="flex flex-wrap gap-2 pt-1">
            {activeSession.suggestions.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                disabled={pending}
                className="inset-focus rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1.5 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-[var(--border-soft)] bg-[var(--bg-soft)] p-3 sm:px-6">
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Ask / Plan / Agent Segmented Picker */}
            <div
              role="group"
              aria-label="Agent composer mode"
              className="inline-flex h-7 items-center rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] p-[2px]"
            >
              {MODE_LABELS.map((item) => {
                const active = composerMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    title={item.hint}
                    onClick={() => setComposerMode(item.id)}
                    className={`inset-focus h-full rounded-[var(--r-chrome)] px-2.5 font-mono text-[12px] leading-none ${
                      active
                        ? "bg-[var(--bg-card)] font-medium text-[var(--accent)]"
                        : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={showContext}
                  onClick={() => setShowContext((o) => !o)}
                  className="inset-focus flex h-7 items-center rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-[12px] text-[var(--fg-dim)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
                >
                  @ Add context
                </button>
                {showContext && (
                  <div className="absolute bottom-full right-0 z-20 mb-1 min-w-[144px] rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                    {contextOptions.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setInput((prev) =>
                            prev.includes(chip) ? prev : `${prev ? prev.trimEnd() + " " : ""}${chip} `,
                          );
                          setShowContext(false);
                          inputRef.current?.focus();
                        }}
                        className="inset-focus flex h-8 w-full items-center px-3 text-left font-mono text-[12px] text-[var(--fg)] hover:bg-[var(--bg-card)]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <select
                aria-label="Select agent model"
                value={model}
                onChange={(e) => setModel(e.target.value as "Auto" | "Local Guide")}
                className="inset-focus h-7 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-[12px] text-[var(--fg)]"
              >
                <option value="Auto">Auto</option>
                <option value="Local Guide">Local Guide</option>
              </select>
            </div>
          </div>

          <div className="relative rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg)] focus-within:border-[var(--accent)]">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              aria-label="Send instruction to portfolio agent"
              placeholder={
                composerMode === "ask"
                  ? "Ask about projects, SEPLE impact, or stack..."
                  : composerMode === "plan"
                    ? "Plan a shortlist or tailor a pitch for a role..."
                    : "Filter projects, prepare a pitch diff, or draft outreach..."
              }
              className="w-full resize-none bg-transparent px-3 pb-10 pt-2.5 font-sans text-[14px] leading-5 text-[var(--fg)] outline-none placeholder:text-[var(--fg-dim)]"
            />
            <div className="absolute bottom-2 left-3 right-2 flex items-center justify-between">
              <span className="font-mono text-[12px] text-[var(--fg-dim)]">
                {composerMode.toUpperCase()}
                <span className="hidden sm:inline"> · local steps visible</span>
                {" · Enter to send"}
              </span>
              <button
                type="button"
                aria-label="Send agent prompt"
                onClick={() => handleSend()}
                disabled={!input.trim() || pending}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--fg-on-accent)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-card)] disabled:text-[var(--fg-dim)]"
              >
                <VscArrowUp size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const reviewPane = (
    <aside
      aria-label="Review and diff pane"
      data-agent-pane="review"
      className="flex h-full min-h-0 flex-col border-l border-[var(--border)] bg-[var(--bg-soft)]"
    >
      <div className="flex h-[35px] shrink-0 items-center justify-between border-b border-[var(--border-soft)] px-3">
        <div className="flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-dim)]">
          <VscDiff size={14} className="text-[var(--green)]" aria-hidden="true" />
          <span>Review</span>
        </div>
        <span className="rounded-[var(--r-chrome)] border border-[var(--border-soft)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-dim)]">
          {activeSession.review.kind}
        </span>
      </div>

      <div className="ide-scrollbar flex flex-1 flex-col gap-4 overflow-y-auto p-3">
        {/* What Changed Card */}
        <div className="rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg)] p-3">
          <div className="mb-1 flex items-center justify-between gap-2">
            <h2 className="font-mono text-[13px] font-semibold text-[var(--text-primary)]">
              {activeSession.review.title}
            </h2>
            <span className="font-mono text-[11px] text-[var(--green)]">staged</span>
          </div>
          <p className="font-sans text-[12.5px] leading-5 text-[var(--fg-dim)]">
            {activeSession.review.summary}
          </p>
          {activeSession.review.whatChanged.length > 0 && (
            <ul className="mt-2.5 flex flex-col gap-1 border-t border-[var(--border-soft)] pt-2 font-mono text-[12px] text-[var(--fg)]">
              {activeSession.review.whatChanged.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-[var(--green)]" aria-hidden="true">+</span>
                  <span className="font-sans text-[12px] leading-4 text-[var(--fg)]">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Comparison Table */}
        {activeSession.review.kind === "comparison" && (
          <div className="flex flex-col gap-3">
            <div className="overflow-x-auto rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg)]">
              <table className="w-full min-w-[260px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--border-soft)] bg-[var(--bg-card)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--fg-dim)]">
                    <th className="px-2.5 py-2">Project</th>
                    <th className="px-2.5 py-2">Type</th>
                    <th className="px-2.5 py-2">Stack</th>
                  </tr>
                </thead>
                <tbody>
                  {comparedProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="border-b border-[var(--border-soft)] last:border-b-0"
                    >
                      <td className="px-2.5 py-2 align-top font-mono text-[12px] font-medium text-[var(--text-primary)]">
                        {project.title}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-2 align-top font-mono text-[11px] text-[var(--accent)]">
                        {project.category}
                      </td>
                      <td className="px-2.5 py-2 align-top font-sans text-[12px] leading-4 text-[var(--fg-dim)]">
                        {project.stack.slice(0, 3).join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                Toggle compared projects (max 4)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PROJECTS.filter((p) => p.featured).map((project) => {
                  const selected = activeSession.review.projectIds.includes(project.id);
                  return (
                    <button
                      key={project.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleProjectInShortlist(project.id)}
                      className={`inset-focus rounded-[var(--r-control)] border px-2 py-1 font-mono text-[11px] ${
                        selected
                          ? "border-[var(--accent-deep)] bg-[var(--accent-deep)] font-semibold"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-dim)] hover:text-[var(--fg)]"
                      }`}
                      style={selected ? { color: "var(--fg-on-accent)" } : undefined}
                    >
                      {project.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openInEditor("src/projects.ts", "/projects")}
              className="inset-focus flex h-9 items-center justify-center gap-2 rounded-[var(--r-control)] border border-[var(--accent-deep)] bg-[var(--accent-deep)] font-mono text-[12px] font-semibold"
              style={{ color: "var(--fg-on-accent)" }}
            >
              <span>Inspect full grid in /projects</span>
              <VscArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Resume-Tailoring Diff */}
        {activeSession.review.kind === "diff" && (
          <div className="flex flex-col gap-3">
            <div
              role="group"
              aria-label="Target role for resume diff"
              className="inline-flex h-8 w-full items-center rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] p-[2px]"
            >
              {(["genai", "fullstack"] as const).map((role) => {
                const active = activeSession.review.diffRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateReview({ diffRole: role })}
                    className={`inset-focus h-full flex-1 rounded-[var(--r-chrome)] font-mono text-[12px] ${
                      active
                        ? "bg-[var(--bg-card)] font-medium text-[var(--accent)]"
                        : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {role === "genai" ? "GenAI / Agents" : "Full-Stack"}
                  </button>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg)] font-mono text-[12px] leading-5">
              <div className="flex items-center gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1.5 text-[11px] text-[var(--fg-dim)]">
                <VscFileCode size={13} aria-hidden="true" />
                <span className="truncate">resume-summary.diff ({currentDiff.label})</span>
              </div>
              <div className="divide-y divide-[var(--border-soft)]">
                {currentDiff.lines.map((line, i) => (
                  <div
                    key={`${line.kind}-${i}`}
                    className={`flex items-start gap-2 px-3 py-2 ${
                      line.kind === "add"
                        ? "bg-[color-mix(in_srgb,var(--green)_10%,transparent)] text-[var(--fg)]"
                        : line.kind === "remove"
                          ? "bg-[color-mix(in_srgb,var(--error)_10%,transparent)] text-[var(--fg-dim)] line-through"
                          : "text-[var(--fg-dim)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`shrink-0 font-semibold ${
                        line.kind === "add"
                          ? "text-[var(--green)]"
                          : line.kind === "remove"
                            ? "text-[var(--error)]"
                            : "text-[var(--fg-dim)]"
                      }`}
                    >
                      {line.kind === "add" ? "+" : line.kind === "remove" ? "−" : " "}
                    </span>
                    <span className="font-sans text-[12.5px] leading-5">{line.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopy(
                  currentDiff.lines
                    .filter((l) => l.kind !== "remove")
                    .map((l) => l.text)
                    .join("\n"),
                  "diff-copy",
                )
              }
              className="inset-focus flex h-9 items-center justify-center gap-2 rounded-[var(--r-control)] border border-[var(--accent-deep)] bg-[var(--accent-deep)] font-mono text-[12px] font-semibold"
              style={{ color: "var(--fg-on-accent)" }}
            >
              {copiedKey === "diff-copy" ? (
                <>
                  <VscCheck size={14} aria-hidden="true" />
                  <span>Approved &amp; copied</span>
                </>
              ) : (
                <>
                  <VscCopy size={14} aria-hidden="true" />
                  <span>Approve &amp; copy pitch</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Architecture & Scope Notes */}
        {activeSession.review.kind === "scope" && (
          <div className="flex flex-col gap-2.5">
            {INTERVIEW_SCOPE_NOTES.map((note) => (
              <div
                key={note.area}
                className="rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg)] p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                    {note.area}
                  </span>
                  <span
                    className={`rounded-[var(--r-chrome)] border px-1.5 py-0.5 font-mono text-[11px] ${
                      note.status === "direct"
                        ? "border-[var(--green)] text-[var(--green)]"
                        : "border-[var(--accent-deep)] text-[var(--accent)]"
                    }`}
                  >
                    {note.status}
                  </span>
                </div>
                <p className="font-sans text-[12.5px] leading-5 text-[var(--fg-dim)]">
                  {note.detail}
                </p>
              </div>
            ))}
            <button
              type="button"
              onClick={() => openInEditor("src/experience.ts", "/experience")}
              className="inset-focus flex h-9 items-center justify-center gap-2 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Open experience git log</span>
              <VscArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Contact Draft Preview with Approve / Edit */}
        {activeSession.review.kind === "contact-draft" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                Manual approval required
              </span>
              <button
                type="button"
                onClick={() => setEditingDraft((v) => !v)}
                className="inset-focus inline-flex h-7 items-center gap-1 rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)]"
              >
                {editingDraft ? <VscEye size={13} /> : <VscEdit size={13} />}
                <span>{editingDraft ? "Preview" : "Edit"}</span>
              </button>
            </div>

            <div className="rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[12px]">
              <div className="mb-2 flex items-center gap-2 border-b border-[var(--border-soft)] pb-2">
                <span className="text-[var(--fg-dim)]">to:</span>
                <span className="truncate text-[var(--accent)]">{activeSession.review.draft.to}</span>
              </div>

              {editingDraft ? (
                <div className="flex flex-col gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-[var(--fg-dim)]">subject:</span>
                    <input
                      type="text"
                      value={activeSession.review.draft.subject}
                      onChange={(e) =>
                        updateReview({
                          draft: { ...activeSession.review.draft, subject: e.target.value },
                        })
                      }
                      className="rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1.5 font-sans text-[13px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-[var(--fg-dim)]">body:</span>
                    <textarea
                      rows={5}
                      value={activeSession.review.draft.body}
                      onChange={(e) =>
                        updateReview({
                          draft: { ...activeSession.review.draft, body: e.target.value },
                        })
                      }
                      className="resize-y rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1.5 font-sans text-[13px] leading-5 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="font-sans text-[13px] font-semibold text-[var(--text-primary)]">
                    {activeSession.review.draft.subject}
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-[12.5px] leading-5 text-[var(--fg)]">
                    {activeSession.review.draft.body}
                  </pre>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleApproveDraft}
                className="inset-focus flex h-9 items-center justify-center gap-2 rounded-[var(--r-control)] border border-[var(--accent-deep)] bg-[var(--accent-deep)] font-mono text-[12px] font-semibold"
                style={{ color: "var(--fg-on-accent)" }}
              >
                {copiedKey === "draft-approved" ? (
                  <>
                    <VscCheck size={14} aria-hidden="true" />
                    <span>Opening email draft</span>
                  </>
                ) : (
                  <>
                    <VscMail size={14} aria-hidden="true" />
                    <span>Approve &amp; open draft</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => openInEditor("src/contact.css", "/contact")}
                className="inset-focus flex h-8 items-center justify-center gap-1.5 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>Open full contact.css</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );

  const desktopCols = [
    agentSessionsOpen ? "248px" : null,
    "minmax(0, 1fr)",
    agentReviewOpen ? "352px" : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      data-agents-window="true"
      className="flex h-full min-h-0 w-full flex-col bg-[var(--bg)] text-[var(--fg)]"
    >
      {/* Mobile 3-pane segmented switcher */}
      <div
        role="tablist"
        aria-label="Agents window panes"
        className="flex h-9 shrink-0 items-center border-b border-[var(--border)] bg-[var(--bg-soft)] px-2 lg:hidden"
      >
        {(
          [
            { id: "sessions", label: "Sessions" },
            { id: "chat", label: "Chat" },
            { id: "review", label: "Review" },
          ] as const
        ).map((tab) => {
          const active = mobilePane === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobilePane(tab.id)}
              className={`inset-focus flex h-full flex-1 items-center justify-center border-b-2 font-mono text-[12px] ${
                active
                  ? "border-[var(--accent)] font-semibold text-[var(--text-primary)]"
                  : "border-transparent text-[var(--fg-dim)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Single responsive pane tree (avoids duplicate refs and ARIA landmarks) */}
      {isDesktop ? (
        <div
          className="grid min-h-0 flex-1 overflow-hidden transition-[grid-template-columns] duration-200"
          style={{ gridTemplateColumns: desktopCols }}
        >
          {agentSessionsOpen ? sessionsPane : null}
          {chatPane}
          {agentReviewOpen ? reviewPane : null}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-hidden">
          {mobilePane === "sessions" ? sessionsPane : mobilePane === "review" ? reviewPane : chatPane}
        </div>
      )}
    </div>
  );
}

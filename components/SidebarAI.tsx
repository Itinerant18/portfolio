"use client";

import ToolStepsList from "@/components/ToolStepsList";
import { runLocalAgentTurn, type AgentChatMode, type ToolStep } from "@/data/agentSessions";
import { localAnswer } from "@/data/localAnswer";
import { type ChatMessage, useIDEStore } from "@/store/useIDEStore";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  VscAdd, VscArrowRight, VscClose,
  VscCode, VscLayoutSidebarLeft
} from "react-icons/vsc";

function createMessage(role: "user" | "assistant", content: string): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
  };
}

export default function SidebarAI() {
  const chatMessages = useIDEStore((state) => state.chatMessages);
  const addMessage = useIDEStore((state) => state.addMessage);
  const updateLastMessage = useIDEStore((state) => state.updateLastMessage);
  const clearChat = useIDEStore((state) => state.clearChat);
  const toggleAIPanel = useIDEStore((state) => state.toggleAIPanel);
  const closeMobilePanels = useIDEStore((state) => state.closeMobilePanels);
  const editorMode = useIDEStore((state) => state.editorMode);
  const setEditorMode = useIDEStore((state) => state.setEditorMode);
  const [input, setInput] = useState("");
  const [model, setModel] = useState<"Auto" | "Local Guide">("Auto");
  const [chatMode, setChatMode] = useState<AgentChatMode>("ask");
  const [stepsById, setStepsById] = useState<Record<string, ToolStep[]>>({});
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [pending, setPending] = useState(false);
  const [flash, setFlash] = useState(false);
  const isAgent = editorMode === "agent";
  const contextOptions = ["@projects", "@parry", "@seple", "@skills", "@experience"];
  const visibleMessages = chatMessages.filter((m) => m.id !== "assistant-welcome");
  const suggestions = [
    "What projects has Aniket built?",
    "What is Aniket's current tech stack?",
    "Tell me about Aniket's work experience",
    "How can I contact Aniket?",
  ];
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, pending]);

  useEffect(() => {
    const handleFocus = () => {
      inputRef.current?.focus();
    };
    const handleAgentAsk = (event: Event) => {
      const question = (event as CustomEvent<string>).detail;
      if (!question) return;
      // Avoid duplicating identical Q&A exchanges in history.
      const existing = useIDEStore.getState().chatMessages;
      if (existing.some((m) => m.role === "user" && m.content.trim().toLowerCase() === question.trim().toLowerCase())) {
        return;
      }
      const userMsg = createMessage("user", question);
      const localRun = runLocalAgentTurn(question, "ask", undefined, { hasReviewPane: false });
      const replyMsg = createMessage("assistant", localRun.content);
      setStepsById((prev) => ({ ...prev, [replyMsg.id]: localRun.steps }));
      addMessage(userMsg);
      addMessage(replyMsg);
    };

    window.addEventListener("focus-ai-input", handleFocus);
    window.addEventListener("agent-ask", handleAgentAsk);
    return () => {
      window.removeEventListener("focus-ai-input", handleFocus);
      window.removeEventListener("agent-ask", handleAgentAsk);
    };
  }, [addMessage]);

  function handleNewChat() {
    setFlash(true);
    setTimeout(() => {
      clearChat();
      setInput("");
      setPending(false);
      setFlash(false);
    }, 300);
  }

  async function handleSend() {
    const trimmed = input.trim();

    if (!trimmed || pending) {
      return;
    }

    const newUserMsg = createMessage("user", trimmed);
    const streamingMsg: ChatMessage = {
      id: `streaming-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role: "assistant",
      content: "",
    };

    addMessage(newUserMsg);
    setInput("");

    if (model === "Local Guide" || chatMode !== "ask") {
      const localRun = runLocalAgentTurn(trimmed, chatMode, undefined, { hasReviewPane: false });
      const replyMsg = createMessage("assistant", localRun.content);
      setStepsById((prev) => ({ ...prev, [replyMsg.id]: localRun.steps }));
      addMessage(replyMsg);
      return;
    }

    addMessage(streamingMsg);
    setPending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...chatMessages, newUserMsg].map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("AI service unavailable");
      }

      let received = false;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          const dataLines = event
            .split("\n")
            .filter((line) => line.startsWith("data: "))
            .map((line) => line.slice(6));

          for (const data of dataLines) {
            if (data === "[DONE]") {
              continue;
            }

            try {
              const parsed = JSON.parse(data) as {
                text?: string;
                error?: string;
              };

              if (parsed.error) {
                throw new Error(parsed.error);
              }

              if (parsed.text) {
                received = true;
                updateLastMessage(parsed.text);
              }
            } catch (error) {
              if (error instanceof SyntaxError) {
                continue;
              }

              throw error;
            }
          }
        }
      }
      if (!received) throw new Error("Empty response");
    } catch {
      const localRun = runLocalAgentTurn(trimmed, chatMode, undefined, { hasReviewPane: false });
      setStepsById((prev) => ({ ...prev, [streamingMsg.id]: localRun.steps }));
      useIDEStore.setState((state) => ({
        chatMessages: state.chatMessages.map((message, index) =>
          index === state.chatMessages.length - 1
            ? {
                ...message,
                content: localRun.content || localAnswer(trimmed),
              }
            : message,
        ),
      }));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-[var(--bg-soft)] text-[13px] font-sans text-[var(--fg)] select-none">
      {/* Header */}
      <div className="flex h-[35px] shrink-0 items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-soft)] px-3">
        <div className="flex items-center gap-2 min-w-0">
          <VscCode className="shrink-0 text-[var(--accent)]" size={14} aria-hidden="true" />
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--green)]" aria-hidden="true" />
          <span className="truncate font-mono text-[12px] leading-4 font-semibold uppercase tracking-[0.06em] text-[var(--text-primary)]">
            {isAgent ? "Agent Mode" : "AI Assistant"}
          </span>
          {isAgent && (
            <span className="rounded-[var(--r-chrome)] border border-[var(--accent-deep)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[12px] leading-none text-[var(--accent)]">
              Agent
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setEditorMode("agent")}
            title="Open Agents Window (Ctrl+Shift+L)"
            aria-label="Open Agents Window"
            className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--accent)]"
          >
            <VscLayoutSidebarLeft size={15} />
          </button>
          <button
            type="button"
            onClick={handleNewChat}
            title="New Chat"
            aria-label="New Chat"
            className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
          >
            <VscAdd size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) closeMobilePanels();
              else toggleAIPanel();
            }}
            title="Close AI Panel"
            aria-label="Close AI Panel"
            className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
          >
            <VscClose size={16} />
          </button>
        </div>
      </div>

      {/* Model + Context Row */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg)] px-3 py-2">
        <label className="flex items-center gap-1.5 font-mono text-[12px] text-[var(--fg-dim)]">
          <span className="sr-only">Model</span>
          <select
            aria-label="Select assistant model"
            value={model}
            onChange={(e) => setModel(e.target.value as "Auto" | "Local Guide")}
            className="h-7 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-2 font-mono text-[12px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
          >
            <option value="Auto">Auto</option>
            <option value="Local Guide">Local Guide</option>
          </select>
        </label>
        <div className="relative">
          <button
            type="button"
            aria-expanded={showContextMenu}
            onClick={() => setShowContextMenu((open) => !open)}
            className="flex h-7 items-center rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-2 font-mono text-[12px] text-[var(--fg-dim)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
          >
            @ Add context
          </button>
          {showContextMenu && (
            <div className="absolute right-0 top-full z-20 mt-1 min-w-[140px] rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
              {contextOptions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setInput((prev) => (prev.includes(chip) ? prev : `${prev ? prev.trimEnd() + " " : ""}${chip} `));
                    setShowContextMenu(false);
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
      </div>

      {/* Agent Chat Container */}
      <div ref={scrollRef} className="ide-scrollbar flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">

        {/* Chat History */}
        <motion.div
          animate={{ opacity: flash ? [1, 0, 1] : 1 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col gap-4"
        >
          {visibleMessages.length === 0 && !pending ? (
            <div className="flex flex-col gap-2">
              <div className="font-sans text-[13px] leading-5 text-[var(--fg-dim)]">
                {isAgent
                  ? "Agent mode active. Attach context or run a prompt below."
                  : "Start with a prompt or use one of these suggestions."}
              </div>
              <div className="mt-1 flex flex-col gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setInput(suggestion)}
                    className="w-full rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-left font-sans text-[13px] leading-5 text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--bg)]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {visibleMessages.map((message, index) => {
            const isAsst = message.role === "assistant";
            const isStreamingLast = pending && index === visibleMessages.length - 1;
            return (
              <div key={message.id} className={`flex flex-col gap-1.5 ${isAsst ? "items-start" : "items-end"}`}>
                <div className="flex items-center gap-1.5">
                  {isAsst ? (
                    <div className="flex h-5 w-5 items-center justify-center rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)] text-[var(--accent)]">
                      <VscCode size={12} aria-hidden="true" />
                    </div>
                  ) : (
                    <span className="font-mono text-[12px] leading-4 text-[var(--fg-dim)]">You</span>
                  )}
                </div>

                {isAsst && stepsById[message.id]?.length ? (
                  <ToolStepsList steps={stepsById[message.id]} />
                ) : null}

                <div className={`w-full rounded-[var(--r-control)] border p-3 text-[13px] leading-5 ${
                  isAsst
                    ? "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
                    : "border-[var(--accent-deep)] bg-[var(--bg-card)] text-[var(--text-primary)]"
                }`}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ children }) => <p className="mb-1.5 last:mb-0 leading-5">{children}</p>,
                      ul: ({ children }) => <ul className="space-y-1 mb-1.5">{children}</ul>,
                      ol: ({ children }) => <ol className="space-y-1 mb-1.5 pl-4">{children}</ol>,
                      li: ({ children }) => <li className="flex items-start gap-1.5"><span className="text-[var(--accent)]">•</span><span className="flex-1">{children}</span></li>,
                      strong: ({ children }) => <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>,
                      code: ({ children }) => <code className="rounded-[var(--r-chrome)] bg-[var(--bg-card)] px-1 py-0.5 font-mono text-[12px] text-[var(--accent)]">{children}</code>,
                      pre: ({ children }) => <pre className="mb-1.5 overflow-x-auto rounded-[var(--r-control)] bg-[var(--bg-card)] p-2 font-mono text-[12px]">{children}</pre>,
                      a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] underline underline-offset-2">{children}</a>,
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                  {isStreamingLast && (
                    <span className="ml-0.5 inline-block h-3 w-1.5 bg-[var(--accent)] motion-reduce:animate-none animate-pulse" />
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Input Section */}
      <div className="border-t border-[var(--border-soft)] bg-[var(--bg-soft)] p-3">
        <div
          className={`relative flex flex-col overflow-hidden rounded-[var(--r-card)] border bg-[var(--bg)] focus-within:border-[var(--accent)] ${
            isAgent ? "border-[var(--accent-deep)]" : "border-[var(--border)]"
          }`}
        >
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleSend();
              }
            }}
            aria-label={isAgent ? "Describe a task or ask about Aniket" : "Ask about Aniket"}
            placeholder={isAgent ? "Describe a task or ask about Aniket…" : "Ask about Aniket…"}
            className="w-full resize-none bg-transparent px-3 pt-3 pb-10 font-sans text-[13px] leading-5 text-[var(--fg)] outline-none placeholder:text-[var(--fg-dim)]"
          />

          {/* Input Toolbar */}
          <div className="absolute bottom-2 left-2.5 right-2 flex items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Chat mode"
              className="inline-flex h-6 items-center rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] p-[1px]"
            >
              {(["ask", "plan", "agent"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={chatMode === m}
                  onClick={() => setChatMode(m)}
                  className={`inset-focus h-full rounded-[3px] border px-1.5 font-mono text-[11px] capitalize leading-none ${
                    chatMode === m
                      ? "border-[var(--border)] bg-[var(--bg-card)] font-medium text-[var(--accent)]"
                      : "border-transparent text-[var(--fg-dim)] hover:text-[var(--fg)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="Send question"
              onClick={handleSend}
              disabled={!input.trim() || pending}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--fg-on-accent)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-card)] disabled:text-[var(--fg-dim)]"
            >
               <VscArrowRight size={14} />
            </button>
          </div>
        </div>
        <div className="mt-2 text-center font-mono text-[12px] leading-4 text-[var(--fg-dim)]">
          Session ready · Enter to send
        </div>
      </div>
    </div>
  );
}

"use client";

import { useIDEStore } from "@/store/useIDEStore";
import { executeTerminalCommand } from "@/utils/commands";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  VscAdd,
  VscCheck,
  VscChevronDown,
  VscClearAll,
  VscClose,
  VscTerminal,
  VscTrash,
  VscWarning,
} from "react-icons/vsc";

type ShellKey = "zsh" | "bash" | "sh";

interface TerminalEntry {
  id: string;
  command: string;
  lines: string[];
}

interface TerminalSession {
  id: string;
  index: number;
  shell: ShellKey;
  entries: TerminalEntry[];
  history: string[];
  historyIndex: number;
}

const SHELL_PROMPTS: Record<ShellKey, string> = {
  zsh: "aniket@portfolio:~$",
  bash: "aniket@portfolio:/workspace$",
  sh: "$",
};

const SHELL_OPTIONS: { key: ShellKey; label: string; hint: string }[] = [
  { key: "zsh", label: "zsh", hint: "Default shell" },
  { key: "bash", label: "bash", hint: "POSIX interactive" },
  { key: "sh", label: "sh", hint: "Minimal shell" },
];

const bannerLines = [
  "CURSOR IDE PORTFOLIO v1.4.0",
  "Aniket Karmakar — Kolkata",
  "Stack: Next.js · TypeScript · AI",
] as const;

const bootHints = [
  "> Use projects to list the portfolio.",
  "> Ready. Type 'help' for commands.",
] as const;

const initialEntries: TerminalEntry[] = [
  {
    id: "boot",
    command: "",
    lines: [],
  },
];

function createId() {
  return `terminal-${Math.random().toString(36).slice(2, 8)}`;
}

type TabKey = "Problems" | "Output" | "Debug Console" | "Terminal" | "Ports";

const tabMessages: Record<Exclude<TabKey, "Terminal">, string> = {
  Problems: "No problems detected in workspace.",
  Output: "Next.js 15.5.3 serving portfolio on localhost:3000",
  "Debug Console": "Debug console is available when running in debug mode.",
  Ports: "Port 3000 - Next.js server",
};

function makeBootEntries(): TerminalEntry[] {
  return [{ id: "boot", command: "", lines: [...bootHints] }];
}

function makeSession(index: number, shell: ShellKey, withBoot = true): TerminalSession {
  return {
    id: `term-${index}-${Math.random().toString(36).slice(2, 6)}`,
    index,
    shell,
    entries: withBoot ? makeBootEntries() : initialEntries,
    history: [],
    historyIndex: -1,
  };
}

export default function Terminal() {
  const openFile = useIDEStore((state) => state.openFile);
  const terminalOpen = useIDEStore((state) => state.terminalOpen);
  const terminalResetKey = useIDEStore((state) => state.terminalResetKey);
  const toggleTerminal = useIDEStore((state) => state.toggleTerminal);
  const setTheme = useIDEStore((state) => state.setTheme);

  const [activeTab, setActiveTab] = useState<TabKey>("Terminal");
  const [sessions, setSessions] = useState<TerminalSession[]>(() => [makeSession(1, "zsh", false)]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [nextIndex, setNextIndex] = useState(2);
  const [shellMenuOpen, setShellMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ bottom: number; right: number } | null>(null);
  const [input, setInput] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerGroupRef = useRef<HTMLDivElement>(null);
  const bootStartedRef = useRef(false);
  const previousTerminalOpenRef = useRef<boolean | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const prompt = SHELL_PROMPTS[activeSession.shell];
  const entries = activeSession.entries;

  function updateActiveSession(updater: (session: TerminalSession) => TerminalSession) {
    setSessions((current) =>
      current.map((session) =>
        session.id === activeSession.id ? updater(session) : session,
      ),
    );
  }

  function startBootSequence() {
    bootStartedRef.current = true;
    // Show the full banner immediately so the first line is never cropped on open.
    updateActiveSession((session) => ({ ...session, entries: makeBootEntries() }));
  }

  function toggleShellMenu() {
    setShellMenuOpen((open) => {
      if (open) return false;
      const anchor = (triggerGroupRef.current ?? menuRef.current)?.getBoundingClientRect();
      if (anchor) {
        setMenuPos({
          bottom: window.innerHeight - anchor.top + 6,
          right: Math.max(8, window.innerWidth - anchor.right),
        });
      }
      return true;
    });
  }

  useEffect(() => {
    if (!shellMenuOpen) return;
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !popoverRef.current?.contains(target)) {
        setShellMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShellMenuOpen(false);
        inputRef.current?.focus();
      }
    };
    const onResize = () => setShellMenuOpen(false);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [shellMenuOpen]);

  useEffect(() => {
    if (scrollRef.current && entries.length > 1) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    } else if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [entries, activeSession.id]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 600 && useIDEStore.getState().terminalOpen) {
      useIDEStore.getState().toggleTerminal();
    }
  }, []);

  useEffect(() => {
    bootStartedRef.current = false;
    const fresh = makeSession(1, activeSession.shell, terminalOpen);
    setSessions([fresh]);
    setActiveSessionId(fresh.id);
    setNextIndex(2);
    setInput("");
    setActiveTab("Terminal");
    setShellMenuOpen(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminalResetKey]);

  useEffect(() => {
    if (terminalOpen && activeTab === "Terminal") inputRef.current?.focus();
  }, [terminalOpen, terminalResetKey, activeSession.id, activeTab]);

  useEffect(() => {
    const bootEntry = entries[0];
    const shouldBoot =
      terminalOpen &&
      entries.length === 1 &&
      bootEntry?.id === "boot" &&
      bootEntry.command === "" &&
      bootEntry.lines.length === 0 &&
      (!bootStartedRef.current || previousTerminalOpenRef.current === false);

    if (shouldBoot) {
      startBootSequence();
    }

    previousTerminalOpenRef.current = terminalOpen;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, terminalOpen]);

  function handleCreateSession(shell: ShellKey = activeSession.shell) {
    const created = makeSession(nextIndex, shell, true);
    setSessions((current) => [...current, created]);
    setActiveSessionId(created.id);
    setNextIndex((n) => n + 1);
    setActiveTab("Terminal");
    setInput("");
    setShellMenuOpen(false);
  }

  function handleSwitchShell(shell: ShellKey) {
    updateActiveSession((session) => ({ ...session, shell }));
    setActiveTab("Terminal");
    setShellMenuOpen(false);
    inputRef.current?.focus();
  }

  function handleClearActive() {
    updateActiveSession((session) => ({ ...session, entries: [] }));
    setActiveTab("Terminal");
    setShellMenuOpen(false);
    inputRef.current?.focus();
  }

  function handleKillActiveSession() {
    if (sessions.length <= 1) return;
    const idx = sessions.findIndex((s) => s.id === activeSession.id);
    const remaining = sessions.filter((s) => s.id !== activeSession.id);
    const fallback = remaining[Math.max(0, idx - 1)] ?? remaining[0];
    setSessions(remaining);
    setActiveSessionId(fallback.id);
    setInput("");
    setShellMenuOpen(false);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = input.trim();

    if (!trimmed) {
      return;
    }

    setInput("");

    const downloadResume = () => {
      const link = document.createElement("a");
      link.href = "/Aniket_resume_updated.pdf";
      link.download = "Aniket-Karmakar-Resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    const result = executeTerminalCommand(trimmed, { openFile, setTheme, downloadResume });

    updateActiveSession((session) => {
      const nextHistory = [trimmed, ...session.history.filter((item) => item !== trimmed)].slice(0, 20);
      if (result.clear) {
        return { ...session, entries: [], history: nextHistory, historyIndex: -1 };
      }
      return {
        ...session,
        history: nextHistory,
        historyIndex: -1,
        entries: [
          ...session.entries,
          {
            id: createId(),
            command: trimmed,
            lines: result.lines,
          },
        ],
      };
    });
  }

  function moveHistory(direction: "up" | "down") {
    const history = activeSession.history;
    const historyIndex = activeSession.historyIndex;
    if (!history.length) {
      return;
    }

    if (direction === "up") {
      const nextIndexValue = Math.min(historyIndex + 1, history.length - 1);
      updateActiveSession((s) => ({ ...s, historyIndex: nextIndexValue }));
      setInput(history[nextIndexValue] ?? "");
      return;
    }

    const nextIndexValue = historyIndex - 1;

    if (nextIndexValue < 0) {
      updateActiveSession((s) => ({ ...s, historyIndex: -1 }));
      setInput("");
      return;
    }

    updateActiveSession((s) => ({ ...s, historyIndex: nextIndexValue }));
    setInput(history[nextIndexValue] ?? "");
  }

  const tabs: { key: TabKey; badge?: number }[] = [
    { key: "Problems", badge: 0 },
    { key: "Output" },
    { key: "Debug Console" },
    { key: "Terminal" },
    { key: "Ports" },
  ];

  return (
    <section className="flex h-full min-h-0 flex-col border-t border-[var(--border)] bg-[var(--bg)] select-none font-mono">
      {/* Top Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between px-4 border-b border-[var(--border-soft)] bg-[var(--bg-soft)]">
        {/* Tabs */}
        <div className="flex h-full items-center gap-4 overflow-x-auto scrollbar-hide whitespace-nowrap">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex h-full items-center gap-1.5 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.04em] cursor-default ${
                activeTab === tab.key
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
              }`}
            >
              {tab.key}
              {tab.badge !== undefined && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-card)] text-[10px] font-medium text-[var(--fg)] tabular-nums">
                  {tab.badge}
                </span>
              )}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]" />
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div ref={menuRef} className="relative flex shrink-0 items-center gap-1">
          {/* Terminal Profile button */}
          <button
            type="button"
            onClick={toggleShellMenu}
            aria-haspopup="menu"
            aria-expanded={shellMenuOpen}
            title={`Active shell: ${activeSession.shell} (session #${activeSession.index}) — click to switch`}
            className="inset-focus flex h-7 items-center gap-1.5 rounded-[var(--r-chrome)] px-2 font-mono text-[12px] font-medium text-[var(--fg)] hover:bg-[var(--bg-card)]"
          >
            <VscTerminal size={14} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />
            <span>
              {activeSession.shell}
              {sessions.length > 1 ? ` #${activeSession.index}` : ""}
            </span>
          </button>

          {/* Show Problems / Warnings button */}
          <button
            type="button"
            title={activeTab === "Problems" ? "Back to Terminal" : "View Problems"}
            aria-label={activeTab === "Problems" ? "Back to Terminal" : "View Problems"}
            aria-pressed={activeTab === "Problems"}
            onClick={() => {
              setShellMenuOpen(false);
              setActiveTab((tab) => (tab === "Problems" ? "Terminal" : "Problems"));
            }}
            className={`inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] hover:bg-[var(--bg-card)] ${
              activeTab === "Problems" ? "bg-[var(--bg-card)]" : ""
            }`}
            style={{ color: activeTab === "Problems" ? "var(--warning)" : "var(--fg-dim)" }}
          >
            <VscWarning size={14} aria-hidden="true" />
          </button>

          {/* Split New Terminal + Select Shell dropdown */}
          <div
            ref={triggerGroupRef}
            className="flex overflow-hidden rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)]"
          >
            <button
              type="button"
              title={`New ${activeSession.shell} terminal`}
              aria-label="New Terminal"
              onClick={() => handleCreateSession(activeSession.shell)}
              className="inset-focus flex h-7 w-7 items-center justify-center text-[var(--fg-dim)] hover:bg-[var(--border)] hover:text-[var(--fg)]"
            >
              <VscAdd size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              title="Select shell or terminal session"
              aria-label="Select shell"
              aria-haspopup="menu"
              aria-expanded={shellMenuOpen}
              onClick={toggleShellMenu}
              className={`inset-focus flex h-7 w-6 items-center justify-center border-l border-[var(--border)] hover:bg-[var(--border)] hover:text-[var(--fg)] ${
                shellMenuOpen ? "bg-[var(--border)] text-[var(--fg)]" : "text-[var(--fg-dim)]"
              }`}
            >
              <VscChevronDown size={14} aria-hidden="true" />
            </button>
          </div>

          {/* Shell & Sessions Popover Menu (portaled upward so terminal bounds never clip it) */}
          {shellMenuOpen && menuPos && typeof document !== "undefined"
            ? createPortal(
                <div
                  ref={popoverRef}
                  role="menu"
                  aria-label="Terminal shell and sessions"
                  style={{ bottom: menuPos.bottom, right: menuPos.right }}
                  className="fixed z-[10005] min-w-[236px] max-w-[calc(100vw-16px)] rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
                >
                  <div className="px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                    Shell profile
                  </div>
                  {SHELL_OPTIONS.map((opt) => {
                    const selected = activeSession.shell === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => handleSwitchShell(opt.key)}
                        className="inset-focus flex h-8 w-full items-center gap-2.5 px-3 text-left font-mono text-[12px] text-[var(--fg)] hover:bg-[var(--bg-card)]"
                      >
                        <VscTerminal size={13} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />
                        <span className="font-medium">{opt.label}</span>
                        <span className="ml-auto text-[11px] text-[var(--fg-dim)]">{opt.hint}</span>
                        {selected && <VscCheck size={13} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />}
                      </button>
                    );
                  })}

                  <div className="my-1 border-t border-[var(--border-soft)]" />
                  <div className="px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                    Sessions ({sessions.length})
                  </div>
                  {sessions.map((session) => {
                    const isCurrent = session.id === activeSession.id;
                    return (
                      <button
                        key={session.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isCurrent}
                        onClick={() => {
                          setActiveSessionId(session.id);
                          setActiveTab("Terminal");
                          setShellMenuOpen(false);
                        }}
                        className="inset-focus flex h-8 w-full items-center gap-2 px-3 text-left font-mono text-[12px] text-[var(--fg)] hover:bg-[var(--bg-card)]"
                      >
                        <span className={isCurrent ? "font-semibold text-[var(--accent)]" : ""}>
                          {session.shell} #{session.index}
                        </span>
                        <span className="ml-auto text-[11px] text-[var(--fg-dim)]">
                          {session.entries.filter((e) => e.command).length} cmds
                        </span>
                        {isCurrent && <VscCheck size={13} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />}
                      </button>
                    );
                  })}

                  <div className="my-1 border-t border-[var(--border-soft)]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleClearActive}
                    className="inset-focus flex h-8 w-full items-center gap-2 px-3 text-left font-mono text-[12px] text-[var(--fg)] hover:bg-[var(--bg-card)]"
                  >
                    <VscClearAll size={13} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />
                    <span>Clear output</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={sessions.length <= 1}
                    onClick={handleKillActiveSession}
                    className="inset-focus flex h-8 w-full items-center gap-2 px-3 text-left font-mono text-[12px] text-[var(--fg)] hover:bg-[var(--bg-card)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <VscTrash size={13} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />
                    <span>Kill active terminal</span>
                  </button>
                </div>,
                document.body,
              )
            : null}

          {/* Clear Terminal (distinct icon from Close Panel) */}
          <button
            type="button"
            title="Clear Terminal output"
            aria-label="Clear Terminal"
            onClick={handleClearActive}
            className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
          >
            <VscClearAll size={14} aria-hidden="true" />
          </button>

          {/* Close Panel */}
          <button
            type="button"
            title="Close Panel (Ctrl+J)"
            aria-label="Close Panel"
            onClick={() => {
              setShellMenuOpen(false);
              toggleTerminal();
            }}
            className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
          >
            <VscClose size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden font-mono text-[13px] bg-[var(--bg)]">
        {activeTab === "Terminal" ? (
          <div
            ref={scrollRef}
            className="ide-scrollbar h-full overflow-y-auto px-4 py-2"
            onClick={() => inputRef.current?.focus()}
          >
            {entries.map((entry) => (
              <div key={entry.id} className="mb-1 last:mb-0">
                {entry.id === "boot" ? (
                  <div
                    data-terminal-banner="true"
                    className="mb-2 inline-block max-w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-2 font-mono text-[12px] leading-5 text-[var(--fg)]"
                  >
                    {bannerLines.map((line) => (
                      <div key={line} className="whitespace-nowrap">{line}</div>
                    ))}
                  </div>
                ) : null}

                {entry.command ? (
                  <div className="flex items-center gap-2 leading-5 text-[var(--fg)]">
                    <span className="font-medium text-[var(--green)]">{prompt}</span>
                    <span className="text-[var(--fg)]">{entry.command}</span>
                  </div>
                ) : null}

                {entry.lines.map((line, index) => (
                  <div
                    key={`${entry.id}-${index}`}
                    className={`whitespace-pre-wrap leading-5 ${line.includes("Error") || line.includes("Unknown") || line.includes("not found") ? "text-[var(--error)]" : line.includes("Success") || line.includes("OK") || line.includes("Ready") ? "text-[var(--green)]" : "text-[var(--fg-dim)]"}`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ))}

            <form
              onSubmit={handleSubmit}
              className="mt-1.5 border-l-2 border-l-transparent pb-2 pl-2 focus-within:border-l-[var(--accent)]"
            >
              <label className="flex min-h-[28px] items-center gap-2">
                <span className="shrink-0 font-medium text-[var(--green)]">{prompt}</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp") {
                      event.preventDefault();
                      moveHistory("up");
                    }

                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      moveHistory("down");
                    }
                  }}
                  aria-label="Terminal command input"
                  className="terminal-input min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[13px] leading-5 text-[var(--fg)] caret-[var(--accent)] outline-none"
                  spellCheck={false}
                  autoComplete="off"
                />
              </label>
            </form>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center font-mono text-[13px] text-[var(--fg-dim)]">
            {tabMessages[activeTab]}
          </div>
        )}
      </div>
    </section>
  );
}


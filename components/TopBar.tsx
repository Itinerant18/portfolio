"use client";

import { contactDetails } from "@/data/content";
import { defaultFilePath } from "@/data/files";
import { useIDEStore, type ThemeMode } from "@/store/useIDEStore";
import { motion } from "framer-motion";
import { FaGear } from "react-icons/fa6";
import {
  VscCode,
  VscLayoutSidebarLeft,
  VscLayoutSidebarRight,
  VscSearch,
  VscTerminal,
} from "react-icons/vsc";
import { useEffect, useRef, useState } from "react";

type MenuKey =
  | "File"
  | "Edit"
  | "View"
  | "Go"
  | "Selection"

  | "Terminal"
  | "Help";

type MenuContext = "action" | "divider" | "header";

interface MenuAction {
  type?: MenuContext;
  label?: string;
  shortcut?: string;
  run?: () => void | Promise<void>;
  className?: string;
}

function withProtocol(value: string) {
  return value.startsWith("http://") || value.startsWith("https://")
    ? value
    : `https://${value}`;
}

function LiveClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const format = () =>
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    setT(format());
    let intervalId: ReturnType<typeof setInterval> | undefined;
    const msToNextMinute = (60 - new Date().getSeconds()) * 1000;
    const timeoutId = setTimeout(() => {
      setT(format());
      intervalId = setInterval(() => setT(format()), 60_000);
    }, msToNextMinute);
    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);
  return <span className="w-[5ch] font-mono text-[12px] text-[var(--fg-dim)] tabular-nums hidden lg:block">{t}</span>;
}

export default function TopBar({ onReplayTour }: { onReplayTour: () => void }) {
  const activeFile = useIDEStore((state) => state.activeFile);
  const sidebarOpen = useIDEStore((state) => state.sidebarOpen);
  const aiPanelOpen = useIDEStore((state) => state.aiPanelOpen);
  const agentSessionsOpen = useIDEStore((state) => state.agentSessionsOpen);
  const agentReviewOpen = useIDEStore((state) => state.agentReviewOpen);
  const toggleAgentReview = useIDEStore((state) => state.toggleAgentReview);
  const terminalOpen = useIDEStore((state) => state.terminalOpen);
  const editorMode = useIDEStore((state) => state.editorMode);
  const setEditorMode = useIDEStore((state) => state.setEditorMode);
  const openFile = useIDEStore((state) => state.openFile);
  const closeFile = useIDEStore((state) => state.closeFile);
  const closeAllTabs = useIDEStore((state) => state.closeAllTabs);
  const openCommandPalette = useIDEStore((state) => state.openCommandPalette);
  const toggleTerminal = useIDEStore((state) => state.toggleTerminal);
  const toggleSidebar = useIDEStore((state) => state.toggleSidebar);
  const toggleAIPanel = useIDEStore((state) => state.toggleAIPanel);
  const toggleMobileSidebar = useIDEStore((state) => state.toggleMobileSidebar);
  const resetTerminal = useIDEStore((state) => state.resetTerminal);
  const toggleSettings = useIDEStore((state) => state.toggleSettings);
  const menuRef = useRef<HTMLDivElement>(null);
  const hoverSwitchedRef = useRef<MenuKey | null>(null);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);


  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const openExternal = (value: string) => {
    window.open(withProtocol(value), "_blank", "noopener,noreferrer");
  };

  const selectEditorContent = () => {
    const target = document.querySelector("[data-ide-editor-content='true']");

    if (!target) {
      return;
    }

    const selection = window.getSelection();

    if (!selection) {
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(target);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const menuActions: Record<MenuKey, MenuAction[]> = {
    File: [
      { label: "New Tab", shortcut: "Ctrl+T", run: () => openFile(defaultFilePath) },
      { label: "Open File...", shortcut: "Ctrl+P", run: () => openCommandPalette("files") },
      { type: "divider" },
      {
        label: "Close Tab",
        shortcut: "Ctrl+W",
        run: () => {
          if (activeFile) {
            closeFile(activeFile);
          }
        },
      },
      {
        label: "Close All Tabs",
        run: closeAllTabs,
      },
      { type: "divider" },
      { type: "header", label: "OPEN RECENT" },
      { label: "home.tsx", run: () => openFile("src/home.tsx") },
      { label: "projects.ts", run: () => openFile("src/projects.ts") },
      { label: "skills.json", run: () => openFile("src/skills.json") },
      { type: "divider" },
    ],
    Edit: [
      { label: "Find...", shortcut: "Ctrl+F", run: () => openCommandPalette("files") },
      { type: "divider" },
      { label: "Select All", shortcut: "Ctrl+A", run: selectEditorContent },
      { label: "Copy", shortcut: "Ctrl+C", run: async () => { try { await navigator.clipboard.writeText(window.getSelection()?.toString() ?? ""); } catch {} } },
    ],
    Selection: [
      { label: "Select All", shortcut: "Ctrl+A", run: selectEditorContent },
    ],
    View: [
      { label: "Command Palette", shortcut: "Ctrl+Shift+P", run: () => openCommandPalette("commands") },
      { type: "divider" },
      { label: "Toggle Sidebar", shortcut: "Ctrl+B", run: toggleSidebar },
      { label: "Toggle Terminal", shortcut: "Ctrl+J", run: toggleTerminal },
      {
        label: "AI Assistant",
        shortcut: "Ctrl+I",
        run: toggleAIPanel,
        className: "text-[var(--accent)] hover:bg-[var(--bg-card)] hover:text-[var(--accent-hover)]",
      },
      {
        label: editorMode === "agent" ? "Switch to Editor" : "Open Agents Window",
        shortcut: "Ctrl+Shift+L",
        run: () => setEditorMode(editorMode === "agent" ? "editor" : "agent"),
      },
      { type: "divider" },
      {
        label: "Enter Full Screen",
        shortcut: "F11",
        run: () => {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => undefined);
          } else {
            document.exitFullscreen().catch(() => undefined);
          }
        },
      },
      { label: "Zoom In", shortcut: "Ctrl++", run: useIDEStore.getState().zoomIn },
      { label: "Zoom Out", shortcut: "Ctrl+-", run: useIDEStore.getState().zoomOut },
      { label: "Reset Zoom", run: useIDEStore.getState().resetZoom },
    ],
    Go: [
      { label: "Go to File", shortcut: "Ctrl+P", run: () => openCommandPalette("files") },
      { label: "Go to Projects", run: () => openFile("src/projects.ts") },
    ],
    Terminal: [
      { label: "New Terminal", run: resetTerminal },
      { label: "Clear Terminal", run: resetTerminal },
    ],
    Help: [
      { label: "Replay tour", run: onReplayTour },
      { type: "divider" },
      { label: "GitHub", run: () => openExternal(contactDetails.github) },
      { label: "LinkedIn", run: () => openExternal(contactDetails.linkedin) },
    ],
  };

  const handleMenuAction = async (action: MenuAction) => {
    if (action.run) {
      await action.run();
    }
    setOpenMenu(null);
  };

  const editorMenuOrder: MenuKey[] = [
    "File",
    "Edit",
    "Selection",
    "View",
    "Go",
    "Terminal",
    "Help",
  ];


  return (
    <header
      className="relative z-50 flex h-9 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-base)] pl-0.5 pr-2 select-none"
    >
      {/* Left: Logo + Menu items */}
      <div ref={menuRef} className="flex min-w-0 items-center gap-1.5 pl-1.5">
        <div className="flex h-5 w-5 items-center justify-center pointer-events-none">
          <VscCode size={18} aria-hidden />
        </div>

        <button
          type="button"
          className="touch-target flex lg:hidden h-6 w-6 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          onClick={toggleMobileSidebar}
          aria-label="Open menu"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <line x1="1" y1="3.5" x2="13" y2="3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="1" y1="7" x2="13" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="1" y1="10.5" x2="13" y2="10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <nav
          aria-label="Editor menu"
          className="hidden items-center gap-0.5 lg:flex ml-1"
        >
          {editorMenuOrder.map((item) => (
            <div
              key={item}
              className="relative"
              onMouseEnter={() => {
                if (openMenu && openMenu !== item) {
                  hoverSwitchedRef.current = item;
                  setOpenMenu(item);
                }
              }}
            >
              <button
                type="button"
                data-tour={item === "Help" ? "help" : undefined}
                aria-expanded={openMenu === item}
                onClick={() => {
                  if (openMenu === item && hoverSwitchedRef.current === item) {
                    hoverSwitchedRef.current = null;
                    return;
                  }
                  hoverSwitchedRef.current = null;
                  setOpenMenu((current: MenuKey | null) => (current === item ? null : item));
                }}
                className={`h-7 rounded-[var(--r-chrome)] px-2 font-mono text-[12px] font-medium leading-none cursor-default ${openMenu === item
                  ? "bg-[var(--bg-card)] text-[var(--accent)]"
                  : "text-[var(--fg)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                  }`}
              >
                {item}
              </button>

              {openMenu === item ? (
                <div className="absolute left-0 top-full z-[100] mt-1 min-w-[240px] rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] py-1 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                  {menuActions[item].map((action, i) => {
                    if (action.type === "divider") {
                      return <div key={i} className="my-1 border-t border-[var(--border-soft)]" />;
                    }
                    if (action.type === "header") {
                      return (
                        <div key={i} className="px-3 py-1.5 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                          {action.label}
                        </div>
                      );
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => void handleMenuAction(action)}
                        className={`inset-focus group flex h-8 w-full items-center justify-between gap-4 px-3 text-left font-sans text-[13px] cursor-default ${action.className
                          ? action.className
                          : "text-[var(--fg)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                          }`}
                      >
                        <span className="flex items-center gap-2 font-medium">
                          {action.label === "AI Assistant" && <VscCode size={14} className="shrink-0" aria-hidden="true" />}
                          {action.label}
                        </span>
                        {action.shortcut ? (
                          <span className="font-mono text-[12px] text-[var(--fg-dim)]">
                            {action.shortcut}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ))}
        </nav>
      </div>

      {/* Center: Search / title */}
        <div className="pointer-events-auto absolute left-1/2 lg:left-[max(50%,580px)] -translate-x-1/2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openCommandPalette("files")}
            aria-label="Search files"
            className="group flex h-[26px] w-[min(58vw,280px)] min-w-[140px] items-center gap-2 rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg)] px-2.5 text-[var(--fg-dim)] hover:border-[var(--selection)] hover:bg-[var(--bg-soft)] sm:min-w-[200px] lg:w-[min(100vw-792px,280px)] xl:w-[340px]"
          >
            <VscSearch size={14} className="shrink-0 text-[var(--fg-dim)] group-hover:text-[var(--fg)]" />
            <span className="truncate font-mono text-[12px] font-medium leading-none text-[var(--fg)]">
              Aniket.site
            </span>
            <span className="ml-auto hidden shrink-0 items-center gap-1 sm:flex">
              <span className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] px-1 py-[1px] font-mono text-[12px] leading-none text-[var(--fg-dim)]">Ctrl</span>
              <span className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] px-1 py-[1px] font-mono text-[12px] leading-none text-[var(--fg-dim)]">P</span>
            </span>
          </button>
        </div>

      {/* Panel controls */}
      <div className="flex h-full items-center">
            {/* Segmented Editor | Agent toggle */}
            <div
              role="group"
              data-tour="mode"
              aria-label="Workspace mode"
              className="hidden lg:inline-flex h-[26px] items-center rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] p-[2px] mr-2"
            >
              {(["editor", "agent"] as const).map((m) => {
                const active = editorMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setEditorMode(m);
                      if (m === "agent") {
                        window.setTimeout(() => {
                          window.dispatchEvent(new Event("focus-ai-input"));
                        }, 60);
                      }
                    }}
                    className={`h-full rounded-[var(--r-chrome)] px-2 font-mono text-[12px] leading-none capitalize cursor-default ${
                      active
                        ? "bg-[var(--bg-card)] text-[var(--text-primary)] font-medium"
                        : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            {/* Panel toggle icons (match visual order: left AI / sessions, terminal, right Explorer / review) */}
            <div data-tour="panels" className="hidden lg:flex items-center gap-1 mr-2">
              <button
                type="button"
                onClick={() => (editorMode === "agent" ? toggleSidebar() : toggleAIPanel())}
                title={editorMode === "agent" ? "Toggle Agent Sessions (Ctrl+B)" : "Toggle AI Panel (left, Ctrl+I)"}
                aria-label={editorMode === "agent" ? "Toggle Agent Sessions" : "Toggle AI Panel (left)"}
                aria-pressed={editorMode === "agent" ? agentSessionsOpen : aiPanelOpen}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] ${(editorMode === "agent" ? agentSessionsOpen : aiPanelOpen)
                  ? "bg-[var(--bg-card)] text-[var(--accent)] border border-[var(--border)]"
                  : "text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                  }`}
              >
                <VscLayoutSidebarLeft size={14} />
              </button>
              <button
                type="button"
                onClick={toggleTerminal}
                title="Toggle Terminal (Ctrl+J)"
                aria-label="Toggle Terminal"
                aria-pressed={terminalOpen}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] ${terminalOpen
                  ? "bg-[var(--bg-card)] text-[var(--accent)] border border-[var(--border)]"
                  : "text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                  }`}
              >
                <VscTerminal size={14} />
              </button>
              <button
                type="button"
                onClick={() => (editorMode === "agent" ? toggleAgentReview() : toggleSidebar())}
                title={editorMode === "agent" ? "Toggle Review Pane" : "Toggle Explorer Sidebar (right, Ctrl+B)"}
                aria-label={editorMode === "agent" ? "Toggle Review Pane" : "Toggle Explorer Sidebar (right)"}
                aria-pressed={editorMode === "agent" ? agentReviewOpen : sidebarOpen}
                className={`flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] ${(editorMode === "agent" ? agentReviewOpen : sidebarOpen)
                  ? "bg-[var(--bg-card)] text-[var(--accent)] border border-[var(--border)]"
                  : "text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                  }`}
              >
                <VscLayoutSidebarRight size={14} />
              </button>
            </div>


        <div className="mr-2">
          <LiveClock />
        </div>

        {/* Settings */}
        <div className="flex h-full items-center">
          <button
            type="button"
            onClick={toggleSettings}
            title="Settings"
            aria-label="Settings"
            className="mr-1 flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
          >
            <FaGear size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}

"use client";

import AgentWorkspace from "@/components/AgentWorkspace";
import CommandPalette from "@/components/CommandPalette";
import FileExplorer from "@/components/FileExplorer";
import SettingsOverlay from "@/components/SettingsOverlay";
import SidebarAI from "@/components/SidebarAI";
import {
  ExtensionsSidebarView,
  SearchSidebarView,
  SourceControlSidebarView,
} from "@/components/SidebarViews";
import Terminal from "@/components/Terminal";
import TopBar from "@/components/TopBar";
import StatusBar from "@/components/StatusBar";
import { useVisitorGuide } from "@/components/useVisitorGuide";
import VantaBackground from "@/components/ui/VantaBackground";
import LenisProvider from "@/components/ui/LenisProvider";
import { useIDEStore, type SidebarView } from "@/store/useIDEStore";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useEffect, useState } from "react";
import { VscFiles, VscSearch, VscSourceControl, VscCloudDownload, VscCode, VscTerminal, VscClose, VscExtensions, VscSettingsGear } from "react-icons/vsc";

import { defaultFilePath, routes } from "@/data/files";
import { usePathname, useRouter } from "next/navigation";

const SIDEBAR_TITLES: Record<SidebarView, string> = {
  explorer: "Explorer",
  search: "Search",
  "source-control": "Source Control",
  extensions: "Stack & Tools",
};

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useLayoutEffect(() => {
    const file = routes[pathname];
    if (file && file !== useIDEStore.getState().activeFile) useIDEStore.getState().openFile(file);
    return useIDEStore.subscribe(({ activeFile }, previous) => {
      if (activeFile === previous.activeFile) return;
      const url = Object.keys(routes).find(path => routes[path] === activeFile);
      if (url && url !== window.location.pathname) router.push(url);
    });
  }, [pathname, router]);

  const theme = useIDEStore((state) => state.theme);
  const sidebarOpen = useIDEStore((state) => state.sidebarOpen);
  const activeSidebarView = useIDEStore((state) => state.activeSidebarView);
  const setActiveSidebarView = useIDEStore((state) => state.setActiveSidebarView);
  const aiPanelOpen = useIDEStore((state) => state.aiPanelOpen);
  const editorMode = useIDEStore((state) => state.editorMode);
  const isAgentMode = editorMode === "agent";
  const homeOpen = useIDEStore((state) => state.activeFile === defaultFilePath);
  const { guide, replayTour } = useVisitorGuide(pathname === "/" && homeOpen && !isAgentMode);
  const mobileSidebarOpen = useIDEStore((state) => state.mobileSidebarOpen);
  const mobileAIPanelOpen = useIDEStore((state) => state.mobileAIPanelOpen);
  const terminalOpen = useIDEStore((state) => state.terminalOpen);
  const zoomLevel = useIDEStore((state) => state.zoomLevel);
  const toggleTheme = useIDEStore((state) => state.toggleTheme);
  const openCommandPalette = useIDEStore((state) => state.openCommandPalette);
  const toggleMobileSidebar = useIDEStore((state) => state.toggleMobileSidebar);
  const toggleTerminal = useIDEStore((state) => state.toggleTerminal);
  const toggleMobileAIPanel = useIDEStore((state) => state.toggleMobileAIPanel);
  const closeMobilePanels = useIDEStore((state) => state.closeMobilePanels);
  const toggleSettings = useIDEStore((state) => state.toggleSettings);
  const toggleSidebar = useIDEStore((state) => state.toggleSidebar);
  const [isMounted, setIsMounted] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const isMobile = viewportWidth < 1024;
  const isDesktop = viewportWidth >= 1024;

  const downloadResume = () => {
    const link = document.createElement("a");
    link.href = "/Aniket_resume_updated.pdf";
    link.download = "resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderSidebarBody = () => {
    switch (activeSidebarView) {
      case "search":
        return <SearchSidebarView />;
      case "source-control":
        return <SourceControlSidebarView />;
      case "extensions":
        return <ExtensionsSidebarView />;
      default:
        return <FileExplorer />;
    }
  };

  const mobileNavItems = [
    {
      key: "files",
      label: "Files",
      active: mobileSidebarOpen,
      onClick: () => {
        closeMobilePanels();
        if (!mobileSidebarOpen) toggleMobileSidebar();
      },
      icon: VscFiles,
    },
    {
      key: "search",
      label: "Search",
      active: false,
      onClick: () => openCommandPalette("files"),
      icon: VscSearch,
    },
    {
      key: "terminal",
      label: "Terminal",
      active: terminalOpen,
      onClick: toggleTerminal,
      icon: VscTerminal,
    },
    {
      key: "agent",
      label: isAgentMode ? "Editor" : "Agents",
      active: isAgentMode,
      onClick: () => {
        closeMobilePanels();
        useIDEStore.getState().setEditorMode(isAgentMode ? "editor" : "agent");
      },
      icon: VscCode,
    },
  ] as const;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    setIsMounted(true);
    const updateViewport = () => {
      setViewportWidth(window.innerWidth);
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);

    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isModifier = event.ctrlKey || event.metaKey;
      const isDesktop = window.innerWidth >= 1024;
      const state = useIDEStore.getState();

      if (isModifier && event.key === "=") {
        event.preventDefault();
        state.zoomIn();
      }

      if (isModifier && event.key === "-") {
        event.preventDefault();
        state.zoomOut();
      }

      if (isModifier && event.shiftKey && event.key.toLowerCase() === "p") {
        event.preventDefault();
        state.openCommandPalette("commands");
      }

      if (isModifier && !event.shiftKey && event.key.toLowerCase() === "p") {
        event.preventDefault();
        state.openCommandPalette("files");
      }

      if (isModifier && (event.key === "`" || event.key.toLowerCase() === "j")) {
        event.preventDefault();
        state.toggleTerminal();
      }

      if (isModifier && event.shiftKey && event.key.toLowerCase() === "t") {
        event.preventDefault();
        state.toggleTheme();
      }

      if (isModifier && event.key.toLowerCase() === "b") {
        event.preventDefault();
        if (isDesktop) state.toggleSidebar();
        else state.toggleMobileSidebar();
      }

      if (isModifier && event.shiftKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        const next = state.editorMode === "agent" ? "editor" : "agent";
        state.setEditorMode(next);
        if (next === "agent") {
          window.setTimeout(() => {
            window.dispatchEvent(new Event("focus-ai-input"));
          }, 60);
        }
      }

      if (event.shiftKey && event.altKey && event.key.toLowerCase() === "w") {
        event.preventDefault();
        state.closeAllTabs();
      }

      if (isModifier && !event.shiftKey && event.key.toLowerCase() === "i") {
        event.preventDefault();
        if (state.editorMode === "agent") {
          window.setTimeout(() => {
            window.dispatchEvent(new Event("focus-ai-input"));
          }, 40);
          return;
        }
        if (isDesktop) {
          state.toggleAIPanel();
        } else {
          state.toggleMobileAIPanel();
        }
        window.setTimeout(() => {
          window.dispatchEvent(new Event("focus-ai-input"));
        }, 60);
      }



      if (event.key === "Escape") {
        state.closeCommandPalette();
        state.closeSettings();

        if (!isDesktop) {
          state.closeMobilePanels();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleTheme]);

  // Editor mode: Activity Bar + AI Chat LEFT, Editor CENTER, Primary Side Bar RIGHT.
  // Agent mode: Activity Bar LEFT + full 3-pane Agents Window (Sessions | Chat | Review).
  const showExplorer = !isAgentMode && sidebarOpen;
  const showEditorAI = !isAgentMode && aiPanelOpen;
  const gridTemplateColumns =
    isDesktop
      ? isAgentMode
        ? "48px minmax(0, 1fr)"
        : ["48px", showEditorAI ? "300px" : null, "minmax(0, 1fr)", showExplorer ? "244px" : null]
            .filter(Boolean)
            .join(" ")
      : "1fr";
  const mainCol = isDesktop
    ? isAgentMode
      ? "2 / 3"
      : (showEditorAI ? "3 / 4" : "2 / 3")
    : "1 / -1";

  const terminalRow = terminalOpen ? "clamp(240px,32vh,280px)" : "0px";
  // Grid no longer includes the TopBar row — TopBar is fixed outside the grid
  const gridTemplateRows = `minmax(0,1fr) ${terminalRow} ${isDesktop ? "22px" : "0px"}`;

  if (!isMounted) {
    // Match the default editor bounds from the first HTML paint.
    return <main className="fixed inset-x-0 bottom-0 top-[84px] bg-[var(--bg)] lg:bottom-[22px] lg:left-12 lg:right-[244px] lg:top-9">{children}</main>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider />
      <VantaBackground />

      <a className="skip-content" href="#portfolio-content">Skip to content</a>
      {/* ─── Main Grid Shell: starts below the fixed TopBar ────────── */}
      <div
        className="fixed inset-x-0 bottom-0 z-10 grid overflow-hidden bg-[var(--bg-base)] text-[var(--fg)] transition-[grid-template-columns,grid-template-rows] duration-200"
        style={{
          top: isMobile ? 84 : 36,
          transform: `scale(${zoomLevel})`,
          transformOrigin: "0 0",
          width: `${100 / zoomLevel}%`,
          height: `calc((100% - ${isMobile ? 84 : 36}px) / ${zoomLevel})`,
          gridTemplateColumns,
          gridTemplateRows,
        } as CSSProperties}
      >
        {/* ─── 48px Activity Bar (far left, desktop) ─────────────────── */}
        <nav
          aria-label="Activity Bar"
          className="hidden min-h-0 flex-col items-center justify-between border-r border-[var(--border)] bg-[var(--bg-base)] py-2 lg:flex"
          style={{ gridColumn: "1 / 2", gridRow: "1 / 3" }}
        >
          <div className="flex flex-col items-center gap-1">
            {(
              [
                { id: "explorer", label: "Explorer", title: "Explorer (Ctrl+B)", icon: VscFiles },
                { id: "search", label: "Search", title: "Search workspace", icon: VscSearch },
                { id: "source-control", label: "Source Control", title: "Source Control (git log & links)", icon: VscSourceControl },
                { id: "extensions", label: "Stack and tools", title: "Stack & Tools", icon: VscExtensions },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = !isAgentMode && sidebarOpen && activeSidebarView === item.id;
              return (
                <button
                  key={item.id}
                  data-tour={item.id === "explorer" ? "files" : undefined}
                  type="button"
                  onClick={() => setActiveSidebarView(item.id)}
                  aria-label={item.label}
                  aria-pressed={isActive}
                  title={item.title}
                  className={`inset-focus relative flex h-10 w-10 items-center justify-center rounded-[var(--r-chrome)] ${
                    isActive ? "text-[var(--text-primary)]" : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
                  }`}
                >
                  {isActive && (
                    <span className="absolute bottom-1.5 left-0 top-1.5 w-[2px] bg-[var(--accent)]" aria-hidden="true" />
                  )}
                  <Icon size={20} />
                </button>
              );
            })}
          </div>
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              onClick={downloadResume}
              aria-label="Download Resume"
              title="Download Resume"
              className="flex h-10 w-10 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:text-[var(--fg)]"
            >
              <VscCloudDownload size={20} />
            </button>
            <button
              type="button"
              onClick={toggleSettings}
              aria-label="Settings"
              title="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:text-[var(--fg)]"
            >
              <VscSettingsGear size={20} />
            </button>
          </div>
        </nav>

        {/* ─── AI Sidebar (LEFT in Editor mode only) ───────────────── */}
        {showEditorAI && (
          <motion.aside
            key="ai-panel-left"
            aria-label="AI Assistant"
            data-side="left"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="hidden min-h-0 min-w-0 border-r border-[var(--border)] bg-[var(--bg-soft)] lg:block"
            style={{
              gridColumn: "2 / 3",
              gridRow: "1 / 3",
            }}
          >
            <SidebarAI />
          </motion.aside>
        )}

        {/* ─── Main Content (Editor OR 3-pane Agents Window) ────────── */}
        <main
          id="portfolio-content"
          tabIndex={-1}
          className="min-h-0 min-w-0 bg-[var(--bg)]"
          style={{
            gridColumn: mainCol,
            gridRow: "1 / 2",
          }}
        >
          {isAgentMode ? (
            <motion.div
              key="agents-window"
              className="h-full min-h-0"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <AgentWorkspace />
            </motion.div>
          ) : (
            children
          )}
        </main>

        {/* ─── Primary Side Bar (RIGHT in Editor mode) ─────────────── */}
        {showExplorer ? (
          <aside
            aria-label={SIDEBAR_TITLES[activeSidebarView]}
            data-sidebar-view={activeSidebarView}
            data-side="right"
            className="hidden min-h-0 min-w-0 border-l border-[var(--border)] bg-[var(--bg-soft)] lg:flex lg:flex-col"
            style={{
              gridColumn: showEditorAI ? "4 / 5" : "3 / 4",
              gridRow: "1 / 3",
            }}
          >
            <div className="flex h-[35px] items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-soft)] px-3 shrink-0 select-none">
              <div className="font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                {SIDEBAR_TITLES[activeSidebarView]}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openCommandPalette("files")}
                  title="Quick Open (Ctrl+P)"
                  aria-label="Quick Open files"
                  className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                >
                  <VscSearch size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSidebar()}
                  title="Hide Sidebar (Ctrl+B)"
                  aria-label="Hide Sidebar"
                  className="inset-focus flex h-7 w-7 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                >
                  <VscClose size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {renderSidebarBody()}
            </div>
          </aside>
        ) : null}

        {/* ─── Terminal ────────────────────────────────────────────── */}
        <div
          inert={!terminalOpen}
          className={`min-h-0 min-w-0 overflow-hidden ${terminalOpen ? "visible" : "invisible"}`}
          style={{
            gridRow: "2 / 3",
            gridColumn: mainCol,
          }}
        >
          <Terminal />
        </div>

        {/* ─── Status Bar ──────────────────────────────────────────── */}
        <div
          className="min-h-0 min-w-0"
          style={{ gridColumn: "1 / -1", gridRow: "3 / 4" }}
        >
          <StatusBar />
        </div>
      </div>

      {/* ─── Mobile File Explorer overlay (right) ─────────────────── */}
      <AnimatePresence initial={false}>
        {mobileSidebarOpen ? (
          <motion.div
            key="mobile-files"
            className="fixed inset-x-0 top-[84px] z-50 bg-black/50 lg:hidden"
            style={{ bottom: terminalOpen ? "clamp(240px,32vh,280px)" : 0 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={toggleMobileSidebar}
          >
            <motion.aside
              initial={{ x: 12, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 12, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-y-0 right-0 flex w-full flex-col border-l border-[var(--border)] bg-[var(--bg-soft)]"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex h-9 shrink-0 items-center border-b border-[var(--border-soft)] bg-[var(--bg)] px-2">
                {(
                  [
                    { id: "explorer", label: "Files" },
                    { id: "search", label: "Search" },
                    { id: "source-control", label: "Git" },
                    { id: "extensions", label: "Stack" },
                  ] as const
                ).map((tab) => {
                  const active = activeSidebarView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => useIDEStore.setState({ activeSidebarView: tab.id })}
                      className={`inset-focus h-full flex-1 border-b-2 font-mono text-[12px] ${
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
              <div className="min-h-0 flex-1 overflow-hidden">
                {renderSidebarBody()}
              </div>
              <button
                type="button"
                aria-label="Replay tour"
                onClick={replayTour}
                className="inset-focus h-11 shrink-0 border-t border-[var(--border)] px-4 text-left text-[var(--accent)]"
              >
                Replay tour
              </button>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ─── Mobile AI Panel overlay (left) ───────────────────────── */}
      <AnimatePresence initial={false}>
        {mobileAIPanelOpen ? (
          <motion.div
            key="mobile-ai"
            className="fixed inset-x-0 top-[84px] z-50 bg-black/50 lg:hidden"
            style={{ bottom: terminalOpen ? "clamp(240px,32vh,280px)" : 0 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={toggleMobileAIPanel}
          >
            <motion.aside
              initial={{ x: -12, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -12, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-y-0 left-0 w-full border-r border-[var(--border)] bg-[var(--bg-soft)]"
              onClick={(event) => event.stopPropagation()}
            >
              <SidebarAI />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ─── TopBar: FIXED outside the grid, always on top ──────────── */}
      <div
        className="fixed inset-x-0 top-0 z-[9999] overflow-visible"
        style={{
          transform: `scale(${zoomLevel})`,
          transformOrigin: "0 0",
          width: `${100 / zoomLevel}%`,
        }}
      >
        <TopBar onReplayTour={replayTour} />
      </div>

      {/* ─── Mobile navigation ─────────────────────────────────────── */}
      <nav aria-label="Portfolio tools" className="fixed inset-x-0 top-9 z-40 flex h-12 items-center border-b border-[var(--border)] bg-[var(--bg-soft)] lg:hidden">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.key}
              data-tour={item.key}
              type="button"
              onClick={item.onClick}
              aria-pressed={item.active}
              className={`flex h-full flex-1 flex-col items-center justify-center gap-1 font-mono text-[11px] leading-4 ${
                item.active
                  ? "text-[var(--accent)]"
                  : "text-[var(--fg-dim)] hover:text-[var(--fg)]"
              }`}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <CommandPalette />
      <SettingsOverlay />
      {guide}
    </MotionConfig>
  );
}

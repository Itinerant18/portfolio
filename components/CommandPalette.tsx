"use client";

import { type IDEFile } from "@/data/files";
import { useIDEStore } from "@/store/useIDEStore";
import {
  createCommandDescriptors,
  searchPortfolioFiles,
  type CommandDescriptor,
} from "@/utils/commands";
import { AnimatePresence, motion } from "framer-motion";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  VscFile,
  VscSymbolMethod,
  VscMarkdown,
  VscJson,
  VscCode,
  VscFilePdf,
} from "react-icons/vsc";

type PaletteEntry =
  | {
    kind: "copilot";
    value: { title: string; shortcut: string };
  }
  | {
    kind: "command";
    value: CommandDescriptor;
  }
  | {
    kind: "file";
    value: IDEFile;
  };

const FileIcon = ({ name, className }: { name: string; className?: string }) => {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "md":
      return <VscMarkdown className={className} />;
    case "json":
      return <VscJson className={className} />;
    case "pdf":
      return <VscFilePdf className={className} />;
    case "tsx":
    case "ts":
    case "js":
    case "jsx":
    case "html":
      return <VscCode className={className} />;
    default:
      return <VscFile className={className} />;
  }
};

export default function CommandPalette() {
  const isOpen = useIDEStore((state) => state.commandPaletteOpen);
  const paletteMode = useIDEStore((state) => state.paletteMode);
  const searchQuery = useIDEStore((state) => state.searchQuery);
  const closeCommandPalette = useIDEStore((state) => state.closeCommandPalette);
  const openCommandPalette = useIDEStore((state) => state.openCommandPalette);
  const openFile = useIDEStore((state) => state.openFile);
  const focusAIPanel = useIDEStore((state) => state.focusAIPanel);
  const setSearchQuery = useIDEStore((state) => state.setSearchQuery);
  const toggleTheme = useIDEStore((state) => state.toggleTheme);
  const toggleTerminal = useIDEStore((state) => state.toggleTerminal);
  const toggleSidebar = useIDEStore((state) => state.toggleSidebar);
  const editorMode = useIDEStore((state) => state.editorMode);
  const setEditorMode = useIDEStore((state) => state.setEditorMode);
  const closeAllTabs = useIDEStore((state) => state.closeAllTabs);
  const deferredQuery = useDeferredValue(searchQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const commands = useMemo(
    () =>
      createCommandDescriptors({
        toggleTheme,
        toggleTerminal,
        toggleSidebar,
        toggleAgentMode: () => {
          const next = editorMode === "agent" ? "editor" : "agent";
          setEditorMode(next);
          if (next === "agent") {
            window.setTimeout(() => {
              window.dispatchEvent(new Event("focus-ai-input"));
            }, 60);
          }
        },
        focusAIPanel: () => {
          focusAIPanel();
          window.setTimeout(() => {
            window.dispatchEvent(new Event("focus-ai-input"));
          }, 60);
        },
        openFileSearch: () => openCommandPalette("files"),
        closeAllTabs,
      }),
    [closeAllTabs, editorMode, focusAIPanel, openCommandPalette, setEditorMode, toggleSidebar, toggleTerminal, toggleTheme],
  );

  const items = useMemo<PaletteEntry[]>(() => {
    const list: PaletteEntry[] = [];
    const normalized = deferredQuery.trim().toLowerCase();

    if (paletteMode === "commands") {
      const matchedCommands = commands
        .filter((command) =>
          normalized
            ? `${command.title} ${command.description}`.toLowerCase().includes(normalized)
            : true,
        )
        .map((command) => ({
          kind: "command" as const,
          value: command,
        }));
      list.push(...matchedCommands);
    }

    // Index portfolio files in both modes so placeholder promises stay truthful.
    const files = searchPortfolioFiles(deferredQuery).map((file) => ({
      kind: "file" as const,
      value: file,
    }));
    list.push(...files);

    return list;
  }, [commands, deferredQuery, paletteMode]);

  useEffect(() => {
    if (!isOpen) {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus({ preventScroll: true });
        previousFocusRef.current = null;
      }
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveIndex(0);
    const timeoutId = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timeoutId);
  }, [isOpen, paletteMode]);

  useEffect(() => {
    setActiveIndex(0);
  }, [deferredQuery, paletteMode]);

  function handleSelect(entry: PaletteEntry) {
    if (entry.kind === "copilot") {
      focusAIPanel();
      closeCommandPalette();
      return;
    }
    if (entry.kind === "file") {
      openFile(entry.value.path);
      closeCommandPalette();
      return;
    }

    entry.value.run();

    if (entry.value.id !== "open-file") {
      closeCommandPalette();
    }
  }

  // Helper to format path as directory
  const formatPath = (path: string) => {
    const parts = path.split("/");
    if (parts.length <= 1) return "./";
    return parts.slice(0, -1).join("/") + "/";
  };

  return (
    <AnimatePresence mode="wait">
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-[10010] flex items-start justify-center bg-black/50 px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          onClick={closeCommandPalette}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-[600px] flex-col overflow-hidden rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            {/* Header: Input Area */}
            <div className="flex items-center gap-3 bg-[var(--bg-soft)] px-4 py-3">
              <span className="flex items-center font-mono text-[15px] leading-none text-[var(--fg-dim)]">&gt;</span>
              <input
                ref={inputRef}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIndex((current) =>
                      items.length ? (current + 1) % items.length : 0,
                    );
                  }

                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex((current) =>
                      items.length ? (current - 1 + items.length) % items.length : 0,
                    );
                  }

                  if (event.key === "Enter") {
                    event.preventDefault();

                    if (items[activeIndex]) {
                      handleSelect(items[activeIndex]);
                    }
                  }

                  if (event.key === "Escape") {
                    event.preventDefault();
                    closeCommandPalette();
                  }
                }}
                placeholder="Go to file or run command..."
                aria-label="Go to file or run command"
                className="h-6 w-full bg-transparent font-sans text-[14px] text-[var(--text-primary)] outline-none placeholder:text-[var(--fg-dim)]"
              />
              <div className="flex items-center">
                <span className="select-none rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[12px] uppercase leading-none text-[var(--fg-dim)]">Esc</span>
              </div>
            </div>

            <div className="h-[1px] w-full bg-[var(--border)]" />

            {/* List Content */}
            <div className="ide-scrollbar flex max-h-[min(520px,70vh)] flex-col overflow-y-auto py-1.5">
              {items.length ? (
                items.map((entry, index) => {
                  const isActive = activeIndex === index;
                  
                  // Show section headers when both commands and files are displayed
                  const showCommandsHeader = entry.kind === "command" && index === 0;
                  const showFilesHeader = entry.kind === "file" && (index === 0 || items[index - 1].kind !== "file");

                  return (
                    <div key={entry.kind === "file" ? entry.value.path : entry.kind === "copilot" ? "copilot" : entry.value.id}>
                      {showCommandsHeader && (
                        <div className="select-none px-4 pb-1 pt-2 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                          Commands
                        </div>
                      )}
                      {showFilesHeader && (
                        <div className="select-none px-4 pb-1 pt-3 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                          Files
                        </div>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => handleSelect(entry)}
                        className={`inset-focus group relative flex h-9 w-full items-center gap-3 px-4 text-left text-[13px] cursor-default ${isActive
                            ? "bg-[var(--border)] text-[var(--text-primary)]"
                            : "text-[var(--fg)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
                          }`}
                      >
                        {entry.kind === "copilot" ? (
                          <>
                            <VscCode className="shrink-0 text-[var(--accent)]" size={16} aria-hidden="true" />
                            <span className="font-mono font-medium text-[var(--accent)]">
                              {entry.value.title}
                            </span>
                            <span className="ml-auto rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--fg-dim)]">
                              {entry.value.shortcut}
                            </span>
                          </>
                        ) : entry.kind === "file" ? (
                          <>
                            <FileIcon name={entry.value.name} className={`shrink-0 ${isActive ? "text-[var(--text-primary)]" : "text-[var(--fg-dim)]"}`} />
                            <span className="truncate font-mono font-medium">
                              {entry.value.name}
                            </span>
                            <span className="ml-auto select-none font-mono text-[12px] text-[var(--fg-dim)]">
                              {formatPath(entry.value.path)}
                            </span>
                          </>
                        ) : (
                          <>
                             <VscSymbolMethod className={`shrink-0 ${isActive ? "text-[var(--text-primary)]" : "text-[var(--fg-dim)]"}`} size={16} />
                             <span className="font-mono font-medium">
                                {entry.value.title}
                             </span>
                             {entry.value.shortcut && (
                               <span className="ml-auto rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--fg-dim)]">
                                 {entry.value.shortcut}
                               </span>
                             )}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                  <div className="font-mono text-[13px] text-[var(--fg-dim)]">No matching results found</div>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="flex select-none items-center justify-between border-t border-[var(--border)] bg-[var(--bg-soft)] px-4 py-2">
               <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--fg-dim)]">
                 <span>↑↓ navigate</span>
                 <span aria-hidden="true">·</span>
                 <span>↵ open</span>
                 <span aria-hidden="true">·</span>
                 <span>Esc close</span>
               </div>
               <div className="hidden items-center gap-1.5 font-mono text-[12px] text-[var(--fg-dim)] sm:flex">
                 <span>Ctrl+Shift+P palette · Ctrl+Shift+L agents</span>
               </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

"use client";

import { getFileIcon } from "@/components/FileIcons";
import { getPortfolioFile } from "@/data/files";
import { useIDEStore } from "@/store/useIDEStore";
import { AnimatePresence, motion } from "framer-motion";
import { VscClose } from "react-icons/vsc";

export default function EditorTabs() {
  const openFiles = useIDEStore((state) => state.openFiles);
  const activeFile = useIDEStore((state) => state.activeFile);
  const setActiveFile = useIDEStore((state) => state.setActiveFile);
  const closeFile = useIDEStore((state) => state.closeFile);

  return (
    <div className="h-[35px] shrink-0 border-b border-[var(--border)] bg-[var(--bg-soft)] shadow-[0_1px_0_var(--border-soft)]">
      <div className="scrollbar-hide flex h-full overflow-x-auto overflow-y-hidden">
        <AnimatePresence initial={false}>
          {openFiles.length ? (
            openFiles.map((path) => {
              const file = getPortfolioFile(path);

              if (!file) {
                return null;
              }

              const isActive = path === activeFile;

              return (
                <motion.div
                  key={path}
                  layout
                  initial={{ opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                  className={`group relative flex h-full min-w-[120px] max-w-[200px] items-center border-r border-[var(--border-soft)] font-mono text-[12px] cursor-default ${isActive
                      ? "bg-[var(--bg)] text-[var(--text-primary)]"
                      : "bg-[var(--bg-soft)] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                    }`}
                >
                  <button
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setActiveFile(path)}
                    className="inset-focus flex h-full min-w-0 flex-1 items-center gap-1.5 truncate px-3 text-left font-mono text-[12px] font-medium cursor-default"
                  >
                    {getFileIcon(file.name, 14)}
                    <span className="truncate">{file.name}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Close ${file.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      closeFile(path);
                    }}
                    className={`inset-focus mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--r-chrome)] text-[var(--fg-dim)] cursor-default hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] ${isActive ? "opacity-75 group-hover:opacity-100" : "opacity-50 group-hover:opacity-90 focus-visible:opacity-100"}`}
                  >
                    <VscClose size={14} />
                  </button>
                  {isActive ? (
                    <motion.span
                      layoutId="active-tab-line"
                      className="absolute inset-x-0 top-0 h-[2px] bg-[var(--accent)]"
                    />
                  ) : null}
                </motion.div>
              );
            })
          ) : (
            <div className="flex h-full items-center px-4 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
              No active editor
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

"use client";

import AboutTab from "@/components/AboutTab";
import ContactTab from "@/components/ContactTab";
import EditorTabs from "@/components/EditorTabs";
import ExperienceTab from "@/components/ExperienceTab";
import HomeTab from "@/components/HomeTab";
import ProjectsTab from "@/components/ProjectsTab";
import ReadmeTab from "@/components/ReadmeTab";
import SkillsTab from "@/components/SkillsTab";
import { usePathname } from "next/navigation";
import { getPortfolioFile, routes } from "@/data/files";
import { useIDEStore } from "@/store/useIDEStore";
import Prism from "prismjs";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-json";
import { motion } from "framer-motion";
import { Fragment, useEffect, useMemo, useState } from "react";

export default function CodeEditor() {
  const pathname = usePathname();
  const selected = useIDEStore((state) => state.activeFile);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const activeFile = mounted ? selected : routes[pathname];
  const file = activeFile ? getPortfolioFile(activeFile) : undefined;
  const [activeLine, setActiveLine] = useState(1);

  const highlightedLines = useMemo(() => {
    if (!file) {
      return [];
    }

    const language =
      file.language === "json"
        ? "json"
        : file.language === "tsx"
          ? "tsx"
          : "typescript";

    const grammar =
      Prism.languages[language] ??
      Prism.languages.tsx ??
      Prism.languages.typescript ??
      Prism.languages.json;

    return Prism.highlight(file.content, grammar, language).split("\n");
  }, [file]);

  useEffect(() => {
    if (!file) {
      setActiveLine(1);
      return;
    }

    const index = file.content
      .split("\n")
      .findIndex((line) => line.trim().length > 0);

    setActiveLine(index >= 0 ? index + 1 : 1);
  }, [file]);

  const renderCustomTab = () => {
    if (!file) return null;
    switch (file.name) {
      case "home.tsx":
        return <HomeTab />;
      case "projects.ts":
        return <ProjectsTab />;
      case "skills.json":
        return <SkillsTab />;
      case "experience.ts":
        return <ExperienceTab />;
      case "contact.css":
        return <ContactTab />;
      case "README.md":
        return <ReadmeTab />;
      case "about.html":
        return <AboutTab />;
      default:
        return null;
    }
  };

  const isCustomTab = file && [
    "home.tsx",
    "projects.ts",
    "skills.json",
    "experience.ts",
    "contact.css",
    "README.md",
    "about.html",
  ].includes(file.name);
  const shortcuts = [
    ["Quick Open file", "Ctrl+P"],
    ["Command Palette", "Ctrl+Shift+P"],
    ["Toggle Panel (Terminal)", "Ctrl+J"],
    ["Toggle / Focus Agent", "Ctrl+I"],
    ["Agents Window", "Ctrl+Shift+L"],
    ["Toggle Side Bar", "Ctrl+B"],
    ["Close all tabs", "Shift+Alt+W"],
    ["Zoom", "Ctrl +/-"],
  ];

  const minimapLines = useMemo(() => {
    if (!file) return [];
    const lengths = [68, 42, 84, 56, 72, 34, 90, 62, 48, 78, 52, 66, 38, 86, 60, 44, 74, 58, 82, 40, 64, 50];
    const seed = file.name.length;
    return lengths.map((w, i) => ({
      width: `${Math.max(24, (w + ((seed * 13 + i * 7) % 18)) % 95)}%`,
      accent: i === 0 || (i + seed) % 7 === 0,
      dim: i % 3 === 1,
    }));
  }, [file]);

  const breadcrumbParts = file ? ["aniket", ...file.path.split("/")] : [];

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--bg)] text-[var(--fg)]">
      <EditorTabs />
      {file && activeFile ? (
        <nav aria-label="Breadcrumb" className="editor-breadcrumb">
          {breadcrumbParts.map((part, index) => {
            const isLast = index === breadcrumbParts.length - 1;
            return (
              <Fragment key={`${part}-${index}`}>
                {index > 0 && <span className="crumb-sep" aria-hidden="true">›</span>}
                <span className={isLast ? "crumb-current truncate" : "truncate"}>{part}</span>
              </Fragment>
            );
          })}
        </nav>
      ) : null}

      <div className="min-h-0 flex-1 overflow-hidden">
        {!file || !activeFile ? (
          <div className="flex h-full items-center justify-center px-6 pb-16 text-[var(--fg)]">
            <div className="w-full max-w-3xl rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-6 md:p-8">
              <div className="font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                Welcome
              </div>
              <h2 className="mt-3 font-mono text-[20px] leading-[26px] font-semibold text-[var(--text-primary)]">
                Keyboard shortcuts
              </h2>
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {shortcuts.map(([label, combo]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-[var(--r-control)] border border-[var(--border-soft)] bg-[var(--bg-card)] px-4 py-3"
                  >
                    <span className="font-sans text-[13px] text-[var(--fg)]">{label}</span>
                    <kbd className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] px-2 py-1 font-mono text-[12px] text-[var(--fg)]">
                      {combo}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex h-full min-h-0">
            <motion.div
              key={file.path}
              className="h-full min-w-0 flex-1"
              initial={mounted ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {isCustomTab ? (
                renderCustomTab()
              ) : (
                <div className="ide-scrollbar h-full overflow-auto bg-[var(--bg)]">
                  <div
                    data-ide-editor-content="true"
                    className="min-w-max py-4 text-[13px]"
                  >
                    {highlightedLines.map((line, index) => {
                      const isActive = activeLine === index + 1;

                      return (
                        <div
                          key={`${file.path}-${index + 1}`}
                          onClick={() => setActiveLine(index + 1)}
                          className={`grid min-h-6 grid-cols-[48px_minmax(0,1fr)] items-start ${
                            isActive ? "border-l-[2px] border-l-[var(--accent)] bg-[var(--accent-subtle)]" : "border-l-[2px] border-l-transparent hover:bg-[var(--bg-soft)]"
                          }`}
                        >
                          <div
                            className={`select-none px-3 text-right font-mono text-[12px] leading-6 ${
                              isActive
                                ? "text-[var(--fg)]"
                                : "text-[var(--selection,#665c54)]"
                            }`}
                          >
                            {index + 1}
                          </div>
                          <pre className="m-0 overflow-visible px-4">
                            <code
                              className="block whitespace-pre font-mono text-[13px] leading-6 text-[var(--fg)]"
                              dangerouslySetInnerHTML={{
                                __html: line.length ? line : "&nbsp;",
                              }}
                            />
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
            {/* Subtle Cursor minimap cue (non-interactive, desktop wide) */}
            <div
              aria-hidden="true"
              className="hidden w-12 shrink-0 select-none flex-col gap-[5px] border-l border-[var(--border-soft)] bg-[var(--bg-soft)]/50 px-2 py-4 xl:flex"
            >
              <div className="mb-1 h-12 rounded-[2px] border border-[var(--border)] bg-[var(--bg-card)]/40" />
              {minimapLines.map((bar, idx) => (
                <div
                  key={idx}
                  className={`h-[3px] rounded-full ${
                    bar.accent
                      ? "bg-[var(--accent)]/45"
                      : bar.dim
                        ? "bg-[var(--fg-dim)]/20"
                        : "bg-[var(--fg)]/25"
                  }`}
                  style={{ width: bar.width }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

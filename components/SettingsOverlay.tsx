"use client";

import { useIDEStore, ThemeMode } from "@/store/useIDEStore";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  VscClose,
  VscCheck,
  VscColorMode,
  VscTerminal,
  VscSearch,
  VscSettingsGear,
  VscCode,
  VscSymbolMethod,
} from "react-icons/vsc";

const THEMES: { color: string; id: ThemeMode; label: string; tones: [string, string, string] }[] = [
  { id: "gruvbox", label: "Gruvbox", color: "#fabd2f", tones: ["#282828", "#3c3836", "#fabd2f"] },
  { id: "aniket-dark", label: "Aniket Dark", color: "#A05EF8", tones: ["#0b0b0b", "#1c1c1c", "#A05EF8"] },
  { id: "synthwave", label: "Synthwave", color: "#ff6ac1", tones: ["#0d0221", "#1e0a46", "#ff6ac1"] },
  { id: "dracula", label: "Dracula", color: "#bd93f9", tones: ["#181920", "#282a36", "#bd93f9"] },
  { id: "light", label: "Light", color: "#7c3aed", tones: ["#ffffff", "#f3f3f3", "#7c3aed"] },
  { id: "cursor-warm", label: "Cursor Warm", color: "#f54e00", tones: ["#f2f1ed", "#ebeae5", "#f54e00"] },
  { id: "rose-pine", label: "Rosé Pine", color: "#ebbcba", tones: ["#191724", "#26233a", "#ebbcba"] },
  { id: "tokyo-night", label: "Tokyo Night", color: "#7aa2f7", tones: ["#1a1b26", "#24283b", "#7aa2f7"] },
  { id: "catppuccin", label: "Catppuccin", color: "#cba6f7", tones: ["#1e1e2e", "#313244", "#cba6f7"] },
  { id: "nord", label: "Nord", color: "#88c0d0", tones: ["#2e3440", "#4c566a", "#88c0d0"] },
];

export default function SettingsOverlay() {
  const settingsOpen = useIDEStore((state) => state.settingsOpen);
  const closeSettings = useIDEStore((state) => state.closeSettings);
  const theme = useIDEStore((state) => state.theme);
  const setTheme = useIDEStore((state) => state.setTheme);
  const toggleTerminal = useIDEStore((state) => state.toggleTerminal);
  const openCommandPalette = useIDEStore((state) => state.openCommandPalette);
  const [hoveredTheme, setHoveredTheme] = useState<ThemeMode | null>(null);

  useEffect(() => {
    if (!settingsOpen) {
      setHoveredTheme(null);
    }
  }, [settingsOpen]);

  const shortcuts = [
    { label: "Command Palette", keys: "Ctrl+Shift+P" },
    { label: "Quick Open File", keys: "Ctrl+P" },
    { label: "Toggle Side Bar", keys: "Ctrl+B" },
    { label: "Toggle Panel (Terminal)", keys: "Ctrl+J" },
    { label: "Toggle / Focus Agent", keys: "Ctrl+I" },
    { label: "Editor / Agents Window", keys: "Ctrl+Shift+L" },
    { label: "Cycle Theme", keys: "Ctrl+Shift+T" },
    { label: "Zoom In/Out", keys: "Ctrl +/-" },
  ];
  const previewTheme =
    THEMES.find((entry) => entry.id === (hoveredTheme ?? theme)) ?? THEMES[0];

  const handleThemeSelect = (nextTheme: ThemeMode) => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
  };

  return (
    <AnimatePresence>
      {settingsOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            aria-hidden="true"
            onClick={closeSettings}
            className="fixed inset-0 z-[10000] bg-black/50"
          />

          {/* Settings Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="fixed inset-y-0 right-0 z-[10001] w-full max-w-[360px] border-l border-[var(--border)] bg-[var(--bg-soft)] shadow-[0_12px_32px_rgba(0,0,0,0.45)] md:max-w-[400px]"
          >
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <VscSettingsGear className="text-[var(--fg-dim)]" size={16} />
                  <span className="font-mono text-[11px] leading-4 font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                    Settings
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close settings"
                  onClick={closeSettings}
                  className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-transparent text-[var(--fg-dim)] hover:border-[var(--border)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
                >
                  <VscClose size={18} />
                </button>
              </div>

              {/* Content */}
              <div className="ide-scrollbar flex-1 overflow-y-auto px-4 pt-6 pb-14">
                {/* Color Theme */}
                <section className="mb-8">
                  <h3 className="mb-3 flex items-center gap-2 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                    <VscColorMode size={14} />
                    Color Theme
                  </h3>
                  <div className="mb-4 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] p-3">
                    <div className="mb-2.5 flex items-center justify-between font-mono text-[12px] leading-4 uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                      <span>Accent swatch</span>
                      <span className="text-[var(--fg)]">{previewTheme.label}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {THEMES.map((t) => {
                        const selected = theme === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleThemeSelect(t.id)}
                            onMouseEnter={() => setHoveredTheme(t.id)}
                            onMouseLeave={() => setHoveredTheme(null)}
                            aria-label={`Select ${t.label} theme`}
                            aria-pressed={selected}
                            title={t.label}
                            className={`h-6 w-6 rounded-full border border-[var(--border)] ${selected ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]" : "hover:border-[var(--fg)]"}`}
                            style={{ backgroundColor: t.color }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {THEMES.map((t) => {
                      const selected = theme === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={selected}
                          onFocus={() => setHoveredTheme(t.id)}
                          onBlur={() => setHoveredTheme(null)}
                          onClick={() => handleThemeSelect(t.id)}
                          onMouseEnter={() => setHoveredTheme(t.id)}
                          onMouseLeave={() => setHoveredTheme(null)}
                          className={`group flex h-[96px] flex-col justify-between rounded-[var(--r-control)] border p-3 text-left ${
                            selected
                              ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--text-primary)]"
                              : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--selection)] hover:bg-[var(--bg-card)]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span
                              className="h-6 w-6 shrink-0 rounded-full border border-[var(--border)]"
                              style={{ backgroundColor: t.color }}
                              aria-hidden="true"
                            />
                            {selected ? (
                              <VscCheck size={16} className="text-[var(--accent)]" aria-hidden="true" />
                            ) : (
                              <div className="flex h-4 w-10 overflow-hidden rounded-[var(--r-chrome)] border border-[var(--border)]" aria-hidden="true">
                                {t.tones.map((tone, index) => (
                                  <span key={`${t.id}-${index}`} className="flex-1" style={{ backgroundColor: tone }} />
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-mono text-[13px] leading-5 font-medium text-[var(--text-primary)]">{t.label}</div>
                            <div className="truncate font-mono text-[12px] leading-4 text-[var(--fg-dim)]">{t.id}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Quick Actions */}
                <section className="mb-8">
                  <h3 className="mb-3 flex items-center gap-2 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                    <VscSymbolMethod size={14} />
                    Quick Actions
                  </h3>
                  <div className="grid gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        toggleTerminal();
                        closeSettings();
                      }}
                      className="flex items-center gap-3 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-left text-[13px] text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--bg-card)]"
                    >
                      <VscTerminal size={16} className="shrink-0 text-[var(--accent)]" />
                      <div className="flex flex-1 flex-col leading-tight">
                        <span className="font-mono font-medium text-[var(--text-primary)]">Toggle Terminal</span>
                        <span className="mt-0.5 font-sans text-[12px] text-[var(--fg-dim)]">Open/close IDE console</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openCommandPalette("commands");
                        closeSettings();
                      }}
                      className="flex items-center gap-3 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-left text-[13px] text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--bg-card)]"
                    >
                      <VscCode size={16} className="shrink-0 text-[var(--accent)]" />
                      <div className="flex flex-1 flex-col leading-tight">
                        <span className="font-mono font-medium text-[var(--text-primary)]">Command Palette</span>
                        <span className="mt-0.5 font-sans text-[12px] text-[var(--fg-dim)]">Run IDE commands</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openCommandPalette("files");
                        closeSettings();
                      }}
                      className="flex items-center gap-3 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-left text-[13px] text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--bg-card)]"
                    >
                      <VscSearch size={16} className="shrink-0 text-[var(--accent)]" />
                      <div className="flex flex-1 flex-col leading-tight">
                        <span className="font-mono font-medium text-[var(--text-primary)]">Search Files</span>
                        <span className="mt-0.5 font-sans text-[12px] text-[var(--fg-dim)]">Quickly open any file</span>
                      </div>
                    </button>
                  </div>
                </section>

                {/* Shortcuts */}
                <section>
                  <h3 className="mb-3 flex items-center gap-2 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
                    <VscCode size={14} />
                    Keyboard Shortcuts
                  </h3>
                  <div className="overflow-hidden rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)]">
                    {shortcuts.map((s, idx) => (
                      <div
                        key={s.label}
                        className={`flex items-center justify-between px-3 py-2 text-[13px] ${
                          idx !== shortcuts.length - 1 ? "border-b border-[var(--border-soft)]" : ""
                        }`}
                      >
                        <span className="font-sans text-[var(--fg)]">{s.label}</span>
                        <kbd className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--fg)]">
                          {s.keys}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Footer */}
              <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-mono text-[12px] font-semibold text-[var(--text-primary)]">Aniket IDE</span>
                    <span className="font-mono text-[12px] text-[var(--fg-dim)]">v1.4.0</span>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-[12px] text-[var(--fg-dim)]">Built by</span>
                    <span className="font-mono text-[12px] font-medium text-[var(--text-primary)]">Aniket Karmakar</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

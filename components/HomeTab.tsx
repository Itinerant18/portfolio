"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Code2, Download } from "lucide-react";
import { Actions, Socials } from "./Profile";
import { PROJECTS, projectsFor } from "@/src/data/projects";
import { portfolioProfile } from "@/data/content";
import { useIDEStore } from "@/store/useIDEStore";

const CURRENTLY_LINES = [
  "shipping AI agents at SEPLE",
  "breaking RAG in interesting ways",
  "open to GenAI roles",
] as const;

function useCountUp(target: number, durationMs = 600) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    setValue(0);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

export default function HomeTab() {
  return (
    <div className="grid h-full grid-rows-[minmax(0,1fr)_auto]">
      <HomeContent />
      {/* The mobile guide gets its own row outside the scrollable hero. */}
      <div id="tour-sheet" />
    </div>
  );
}

function HomeContent() {
  const router = useRouter();
  const setEditorMode = useIDEStore((s) => s.setEditorMode);
  const [lineIndex, setLineIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const totalProjects = PROJECTS.length;
  const aiCount = projectsFor("AI & Agents").length;
  const fullStackCount = projectsFor("Full-Stack").length;

  const animTotal = useCountUp(totalProjects);
  const animAI = useCountUp(aiCount);
  const animFS = useCountUp(fullStackCount);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setLineIndex((idx) => (idx + 1) % CURRENTLY_LINES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused]);

  const askExperience = () => {
    setEditorMode("agent");
    window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("agent-ask", {
          detail: "Tell me about Aniket's work experience",
        }),
      );
    }, 150);
  };

  const downloadResume = () => {
    const link = document.createElement("a");
    link.href = "/Aniket_resume_updated.pdf";
    link.download = "Aniket-Karmakar-Resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="profile-scroll ide-scrollbar hero-blueprint">
      <article className="profile home-intro">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1 font-mono text-[12px] text-[var(--fg)]">
          <span
            className="h-2 w-2 rounded-full bg-[var(--green)] availability-pulse"
            aria-hidden="true"
          />
          <span>{portfolioProfile.availability}</span>
        </div>

        <h1 className="hero-glow">Aniket Karmakar</h1>
        <h2>
          Junior Executive Engineer, R&amp;D at{" "}
          <span className="whitespace-nowrap">
            SEPLE
            <span className="block-caret" aria-hidden="true" />
          </span>
        </h2>

        <div
          className="mb-3 flex min-h-[24px] items-center font-mono text-[13px] text-[var(--fg-dim)]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-live="polite"
        >
          <span className="mr-1.5 text-[var(--accent)]">currently:</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={CURRENTLY_LINES[lineIndex]}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="text-[var(--fg)]"
            >
              {CURRENTLY_LINES[lineIndex]}
            </motion.span>
          </AnimatePresence>
        </div>

        <p>
          I build tools that help people work with complex systems, from an AI
          terminal that checks commands before they run to an app that connects
          engineers to devices with a QR scan.
        </p>
        <p className="font-mono !text-[13px] !text-[var(--fg-dim)]">
          Kolkata, India · Open to relocate anywhere in India.
        </p>

        <Actions />

        {/* Compact Cursor-style Agent Status Card */}
        <section
          aria-label="Agent quick actions"
          className="!mt-4 !border !border-[var(--border)] !pt-3 rounded-[var(--r-card)] bg-[var(--bg-soft)] px-4 pb-3"
        >
          <div className="mb-2.5 flex items-center gap-2 font-mono text-[12px] text-[var(--fg)]">
            <Code2 size={14} className="text-[var(--accent)]" aria-hidden="true" />
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--green)] availability-pulse"
              aria-hidden="true"
            />
            <span className="font-medium">Agent ready</span>
            <span className="ml-auto text-[var(--fg-dim)]">local + live</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => router.push("/projects")}
              className="inline-flex items-center gap-1.5 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>View projects</span>
              <ArrowUpRight size={13} className="cta-arrow" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={askExperience}
              className="inline-flex items-center gap-1.5 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Ask about experience</span>
            </button>
            <button
              type="button"
              onClick={downloadResume}
              className="inline-flex items-center gap-1.5 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Download size={13} aria-hidden="true" />
              <span>Download resume</span>
            </button>
          </div>
        </section>

        <div className="profile-stats">
          <span>
            <b style={{ width: `${String(totalProjects).length}ch` }}>{animTotal}</b> projects
          </span>
          <span>
            <b style={{ width: `${String(aiCount).length}ch` }}>{animAI}</b> AI &amp; agents
          </span>
          <span>
            <b style={{ width: `${String(fullStackCount).length}ch` }}>{animFS}</b> full-stack
          </span>
        </div>

        <Socials />
      </article>
    </div>
  );
}

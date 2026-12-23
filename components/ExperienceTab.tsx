"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Download, GitBranch, GitCommitHorizontal, Mail } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { experienceTimeline } from "@/data/content";

interface CommitEntry {
  hash: string;
  branch: string;
  period: string;
  location: string;
  role: string;
  company: string;
  diffs: { kind: "add" | "remove"; label: string; text: string }[];
}

const COMMITS: CommitEntry[] = [
  {
    hash: "a94f2c1",
    branch: "main",
    period: experienceTimeline[0].period,
    location: experienceTimeline[0].location,
    role: experienceTimeline[0].role,
    company: experienceTimeline[0].company,
    diffs: [
      { kind: "add", label: "shipped", text: "FAS-Control: React + TypeScript Capacitor app with MLKit QR scanning for ESP32 server management." },
      { kind: "add", label: "shipped", text: "Dexter live: cloud-native RAG support assistant for industrial control panels." },
      { kind: "add", label: "shipped", text: "SAI rollout workflows supporting 100+ bank branches and Swatch360 Flutter app on ThingsBoard PE." },
      { kind: "add", label: "automated", text: "Internal Python/JS R&D tools and IoT workflows bridging embedded hardware with cloud services." },
      { kind: "remove", label: "manual", text: "Manual laptop-only field configuration replaced with QR-driven mobile workflows." },
    ],
  },
  {
    hash: "f1b8d30",
    branch: "feature/freelance",
    period: "Independent · 2025–2026",
    location: "Remote",
    role: "Full-Stack & AI Builder",
    company: "Urban Assist, MediFlow & Client Concepts",
    diffs: [
      { kind: "add", label: "shipped", text: "Urban Assist marketplace + provider portal (Next.js, Supabase, Stripe Connect)." },
      { kind: "add", label: "shipped", text: "MediFlow application work shipped on freelance branch (details & links pending copy pack)." },
      { kind: "remove", label: "manual", text: "Split booking, onboarding, and dispatch spreadsheets consolidated into one portal flow." },
    ],
  },
  {
    hash: "7d2e81b",
    branch: "intern/fullstack",
    period: experienceTimeline[1].period,
    location: experienceTimeline[1].location,
    role: experienceTimeline[1].role,
    company: experienceTimeline[1].company,
    diffs: [
      { kind: "add", label: "shipped", text: "Real-time chat application built with Java and JSP." },
      { kind: "add", label: "automated", text: "Tested procedurally generated game environments across repeat runs." },
    ],
  },
  {
    hash: "4b19c03",
    branch: "intern/ai-ml",
    period: experienceTimeline[2].period,
    location: experienceTimeline[2].location,
    role: experienceTimeline[2].role,
    company: experienceTimeline[2].company,
    diffs: [
      { kind: "add", label: "shipped", text: "Python + OpenCV hand-gesture cursor control pipeline and facial recognition algorithm." },
    ],
  },
  {
    hash: "2f8a6e4",
    branch: "intern/cloud",
    period: experienceTimeline[3].period,
    location: experienceTimeline[3].location,
    role: experienceTimeline[3].role,
    company: experienceTimeline[3].company,
    diffs: [
      { kind: "add", label: "shipped", text: "Cloud data pipelines deployed on Amazon S3 and AWS Lambda." },
    ],
  },
];

export default function ExperienceTab() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(1);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    a94f2c1: true,
    f1b8d30: true,
  });

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setScrollProgress(1);
      return;
    }
    const update = () => {
      const max = container.scrollHeight - container.clientHeight;
      if (max <= 4) {
        setScrollProgress(1);
        return;
      }
      const next = Math.min(1, Math.max(0.28, (container.scrollTop + container.clientHeight * 0.45) / container.scrollHeight));
      setScrollProgress(next);
    };
    update();
    container.addEventListener("scroll", update, { passive: true });
    return () => container.removeEventListener("scroll", update);
  }, []);

  const toggle = (hash: string) => {
    setExpanded((prev) => ({ ...prev, [hash]: !prev[hash] }));
  };

  return (
    <div ref={scrollRef} className="profile-scroll ide-scrollbar">
      <article className="profile" data-ide-editor-content="true">
        <h1>Experience</h1>
        <p className="!mt-0 mb-6 font-mono text-[12px] leading-5 text-[var(--fg-dim)]">
          <span className="text-[var(--syntax-punctuation)]">{"// "}</span>
          export const experience = gitLog(&quot;main&quot;, &quot;feature/freelance&quot;)
        </p>

        <div className="relative pl-7 sm:pl-9">
          {/* Base timeline rail */}
          <span
            aria-hidden="true"
            className="absolute left-[9px] top-3 bottom-3 w-px bg-[var(--border)] sm:left-[11px]"
          />
          {/* Scroll-drawn gold accent spine */}
          <span
            aria-hidden="true"
            className="absolute left-[9px] top-3 bottom-3 w-[2px] origin-top bg-[var(--accent)] transition-transform duration-200 ease-out sm:left-[11px]"
            style={{ transform: `scaleY(${scrollProgress})` }}
          />

          <div className="flex flex-col gap-5">
            {COMMITS.map((commit, idx) => {
              const isOpen = !!expanded[commit.hash];
              const isMain = commit.branch === "main";
              return (
                <Reveal key={commit.hash} delayMs={Math.min(idx * 50, 200)}>
                  <div className="group relative">
                    {/* Commit node */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-7 top-4 flex h-5 w-5 items-center justify-center rounded-full border sm:-left-9 ${
                        isMain
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--fg-on-accent)]"
                          : "border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg-dim)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                      }`}
                    >
                      <GitCommitHorizontal size={12} />
                    </span>

                    <div className="rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] transition-colors hover:border-[var(--selection)]">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggle(commit.hash)}
                        className="inset-focus flex w-full flex-col gap-2 p-4 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
                          <span className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)] px-1.5 py-0.5 text-[var(--accent)] tabular-nums">
                            {commit.hash}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                              isMain
                                ? "border-[var(--green)] bg-[var(--bg-card)] text-[var(--green)]"
                                : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-dim)]"
                            }`}
                          >
                            <GitBranch size={11} aria-hidden="true" />
                            {commit.branch}
                          </span>
                          <span className="ml-auto flex items-center gap-1.5 text-[var(--fg-dim)] tabular-nums">
                            <span>{commit.period}</span>
                            <ChevronDown
                              size={15}
                              className={`transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="!m-0 text-[18px] font-semibold text-[var(--text-primary)]">
                            {commit.role}
                          </h2>
                          <span className="font-mono text-[12px] text-[var(--fg-dim)]">{commit.location}</span>
                        </div>
                        <div className="font-mono text-[13px] text-[var(--accent)]">{commit.company}</div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-[var(--border-soft)] bg-[var(--bg)] px-4 py-3 font-mono text-[12.5px] leading-5">
                              {commit.diffs.map((diff) => {
                                const isAdd = diff.kind === "add";
                                return (
                                  <div
                                    key={diff.text}
                                    className={`mb-2 flex items-start gap-2 rounded-[var(--r-chrome)] px-2 py-1.5 last:mb-0 ${
                                      isAdd
                                        ? "bg-[color-mix(in_srgb,var(--green)_8%,transparent)]"
                                        : "bg-[color-mix(in_srgb,var(--warning)_8%,transparent)]"
                                    }`}
                                  >
                                    <span
                                      className={`shrink-0 font-semibold ${
                                        isAdd ? "text-[var(--green)]" : "text-[var(--warning)]"
                                      }`}
                                      aria-hidden="true"
                                    >
                                      {isAdd ? "+" : "−"}
                                    </span>
                                    <span className="shrink-0 text-[var(--fg-dim)]">{diff.label}:</span>
                                    <span className="font-sans text-[14px] leading-5 text-[var(--fg)]">
                                      {diff.text}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-[var(--border-soft)] pt-6">
          <Link href="/projects" className="profile-button primary">
            <span>View Projects</span>
            <ArrowUpRight size={15} className="cta-arrow" />
          </Link>
          <a
            href="/Aniket_resume_updated.pdf"
            download="Aniket-Karmakar-Resume.pdf"
            className="profile-button"
          >
            <Download size={16} />
            <span>Download Resume</span>
          </a>
          <Link href="/contact" className="profile-button">
            <Mail size={16} />
            <span>Contact</span>
          </Link>
        </div>
      </article>
    </div>
  );
}

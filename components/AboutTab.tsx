"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Download, Mail } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { certifications, contactDetails, educationTimeline } from "@/data/content";

function TermTooltip({ term, detail }: { term: string; detail: string }) {
  return (
    <span className="group relative inline-block">
      <button
        type="button"
        className="inline cursor-help rounded-[3px] border-b border-dashed border-[var(--accent)] px-0.5 font-mono text-[14px] text-[var(--accent)]"
        aria-label={`${term}: ${detail}`}
      >
        {term}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-2 text-left font-sans text-[12px] leading-4 text-[var(--fg)] opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {detail}
      </span>
    </span>
  );
}

function Row({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 items-start sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-4">
      <span
        aria-hidden="true"
        className="select-none pt-1 text-right font-mono text-[12px] leading-5 text-[#665c54] tabular-nums"
      >
        {String(n).padStart(2, "0")}
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const OUTCOMES = [
  {
    name: "Dexter live",
    tag: "RAG · Production",
    summary: (
      <>
        A live technical support assistant using{" "}
        <TermTooltip
          term="RAG"
          detail="Retrieval-augmented generation over industrial control panel manuals via Supabase pgvector and Pinecone."
        />{" "}
        so engineers get sourced answers across languages instead of digging through PDFs.
      </>
    ),
  },
  {
    name: "SAI · 100+ bank branches",
    tag: "IoT · Rollout",
    summary: (
      <>
        Worked on connected-device workflows and field software supporting security panels and{" "}
        <TermTooltip
          term="ESP32"
          detail="Low-cost Wi-Fi/BLE microcontrollers managed from the field via QR scan in the FAS-Control mobile app."
        />{" "}
        servers across 100+ bank branches.
      </>
    ),
  },
  {
    name: "Tender Agent",
    tag: "AI Agents · Workflow",
    summary: (
      <>
        An AI procurement workflow that discovers tenders and extracts{" "}
        <TermTooltip
          term="NIT/BOQ"
          detail="Notice Inviting Tender (eligibility & deadlines) paired with the Bill of Quantities (itemized pricing lines)."
        />{" "}
        details together so teams review opportunities in one pass.
      </>
    ),
  },
] as const;

const OBSESSIONS = [
  "Agent guardrails & AST sandboxing",
  "MCP tool ergonomics",
  "Retrieval evals that catch silent misses",
  "Mobile-to-hardware UX",
] as const;

export default function AboutTab() {
  const degree = educationTimeline[0];
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactDetails.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignores clipboard denial cleanly.
    }
  };

  return (
    <div className="profile-scroll ide-scrollbar">
      <article className="profile" data-ide-editor-content="true">
        <div className="flex flex-col gap-6">
          <Row n={1}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1 font-mono text-[12px] text-[var(--fg)]">
                <span className="h-2 w-2 rounded-full bg-[var(--green)] availability-pulse" aria-hidden="true" />
                Open to relocate · Kolkata
              </span>
              <button
                type="button"
                onClick={copyEmail}
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {copied ? <Check size={13} className="text-[var(--green)]" /> : <Copy size={13} />}
                <span>{copied ? "copied!" : contactDetails.email}</span>
              </button>
            </div>
          </Row>

          <Row n={2}>
            <h1 className="!mb-2">About me</h1>
            <p className="!mt-0 text-[16px] text-[var(--text-primary)]">
              Electronics grad turned software engineer. I like building tools for people who have to deal with messy real-world systems — hardware in the field, thick equipment manuals, and AI agents that shouldn&apos;t run destructive shell commands unchecked.
            </p>
          </Row>

          <Reveal>
            <Row n={3}>
              <h2 className="!mt-2 !mb-3 font-mono !text-[13px] uppercase tracking-[0.06em] text-[var(--accent)]">
                ## what I actually do
              </h2>
              <div className="flex flex-col gap-3">
                {OUTCOMES.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-4 hover:border-[var(--selection)]"
                  >
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-sans text-[15px] font-semibold text-[var(--text-primary)]">
                        {item.name}
                      </h3>
                      <span className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[12px] text-[var(--fg-dim)]">
                        {item.tag}
                      </span>
                    </div>
                    <p className="!m-0 text-[14px] leading-6 text-[var(--fg)]">{item.summary}</p>
                  </div>
                ))}
              </div>
            </Row>
          </Reveal>

          <Reveal delayMs={60}>
            <Row n={4}>
              <h2 className="!mt-2 !mb-3 font-mono !text-[13px] uppercase tracking-[0.06em] text-[var(--accent)]">
                ## currently obsessed with
              </h2>
              <div className="flex flex-wrap gap-2">
                {OBSESSIONS.map((item) => (
                  <span
                    key={item}
                    className="rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-[12px] text-[var(--fg)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </Row>
          </Reveal>

          <Reveal delayMs={90}>
            <Row n={5}>
              <h2 className="!mt-2 !mb-2 font-mono !text-[13px] uppercase tracking-[0.06em] text-[var(--accent)]">
                ## off the clock
              </h2>
              <p className="!m-0 text-[15px] text-[var(--fg)]">
                Usually tinkering with small hardware builds, side projects I promised I&apos;d finish in a weekend, or chasing Kolkata street food.
              </p>
            </Row>
          </Reveal>

          <Reveal delayMs={120}>
            <Row n={6}>
              <h2 className="!mt-2 !mb-3 font-mono !text-[13px] uppercase tracking-[0.06em] text-[var(--accent)]">
                ## education &amp; certs
              </h2>
              <div className="overflow-hidden rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] font-mono text-[13px]">
                <div className="flex flex-col justify-between gap-1 border-b border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="text-[var(--text-primary)]">B.Tech ECE · {degree.institution}</div>
                    <div className="text-[12px] text-[var(--fg-dim)]">{degree.location}</div>
                  </div>
                  <div className="text-[12px] text-[var(--accent)] tabular-nums">
                    Aug 2021 – Aug 2024 · CGPA {degree.grade}
                  </div>
                </div>
                {certifications.map((cert, index) => (
                  <div
                    key={cert.name}
                    className={`flex flex-col justify-between gap-1 px-4 py-2.5 sm:flex-row sm:items-center ${
                      index < certifications.length - 1 ? "border-b border-[var(--border-soft)]" : ""
                    }`}
                  >
                    <span className="text-[var(--fg)]">{cert.name} · {cert.issuer}</span>
                    <span className="text-[12px] text-[var(--fg-dim)] tabular-nums">{cert.date}</span>
                  </div>
                ))}
              </div>
            </Row>
          </Reveal>

          <Reveal delayMs={140}>
            <Row n={7}>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/contact" className="profile-button primary">
                  <Mail size={16} />
                  <span>Contact</span>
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
              </div>
            </Row>
          </Reveal>
        </div>
      </article>
    </div>
  );
}

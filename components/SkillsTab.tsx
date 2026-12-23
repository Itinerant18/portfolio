"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { PROJECTS } from "@/src/data/projects";

type GroupKey = "all" | "ai-agents" | "full-stack" | "cloud-devops" | "iot";

interface SkillDep {
  name: string;
  version: string;
  note?: string;
  projectIds: string[];
}

const CORE_STACK = ["TypeScript", "React", "Next.js", "Python", "Supabase", "MCP"] as const;

const GROUPS: { key: GroupKey; label: string; deps: SkillDep[] }[] = [
  {
    key: "ai-agents",
    label: "ai-agents",
    deps: [
      { name: "MCP (Model Context Protocol)", version: "prod", projectIds: ["parry", "social-media-mcp"] },
      { name: "RAG & Vector Search", version: "prod", note: "pgvector + Pinecone", projectIds: ["dexter-tech-support-ai"] },
      { name: "LLM Workflows & Classification", version: "prod", projectIds: ["seple-tender-agent", "crystal-people-lite"] },
      { name: "AST Safety / Sandboxing", version: "prod", projectIds: ["parry"] },
      { name: "LightGBM / Time-Series ML", version: "prod", projectIds: ["swatch360-telemetry"] },
    ],
  },
  {
    key: "full-stack",
    label: "full-stack",
    deps: [
      { name: "TypeScript & JavaScript", version: "core", projectIds: ["vahnly-driver", "bohemian-optical", "personal-colour-picker"] },
      { name: "React & Next.js", version: "core", projectIds: ["urban-assist", "urban-assist-pro", "crystal-people-lite", "dexter-tech-support-ai"] },
      { name: "Node.js / FastAPI", version: "prod", projectIds: ["crystal-people-lite", "pookies-ai-zone"] },
      { name: "Go", version: "assisted", note: "AI-agent-assisted · Vahnly backend", projectIds: ["vahnly", "parry"] },
      { name: "Supabase & Stripe", version: "prod", projectIds: ["urban-assist", "urban-assist-pro", "serendipity"] },
      { name: "React Native / Expo / Flutter", version: "prod", projectIds: ["serendipity", "pookies-ai-zone"] },
    ],
  },
  {
    key: "cloud-devops",
    label: "cloud-devops",
    deps: [
      { name: "Cloudflare Workers & D1", version: "prod", projectIds: ["tictac-match"] },
      { name: "AWS (S3, Lambda)", version: "intern", projectIds: ["seple-tender-agent"] },
      { name: "Redis H3 / PostGIS / Kafka", version: "prod", projectIds: ["vahnly", "vahnly-driver"] },
      { name: "OAuth 2.0 / GitHub Actions", version: "prod", projectIds: ["social-media-mcp"] },
    ],
  },
  {
    key: "iot",
    label: "iot",
    deps: [
      { name: "ThingsBoard PE Telemetry", version: "prod", projectIds: ["swatch360-telemetry"] },
      { name: "ESP32 & QR Field Setup", version: "prod", note: "FAS-Control (SEPLE)", projectIds: ["dexter-tech-support-ai"] },
      { name: "APM 2.8 / GPS Hardware", version: "build", projectIds: ["hawkeye-drone"] },
    ],
  },
];

const LEARNING_NEXT = [
  { name: "Kubernetes", note: "container orchestration & autoscaling" },
  { name: "OpenTelemetry", note: "tracing agent tool calls in prod" },
  { name: "Eval harnesses", note: "automated regression tests for RAG" },
] as const;

export default function SkillsTab() {
  const [groupFilter, setGroupFilter] = useState<GroupKey>("all");
  const [selectedSkill, setSelectedSkill] = useState<SkillDep | null>(null);

  const visibleGroups =
    groupFilter === "all" ? GROUPS : GROUPS.filter((g) => g.key === groupFilter);
  const highlightedIds = new Set(selectedSkill?.projectIds ?? []);

  return (
    <div className="profile-scroll ide-scrollbar">
      <article className="profile" data-ide-editor-content="true">
        <h1>Skills</h1>
        <p className="!mt-0 mb-5 font-mono text-[12px] leading-5 text-[var(--fg-dim)]">
          <span className="text-[var(--syntax-punctuation)]">{"// "}</span>
          package.json — click any dependency to highlight projects that prove it
        </p>

        {/* Pinned Core Stack */}
        <Reveal>
          <div className="mb-5 rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg-soft)] p-4">
            <div className="mb-2.5 font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--accent)]">
              &quot;core_stack&quot;
            </div>
            <div className="flex flex-wrap gap-2">
              {CORE_STACK.map((item) => (
                <span
                  key={item}
                  className="rounded-[var(--r-control)] border border-[var(--accent-deep)] bg-[var(--bg-card)] px-3.5 py-2 font-mono text-[14px] font-medium text-[var(--text-primary)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Group Filter Chips */}
        <div role="group" aria-label="Filter skill groups" className="mb-4 flex flex-wrap gap-2">
          {(["all", "ai-agents", "full-stack", "cloud-devops", "iot"] as GroupKey[]).map((key) => {
            const active = groupFilter === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setGroupFilter(key);
                  setSelectedSkill(null);
                }}
                className={`rounded-full border px-3 py-1 font-mono text-[12px] ${
                  active
                    ? "border-[var(--accent-deep)] bg-[var(--accent-deep)] font-semibold"
                    : "border-[var(--border)] bg-[var(--bg-soft)] text-[var(--fg-dim)] hover:border-[var(--selection)] hover:text-[var(--fg)]"
                }`}
                style={active ? { color: "var(--fg-on-accent)" } : undefined}
              >
                {key}
              </button>
            );
          })}
        </div>

        {/* Evidence Panel when a skill is selected */}
        {selectedSkill && (
          <div
            aria-live="polite"
            className="mb-4 rounded-[var(--r-card)] border border-[var(--accent-deep)] bg-[var(--accent-subtle)] px-4 py-3 font-mono text-[12px]"
          >
            <span className="text-[var(--accent)]">{selectedSkill.name}</span>
            {selectedSkill.note ? (
              <span className="text-[var(--fg-dim)]"> ({selectedSkill.note})</span>
            ) : null}
            <span className="text-[var(--fg)]"> → proved in: </span>
            {selectedSkill.projectIds.map((id, index) => {
              const p = PROJECTS.find((item) => item.id === id);
              if (!p) return null;
              return (
                <span key={id}>
                  {index > 0 ? ", " : ""}
                  <a
                    href={p.githubUrl ?? p.liveUrl ?? "/projects"}
                    target={p.githubUrl || p.liveUrl ? "_blank" : undefined}
                    rel={p.githubUrl || p.liveUrl ? "noopener noreferrer" : undefined}
                    className="!text-[var(--text-primary)] underline underline-offset-2"
                  >
                    {p.title}
                  </a>
                </span>
              );
            })}
          </div>
        )}

        {/* Dependency Tree */}
        <div className="rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-4 font-mono text-[13px] leading-6">
          <div className="text-[var(--fg-dim)]">{"{"}</div>
          <div className="flex flex-col gap-5 py-2 pl-3 sm:pl-4">
            {visibleGroups.map((group, groupIdx) => (
              <Reveal key={group.key} delayMs={groupIdx * 40}>
                <div className="border-t border-[var(--border-soft)] pt-4 first:border-t-0 first:pt-0">
                  <div className="mb-2 text-[var(--accent)]">
                    &quot;{group.label}&quot;<span className="text-[var(--fg-dim)]">: {"{"}</span>
                  </div>
                  <div className="flex flex-col gap-1.5 pl-2 sm:pl-3">
                    {group.deps.map((dep) => {
                      const isSelected = selectedSkill?.name === dep.name;
                      const relatedProjects = dep.projectIds
                        .map((id) => PROJECTS.find((p) => p.id === id))
                        .filter((p): p is NonNullable<typeof p> => !!p);
                      return (
                        <button
                          key={dep.name}
                          type="button"
                          onClick={() => setSelectedSkill(isSelected ? null : dep)}
                          onMouseEnter={() => setSelectedSkill(dep)}
                          aria-pressed={isSelected}
                          className={`inset-focus flex w-full flex-col gap-1 rounded-[var(--r-control)] border px-3 py-2 text-left sm:flex-row sm:items-center sm:justify-between ${
                            isSelected
                              ? "border-[var(--accent-deep)] bg-[var(--bg-card)]"
                              : "border-transparent bg-[var(--bg)] hover:border-[var(--border)] hover:bg-[var(--bg-card)]"
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="text-[var(--text-primary)]">&quot;{dep.name}&quot;</span>
                            <span className="text-[var(--fg-dim)]">: &quot;{dep.version}&quot;</span>
                            {dep.note ? (
                              <span className="ml-2 text-[12px] text-[var(--fg-dim)]">{"// "}{dep.note}</span>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap gap-1 sm:justify-end">
                            {relatedProjects.map((p) => (
                              <span
                                key={p.id}
                                className={`rounded-[var(--r-chrome)] border px-1.5 py-0.5 text-[11px] leading-4 ${
                                  highlightedIds.has(p.id)
                                    ? "border-[var(--accent)] text-[var(--accent)]"
                                    : "border-[var(--border)] bg-[var(--bg-soft)] text-[var(--fg-dim)]"
                                }`}
                              >
                                {p.title}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1 text-[var(--fg-dim)]">
                    {"}"}{groupIdx < visibleGroups.length - 1 ? "," : ""}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="text-[var(--fg-dim)]">{"}"}</div>
        </div>

        {/* Learning Next (clearly separated from production skills) */}
        <Reveal delayMs={100}>
          <section className="!mt-8 rounded-[var(--r-card)] border border-dashed border-[var(--border)] bg-[var(--bg)] p-4">
            <h2 className="!m-0 mb-3 font-mono !text-[13px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
              {"// learning_next (not claiming production yet)"}
            </h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {LEARNING_NEXT.map((item) => (
                <div
                  key={item.name}
                  className="rounded-[var(--r-control)] border border-[var(--border-soft)] bg-[var(--bg-soft)] px-3 py-2"
                >
                  <div className="font-mono text-[13px] text-[var(--text-primary)]">{item.name}</div>
                  <div className="font-sans text-[12px] text-[var(--fg-dim)]">{item.note}</div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/projects" className="profile-button primary">
            <span>View Projects</span>
            <ArrowUpRight size={15} className="cta-arrow" />
          </Link>
          <Link href="/contact" className="profile-button">
            <Mail size={16} />
            <span>Contact</span>
          </Link>
        </div>
      </article>
    </div>
  );
}

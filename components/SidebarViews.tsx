"use client";

import { getFileIcon } from "@/components/FileIcons";
import { contactDetails, experienceTimeline, skillMatrix } from "@/data/content";
import { portfolioFiles } from "@/data/files";
import { PROJECTS } from "@/src/data/projects";
import { useIDEStore } from "@/store/useIDEStore";
import { useMemo, useState } from "react";
import { FaEnvelope, FaGithub, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import { GitBranch } from "lucide-react";
import {
  VscArrowRight,
  VscGitCommit,
  VscPackage,
  VscSearch,
} from "react-icons/vsc";

const SOCIAL_LINKS = [
  { icon: FaGithub, label: "GitHub", href: "https://github.com/Itinerant18" },
  { icon: FaLinkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/itinerant018" },
  { icon: FaEnvelope, label: "Email", href: `mailto:${contactDetails.email}` },
  { icon: FaInstagram, label: "Instagram", href: "https://instagram.com/itinerant018" },
  { icon: FaYoutube, label: "YouTube", href: "https://youtube.com/@itinerant018" },
  { icon: SiLeetcode, label: "LeetCode", href: "https://leetcode.com/itinerant018" },
] as const;

const GIT_LOG_ITEMS = [
  {
    hash: "a94f2c1",
    branch: "main",
    title: experienceTimeline[0].company,
    role: experienceTimeline[0].role,
    period: experienceTimeline[0].period,
  },
  {
    hash: "f1b8d30",
    branch: "feature/freelance",
    title: "Urban Assist & MediFlow",
    role: "Full-Stack & AI Builder",
    period: "2025–2026",
  },
  {
    hash: "7d2e81b",
    branch: "intern/fullstack",
    title: experienceTimeline[1].company,
    role: experienceTimeline[1].role,
    period: experienceTimeline[1].period,
  },
  {
    hash: "4b19c03",
    branch: "intern/ai-ml",
    title: experienceTimeline[2].company,
    role: experienceTimeline[2].role,
    period: experienceTimeline[2].period,
  },
  {
    hash: "2f8a6e4",
    branch: "intern/cloud",
    title: experienceTimeline[3].company,
    role: experienceTimeline[3].role,
    period: experienceTimeline[3].period,
  },
] as const;

const EXTENSIONS_GROUPS = [
  {
    name: "Core AI & Agents",
    items: [
      { id: "mcp", title: "MCP Servers", version: "prod", note: "Parry · SocialKit MCP" },
      { id: "rag", title: "RAG (pgvector)", version: "prod", note: "Dexter live · Pinecone" },
      { id: "llm", title: "LLM Workflows", version: "prod", note: "SEPLE Tender Agent" },
    ],
  },
  {
    name: "Frontend & Full-Stack",
    items: [
      { id: "ts", title: "TypeScript & React", version: "core", note: "Next.js 15 / 14" },
      { id: "supa", title: "Supabase & Stripe", version: "prod", note: "Urban Assist + Pro" },
      { id: "go", title: "Go backend", version: "assisted", note: "AI-agent-assisted · Vahnly" },
    ],
  },
  {
    name: "Cloud & IoT",
    items: [
      { id: "cf", title: "Cloudflare Workers", version: "prod", note: "Durable Objects · D1" },
      { id: "tb", title: "ThingsBoard & ESP32", version: "prod", note: "Swatch360 · FAS-Control" },
      { id: "aws", title: "AWS (S3, Lambda)", version: "intern", note: "Cloud pipelines" },
    ],
  },
] as const;

export function SearchSidebarView() {
  const openFile = useIDEStore((s) => s.openFile);
  const closeMobilePanels = useIDEStore((s) => s.closeMobilePanels);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const fileMatches = useMemo(
    () =>
      portfolioFiles.filter((f) =>
        q ? `${f.name} ${f.path}`.toLowerCase().includes(q) : true,
      ),
    [q],
  );

  const projectMatches = useMemo(
    () =>
      PROJECTS.filter((p) =>
        q
          ? `${p.title} ${p.tagline} ${p.category} ${p.stack.join(" ")}`.toLowerCase().includes(q)
          : !!p.featured,
      ).slice(0, 6),
    [q],
  );

  const skillMatches = useMemo(() => {
    const allSkills = [
      ...skillMatrix.languages,
      ...skillMatrix.frontend,
      ...skillMatrix.backend,
      ...skillMatrix.aiAndData,
      ...skillMatrix.tooling,
    ];
    return q ? allSkills.filter((s) => s.toLowerCase().includes(q)).slice(0, 8) : [];
  }, [q]);

  const jumpToFile = (path: string) => {
    openFile(path);
    if (window.innerWidth < 1024) closeMobilePanels();
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--bg-soft)] p-2.5 text-[var(--fg)]">
      <div className="relative mb-3 shrink-0">
        <VscSearch
          size={14}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--fg-dim)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files, projects, skills..."
          aria-label="Search workspace"
          className="h-8 w-full rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] pl-8 pr-2.5 font-mono text-[12px] text-[var(--fg)] outline-none placeholder:text-[var(--fg-dim)] focus:border-[var(--accent)]"
        />
      </div>

      <div className="ide-scrollbar flex flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
        <div>
          <div className="mb-1 px-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
            Projects ({projectMatches.length})
          </div>
          {projectMatches.length ? (
            <div className="flex flex-col gap-0.5">
              {projectMatches.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => jumpToFile("src/projects.ts")}
                  className="inset-focus flex flex-col rounded-[var(--r-chrome)] px-2 py-1.5 text-left hover:bg-[var(--bg-card)]"
                >
                  <span className="truncate font-mono text-[12px] font-medium text-[var(--text-primary)]">
                    {project.title}
                  </span>
                  <span className="truncate font-sans text-[12px] text-[var(--fg-dim)]">
                    {project.category} · {project.stack.slice(0, 2).join(", ")}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-2 py-1 font-mono text-[12px] text-[var(--fg-dim)]">No projects matched</div>
          )}
        </div>

        {skillMatches.length > 0 && (
          <div>
            <div className="mb-1 px-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
              Skills ({skillMatches.length})
            </div>
            <div className="flex flex-wrap gap-1 px-1">
              {skillMatches.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => jumpToFile("src/skills.json")}
                  className="inset-focus rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)] hover:bg-[var(--bg-card)]"
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="mb-1 px-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
            Files ({fileMatches.length})
          </div>
          {fileMatches.length ? (
            <div className="flex flex-col gap-0.5">
              {fileMatches.map((file) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => jumpToFile(file.path)}
                  className="inset-focus flex h-7 items-center gap-2 rounded-[var(--r-chrome)] px-2 text-left hover:bg-[var(--bg-card)]"
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                    {getFileIcon(file.name)}
                  </span>
                  <span className="truncate font-mono text-[12px] text-[var(--fg)]">
                    {file.name}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-2 py-1 font-mono text-[12px] text-[var(--fg-dim)]">No files matched</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SourceControlSidebarView() {
  const openFile = useIDEStore((s) => s.openFile);
  const closeMobilePanels = useIDEStore((s) => s.closeMobilePanels);

  const openExperience = () => {
    openFile("src/experience.ts");
    if (window.innerWidth < 1024) closeMobilePanels();
  };

  return (
    <div className="ide-scrollbar flex h-full min-h-0 flex-col gap-4 overflow-y-auto bg-[var(--bg-soft)] p-2.5 text-[var(--fg)]">
      <div>
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
            Commit History
          </span>
          <span className="font-mono text-[11px] text-[var(--green)]">main</span>
        </div>
        <div className="flex flex-col gap-1">
          {GIT_LOG_ITEMS.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={openExperience}
              className="inset-focus flex flex-col gap-0.5 rounded-[var(--r-chrome)] border border-transparent px-2 py-1.5 text-left hover:border-[var(--border-soft)] hover:bg-[var(--bg-card)]"
            >
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <VscGitCommit size={13} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span className="text-[var(--accent)]">{item.hash}</span>
                <span className="ml-auto inline-flex items-center gap-0.5 text-[var(--fg-dim)]">
                  <GitBranch size={11} aria-hidden="true" />
                  <span className="max-w-[92px] truncate">{item.branch}</span>
                </span>
              </div>
              <div className="truncate font-mono text-[12px] font-medium text-[var(--text-primary)]">
                {item.title}
              </div>
              <div className="truncate font-sans text-[12px] text-[var(--fg-dim)]">
                {item.role} · {item.period}
              </div>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={openExperience}
          className="inset-focus mt-2 flex h-8 w-full items-center justify-between rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <span>Open experience.ts</span>
          <VscArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      <div className="border-t border-[var(--border-soft)] pt-3">
        <div className="mb-2 px-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
          Remotes / Connect
        </div>
        <div className="flex flex-col gap-0.5">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="inset-focus flex h-7 items-center gap-2 rounded-[var(--r-chrome)] px-2 font-mono text-[12px] text-[var(--fg)] hover:bg-[var(--bg-card)] hover:text-[var(--accent)]"
            >
              <link.icon size={14} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />
              <span>{link.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ExtensionsSidebarView() {
  const openFile = useIDEStore((s) => s.openFile);
  const closeMobilePanels = useIDEStore((s) => s.closeMobilePanels);

  const openSkills = () => {
    openFile("src/skills.json");
    if (window.innerWidth < 1024) closeMobilePanels();
  };

  return (
    <div className="ide-scrollbar flex h-full min-h-0 flex-col gap-4 overflow-y-auto bg-[var(--bg-soft)] p-2.5 text-[var(--fg)]">
      {EXTENSIONS_GROUPS.map((group) => (
        <div key={group.name}>
          <div className="mb-1.5 px-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--fg-dim)]">
            {group.name}
          </div>
          <div className="flex flex-col gap-1">
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={openSkills}
                className="inset-focus flex items-start gap-2 rounded-[var(--r-chrome)] border border-transparent px-2 py-1.5 text-left hover:border-[var(--border-soft)] hover:bg-[var(--bg-card)]"
              >
                <VscPackage size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate font-mono text-[12px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </span>
                    <span
                      className={`shrink-0 font-mono text-[11px] ${
                        item.version === "assisted" ? "text-[var(--accent)]" : "text-[var(--green)]"
                      }`}
                    >
                      {item.version}
                    </span>
                  </div>
                  <div className="truncate font-sans text-[12px] text-[var(--fg-dim)]">
                    {item.note}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={openSkills}
        className="inset-focus flex h-8 w-full shrink-0 items-center justify-between rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-[12px] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <span>Open skills.json</span>
        <VscArrowRight size={13} aria-hidden="true" />
      </button>
    </div>
  );
}

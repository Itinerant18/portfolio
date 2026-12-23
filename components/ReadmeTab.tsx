"use client";

import { useState } from "react";
import { ArrowUpRight, ExternalLink, Mail, MapPin } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { Reveal } from "@/components/Reveal";

function SafeImg({
  src,
  alt,
  className = "",
  width,
  height,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      onError={() => setHidden(true)}
      className={className}
    />
  );
}

const ABOUT_YAML = `name: Aniket Karmakar
role: Junior Executive Engineer — R&D
company: Security Engineers Pvt. Ltd. (SEPLe)
base: Kolkata, India

focus_areas:
  ▸ High-throughput distributed backends (Go, Kafka, Redis H3)
  ▸ Autonomous multi-agent AI & custom MCP servers
  ▸ Enterprise RAG pipelines (RAPTOR, HyDE, pgvector)
  ▸ Industrial IoT gateways, telemetry & device provisioning
  ▸ Cross-platform full-stack systems (Next.js, Flutter, Cloudflare)

currently_exploring:
  ▸ Multi-Agent orchestration & tool-use workflows
  ▸ Triton ML model serving & graph-based routing
  ▸ Edge computing with Cloudflare Durable Objects`;

const README_PROJECTS = [
  {
    title: "Vahnly",
    href: "https://github.com/Itinerant18/Vahnly",
    subtitle: "Real-Time Driver-Dispatch Platform",
    description:
      "High-throughput Go backend ingesting driver GPS streams over gRPC, indexing availability in Redis H3 spatial cells, with Hungarian/Greedy matching & Triton ML ETA correction.",
    tags: ["Go", "Kafka", "Redis H3", "Triton ML", "PostGIS"],
  },
  {
    title: "SEPLE Tender Agent",
    href: "https://github.com/Itinerant18/Seple-Tender-Agent",
    subtitle: "Autonomous Procurement Intelligence",
    description:
      "Decision-support system with a custom Model Context Protocol (MCP) server bridge, Playwright scrapers, and LLM reasoning matching complex tender specifications.",
    tags: ["Python", "MCP Server", "FastAPI", "Playwright", "GPT-4o"],
  },
  {
    title: "Dexter Tech Support AI",
    href: "https://github.com/Itinerant18/Swacth360_bot",
    subtitle: "Multilingual Enterprise RAG Assistant",
    description:
      "Industrial IoT assistant with a 21-node RAG pipeline, RAPTOR hierarchical cluster summarization, HyDE embeddings, and two-tier Redis + pgvector caching.",
    tags: ["Next.js 16", "React 19", "pgvector", "Pinecone", "Redis Cache"],
  },
  {
    title: "Urban Assist",
    href: "https://github.com/Itinerant18/Urban-assist",
    subtitle: "UK Home Services Marketplace Monorepo",
    description:
      "pnpm monorepo powering 3 Next.js 14 web apps (customer, provider, admin) with typed shared packages, Supabase RLS, and Stripe payments.",
    tags: ["Next.js 14", "Supabase", "Stripe", "pnpm Workspaces"],
  },
  {
    title: "TicTac Match",
    href: "https://github.com/Itinerant18/Tic-tac-toe",
    subtitle: "Real-Time Edge Matchmaking & Chat",
    description:
      "Mobile-first social gaming platform built on Cloudflare Workers, Durable Objects (MatchmakerDO, RoomDO), and Cloudflare D1 serverless SQL.",
    tags: ["Cloudflare Workers", "Durable Objects", "D1 SQL", "React 19"],
  },
  {
    title: "Serendipity",
    href: "https://github.com/Itinerant18/Serendipity",
    subtitle: "Multi-Platform E-Commerce Ecosystem",
    description:
      "Full-stack marketplace across Web & Expo Mobile with dual-database Supabase architecture, Redis caching, and real-time Socket.IO event FSM.",
    tags: ["React 18", "Expo 54", "Node.js", "Socket.IO", "Razorpay & Stripe"],
  },
  {
    title: "SWatch360",
    href: "https://github.com/Itinerant18/SWatch360",
    subtitle: "ThingsBoard Industrial IoT Mobile Client",
    description:
      "Flutter app with Clean Architecture & BLoC, on-device ESP32 BLE / SoftAP provisioning, and bidirectional JS-bridge ThingsBoard dashboard WebView.",
    tags: ["Flutter", "ThingsBoard", "ESP32 BLE", "Firebase FCM"],
  },
  {
    title: "Bank Outage Scorer",
    href: "https://github.com/Itinerant18/Data_scrapping_thgingsboard_ml-intern",
    subtitle: "Predictive Infrastructure Analytics",
    description:
      "24-hour predictive power outage warning & diagnostic ticket generation for 135 bank gateways over ThingsBoard with calibrated LightGBM model.",
    tags: ["Python", "LightGBM", "ThingsBoard", "AWS EC2"],
  },
  {
    title: "Pookies AI Zone",
    href: "https://github.com/Itinerant18/pookies-ai-zone",
    subtitle: "Curated AI Tools Directory & Comparison",
    description:
      "Clay/neumorphic Expo mobile app with Convex DB and automated daily scraping pipeline refreshing 320+ AI tools.",
    tags: ["React Native", "Expo 54", "Convex DB", "FastAPI"],
  },
  {
    title: "FinanceAI Advisor",
    href: "https://github.com/Itinerant18/Financial-Advisor",
    subtitle: "Full-Stack AI Financial Advisor",
    description:
      "Full-stack personal finance advisory platform with interactive KPI monitoring and customized GPT-3.5 prompt-engineered controller.",
    tags: ["React 18", "TypeScript", "Express", "OpenAI"],
  },
] as const;

const TOOL_CATEGORIES = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "Go", "Python", "Dart", "PostgreSQL", "C++", "HTML", "CSS"] },
  { label: "Frontend, Mobile & Edge", items: ["React", "Next.js", "Tailwind CSS", "Flutter", "Vite", "Cloudflare", "Redux"] },
  { label: "Backend & Distributed Systems", items: ["Node.js", "Express", "FastAPI", "Kafka", "Redis", "GraphQL", "Nginx"] },
  { label: "Databases & Vector Stores", items: ["PostgreSQL", "Supabase", "SQLite", "MongoDB", "Pinecone", "pgvector", "TimescaleDB", "Cloudflare D1"] },
  { label: "AI · Multi-Agent · RAG", items: ["OpenAI GPT-4o", "LangChain", "MCP Server", "RAPTOR Hierarchical RAG", "NVIDIA Triton", "LightGBM"] },
  { label: "Industrial IoT & Hardware", items: ["Raspberry Pi", "Arduino", "ThingsBoard IoT", "MQTT Protocol", "ESP32 BLE & SoftAP"] },
  { label: "DevOps & Cloud", items: ["Docker", "GitHub Actions", "AWS", "GCP", "Firebase", "Netlify", "Vercel", "Git"] },
] as const;

const BATTLE_TESTED = [
  "MVC Architecture",
  "REST API Design",
  "JWT / OAuth2",
  "Spring Security",
  "RAG Pipelines",
  "Semantic Search",
  "LLM Orchestration",
  "Docker Compose",
  "ThingsBoard IoT",
  "MQTT Telemetry",
  "SSR Next.js",
  "Component Architecture",
  "pgvector / Vector DB",
  "Redis Caching",
  "Go gRPC",
  "Kafka Event Bus",
  "Cloudflare Durable Objects",
  "Flutter BLoC",
] as const;

const CURRENTLY_LEARNING = [
  ["System Design HLD/LLD", "75%"],
  ["CAP Theorem", "55%"],
  ["Kafka / Event Driven", "40%"],
  ["CQRS Pattern", "30%"],
  ["Event Sourcing", "20%"],
  ["HyDE Retrieval", "55%"],
  ["Multi-Agent AI", "35%"],
  ["LLM Fine-Tuning", "25%"],
  ["Kubernetes", "28%"],
  ["Observability", "35%"],
  ["Flutter Clean Arch", "48%"],
  ["Triton Serving", "40%"],
] as const;

const BUILDING_ROWS = [
  ["AI & Agents", "SEPLE Tender Agent (MCP Tools + Scrapers) · Sarvam-M", "Active"],
  ["Dispatch Core", "Vahnly (Go gRPC · Kafka · Redis H3 · Triton ETA)", "Active"],
  ["Enterprise RAG", "Dexter Support AI (RAPTOR · 2-Tier Redis/pgvector)", "Done"],
  ["Edge & Serverless", "TicTac Match (Cloudflare DO + Workers + D1)", "Done"],
  ["Mobile Clients", "SWatch360 (Flutter BLE) · Urban Assist (Next.js 14)", "Active"],
  ["Industrial IoT", "ThingsBoard Telemetry Ingestion · MQTT · ESP32", "Done"],
] as const;

const CHARACTER_SHEET = [
  ["Name", "Aniket Karmakar"],
  ["Class", "Systems Architect & Full-Stack Engineer"],
  ["Guild", "Security Engineers Pvt. Ltd. (SEPLe) — R&D"],
  ["Server", "Kolkata, India"],
  ["Primary Weapons", "TypeScript · Go · Python · SQL · Flutter"],
  ["Magic Specialization", "Multi-Agent AI · MCP Tooling · RAPTOR RAG Pipelines"],
  ["Active Quest", "Autonomous Tender Discovery & Real-Time Telemetry Dispatch"],
  ["Next Boss Fight", "Distributed Consensus · High-Scale K8s Event Sinks"],
] as const;

export default function ReadmeTab() {
  return (
    <div className="profile-scroll ide-scrollbar">
      <article className="mx-auto w-full max-w-[920px] px-4 py-8 pb-24 text-[var(--fg)] sm:px-8" data-ide-editor-content="true">
        {/* Hero */}
        <header className="mb-8 text-center">
          <h1 className="mb-4 flex items-center justify-center gap-3 font-sans text-[32px] leading-tight font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[38px]">
            <span>Hey, I&apos;m Aniket Karmakar</span>
            <SafeImg
              src="https://raw.githubusercontent.com/SP-XD/SP-XD/refs/heads/main/images/Developer.gif"
              alt="Developer animation"
              width={32}
              height={32}
              className="h-8 w-8 rounded-[var(--r-chrome)]"
            />
          </h1>

          <div className="mb-4 overflow-hidden rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg-soft)]">
            <SafeImg
              src="https://i.pinimg.com/originals/42/b4/22/42b4229a9ec3145edaa895b2415dd720.gif"
              alt="Banner"
              className="max-h-[260px] w-full object-cover"
            />
          </div>

          <div className="mb-4 flex justify-center overflow-hidden">
            <SafeImg
              src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=20&pause=1000&color=fabd2f&center=true&vCenter=true&width=800&height=45&lines=Junior+Executive+Engineer+%E2%80%94+R%26D+%40+SEPLe;Distributed+Systems+%7C+Go+%2B+Kafka+%2B+Redis+Cluster;Autonomous+AI+Agents+%7C+Model+Context+Protocol+(MCP);Enterprise+Multilingual+RAG+Pipelines+%2B+RAPTOR;Industrial+IoT+Architect+%7C+ThingsBoard+%2B+ESP32;Edge+Serverless+%7C+Cloudflare+Durable+Objects"
              alt="Role highlights"
              className="max-w-full"
            />
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <a href="https://www.linkedin.com/in/itinerant018" target="_blank" rel="noopener noreferrer" className="profile-button">
              <FaLinkedin size={15} aria-hidden="true" /> LinkedIn
            </a>
            <a href="https://github.com/Itinerant18" target="_blank" rel="noopener noreferrer" className="profile-button">
              <FaGithub size={15} aria-hidden="true" /> GitHub
            </a>
            <a href="mailto:itinerant018@gmail.com" className="profile-button">
              <Mail size={15} aria-hidden="true" /> Gmail
            </a>
            <a href="https://maps.google.com/?q=Kolkata" target="_blank" rel="noopener noreferrer" className="profile-button">
              <MapPin size={15} aria-hidden="true" /> Kolkata, India
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[12px]">
            <SafeImg src="https://komarev.com/ghpvc/?username=Itinerant18&color=d79921&style=flat-square&label=Profile+Views" alt="Profile Views" className="h-5" />
            <SafeImg src="https://img.shields.io/github/followers/Itinerant18?style=flat-square&color=504945&label=Followers&logo=github" alt="Followers" className="h-5" />
            <span className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-0.5 text-[var(--fg)]">
              Active Since Nov 2021
            </span>
            <a
              href="https://github.com/Itinerant18?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[var(--r-chrome)] border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-0.5 text-[var(--accent)] hover:border-[var(--accent)]"
            >
              Public Repos: 46
            </a>
          </div>
        </header>

        {/* About Me YAML */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">About Me</h2>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
              <pre className="overflow-x-auto rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg-soft)] p-4 font-mono text-[12.5px] leading-6 text-[var(--fg)]">
                <code>{ABOUT_YAML}</code>
              </pre>
              <div className="flex items-center justify-center rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-4">
                <SafeImg
                  src="https://raw.githubusercontent.com/Itinerant18/Itinerant18/main/assets/profile.png"
                  alt="Aniket Karmakar"
                  className="max-h-[280px] w-auto rounded-[var(--r-control)] object-cover"
                />
              </div>
            </div>
          </section>
        </Reveal>

        {/* Featured Engineering Projects */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
              Featured Engineering Projects
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {README_PROJECTS.map((project) => (
                <div
                  key={project.title}
                  className="flex flex-col rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-4 hover:border-[var(--selection)]"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <h3 className="font-sans text-[16px] font-semibold text-[var(--text-primary)]">
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[var(--accent)]"
                      >
                        <span>{project.title}</span>
                        <ArrowUpRight size={14} className="text-[var(--accent)]" aria-hidden="true" />
                      </a>
                    </h3>
                  </div>
                  <div className="mb-2 font-mono text-[12px] text-[var(--accent)]">{project.subtitle}</div>
                  <p className="mb-3 flex-1 font-sans text-[14px] leading-6 text-[var(--fg)]">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* GitHub Stats */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
              GitHub Stats &amp; Trophies
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              <SafeImg
                src="https://www.gitskins.com/api/section/stats?username=itinerant18&theme=github-dark&mode=dark"
                alt="itinerant18 GitHub Stats"
                className="w-full rounded-[var(--r-card)] border border-[var(--border-soft)]"
              />
              <SafeImg
                src="https://streak-stats.demolab.com/?user=itinerant18&theme=gruvbox&hide_border=true&cache_seconds=86400"
                alt="itinerant18 GitHub Streak"
                className="w-full rounded-[var(--r-card)] border border-[var(--border-soft)]"
              />
            </div>
            <div className="mt-3 flex flex-col items-center gap-3">
              <SafeImg
                src="https://www.gitskins.com/api/section/stack?username=itinerant18&theme=github-dark&mode=dark"
                alt="Top Languages"
                className="max-w-full rounded-[var(--r-card)] border border-[var(--border-soft)]"
              />
              <SafeImg
                src="https://www.gitskins.com/api/section/heatmap?username=itinerant18&theme=github-dark&mode=dark"
                alt="itinerant18 Activity Graph"
                className="max-h-[280px] max-w-full rounded-[var(--r-card)] border border-[var(--border-soft)]"
              />
            </div>
          </section>
        </Reveal>

        {/* Languages & Tools */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
              Languages &amp; Tools
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {TOOL_CATEGORIES.map((group) => (
                <div
                  key={group.label}
                  className="rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-4"
                >
                  <h3 className="mb-2.5 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                    {group.label}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[12px] text-[var(--fg)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Architecture Mastery */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
              Architecture Mastery
            </h2>
            <h3 className="mb-2.5 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--green)]">
              Battle-Tested
            </h3>
            <div className="mb-6 flex flex-wrap gap-1.5">
              {BATTLE_TESTED.map((item) => (
                <span
                  key={item}
                  className="rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1 font-mono text-[12px] text-[var(--fg)]"
                >
                  {item}
                </span>
              ))}
            </div>
            <h3 className="mb-2.5 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
              Currently Learning
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {CURRENTLY_LEARNING.map(([label, pct]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-[var(--r-control)] border border-[var(--border-soft)] bg-[var(--bg-soft)] px-3 py-2 font-mono text-[12px]"
                >
                  <span className="truncate text-[var(--fg)]">{label}</span>
                  <span className="w-10 shrink-0 text-right text-[var(--accent)] tabular-nums">{pct}</span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Currently Building */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-sans text-[22px] font-semibold text-[var(--text-primary)]">
                Currently Building
              </h2>
              <span className="rounded-full border border-[var(--accent-deep)] bg-[var(--bg-card)] px-3 py-0.5 font-mono text-[12px] text-[var(--accent)]">
                Overall Sprint Progress: 82%
              </span>
            </div>
            <div className="overflow-x-auto rounded-[var(--r-card)] border border-[var(--border-soft)]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="bg-[var(--bg-card)] font-mono text-[12px] uppercase tracking-[0.05em] text-[var(--fg-dim)]">
                  <tr>
                    <th className="px-4 py-2.5">Domain</th>
                    <th className="px-4 py-2.5">Systems / Modules</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-soft)] bg-[var(--bg-soft)]">
                  {BUILDING_ROWS.map(([domain, modules, status]) => (
                    <tr key={domain}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[var(--text-primary)]">{domain}</td>
                      <td className="px-4 py-2.5 font-sans text-[var(--fg)]">{modules}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] ${status === "Done"
                            ? "border-[var(--green)] text-[var(--green)]"
                            : "border-[var(--accent-deep)] text-[var(--accent)]"
                            }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>

        {/* 3D Contribution Skyline & Snake */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
              3D Contribution Skyline &amp; Snake
            </h2>
            <div className="flex flex-col gap-4">
              <SafeImg
                src="https://raw.githubusercontent.com/Itinerant18/Itinerant18/main/profile-3d-contrib/profile-night-rainbow.svg"
                alt="3D Profile Contribution Skyline"
                className="w-full rounded-[var(--r-card)] border border-[var(--border-soft)]"
              />
              <SafeImg
                src="https://raw.githubusercontent.com/Itinerant18/Itinerant18/output/github-contribution-grid-snake-dark.svg"
                alt="GitHub contribution snake"
                className="w-full rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-2"
              />
            </div>
          </section>
        </Reveal>

        {/* Dev Character Sheet */}
        <Reveal>
          <section className="mb-10 border-t border-[var(--border-soft)] pt-8">
            <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
              Dev Character Sheet
            </h2>
            <div className="overflow-hidden rounded-[var(--r-card)] border border-[var(--border-soft)]">
              <table className="w-full border-collapse text-left text-[13px]">
                <tbody className="divide-y divide-[var(--border-soft)] bg-[var(--bg-soft)]">
                  {CHARACTER_SHEET.map(([attr, stat]) => (
                    <tr key={attr}>
                      <td className="w-[180px] whitespace-nowrap bg-[var(--bg-card)] px-4 py-2.5 font-mono text-[12px] text-[var(--accent)]">
                        {attr}
                      </td>
                      <td className="px-4 py-2.5 font-sans text-[var(--fg)]">{stat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>

        {/* Connect */}
        <footer className="border-t border-[var(--border-soft)] pt-8 text-center">
          <h2 className="mb-4 font-sans text-[22px] font-semibold text-[var(--text-primary)]">
            Let&apos;s Connect
          </h2>
          <div className="mb-4 flex flex-wrap justify-center gap-3">
            <a href="https://www.linkedin.com/in/itinerant018" target="_blank" rel="noopener noreferrer" className="profile-button">
              <FaLinkedin size={15} aria-hidden="true" /> LinkedIn Connect <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a href="https://github.com/Itinerant18" target="_blank" rel="noopener noreferrer" className="profile-button">
              <FaGithub size={15} aria-hidden="true" /> GitHub Follow <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a href="mailto:itinerant018@gmail.com" className="profile-button primary">
              <Mail size={15} aria-hidden="true" /> Reach Out
            </a>
          </div>
          <blockquote className="mx-auto mb-6 max-w-xl rounded-[var(--r-card)] border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-3 font-mono text-[13px] text-[var(--accent)]">
            &quot;Architecture is decisions made early — the rest is just code.&quot;
          </blockquote>
          <p className="font-mono text-[12px] text-[var(--fg-dim)]">
            ~ ·{" "}
            <a
              href="https://aniket.site/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[var(--accent)]"
            >
              Aniket
            </a>
          </p>
        </footer>
      </article>
    </div>
  );
}

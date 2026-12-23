import {
  contactDetails,
  educationTimeline,
  experienceTimeline,
  portfolioProfile,
} from "@/data/content";
import { PROJECTS, type ProjectItem } from "@/src/data/projects";

export type AgentChatMode = "ask" | "plan" | "agent";
export type AgentSessionId =
  | "explore-projects"
  | "tailor-pitch"
  | "interview-prep"
  | "contact-aniket";
export type AgentSessionStatus = "ready" | "review" | "completed";

export interface ToolStep {
  id: string;
  label: string;
  detail: string;
  kind: "read" | "filter" | "diff" | "draft";
}

export interface AgentTurn {
  id: string;
  role: "user" | "assistant";
  mode?: AgentChatMode;
  content: string;
  steps?: ToolStep[];
}

export type ReviewArtifactKind = "comparison" | "diff" | "scope" | "contact-draft";

export interface AgentReviewState {
  kind: ReviewArtifactKind;
  title: string;
  summary: string;
  whatChanged: string[];
  projectIds: string[];
  diffRole: "genai" | "fullstack";
  draft: {
    to: string;
    subject: string;
    body: string;
  };
}

export interface AgentSession {
  id: AgentSessionId;
  title: string;
  subtitle: string;
  mode: AgentChatMode;
  status: AgentSessionStatus;
  targetFile: string;
  targetRoute: string;
  messages: AgentTurn[];
  review: AgentReviewState;
  suggestions: string[];
}

export interface DiffLine {
  kind: "context" | "remove" | "add";
  text: string;
}

export const RESUME_DIFFS: Record<"genai" | "fullstack", { label: string; lines: DiffLine[] }> = {
  genai: {
    label: "Tailored for GenAI / Agentic AI roles",
    lines: [
      { kind: "context", text: "Aniket Karmakar — Kolkata, India (Open to relocate)" },
      { kind: "remove", text: "Software engineer building web apps and APIs across projects." },
      {
        kind: "add",
        text: "Junior Executive Engineer, R&D at SEPLE building autonomous AI workflows, MCP servers, and multilingual RAG systems.",
      },
      { kind: "remove", text: "Worked on chatbots and automation scripts." },
      {
        kind: "add",
        text: "Shipped Dexter live (pgvector + Pinecone RAG), SEPLE Tender Agent (NIT/BOQ classification), and Parry (AST-checked shell safety + OS sandbox).",
      },
      {
        kind: "context",
        text: "Education: BTech ECE, NSHM Knowledge Campus (2021–2024, CGPA 8.2/10).",
      },
      {
        kind: "add",
        text: "Field scale: FAS-Control + SAI rollout workflows across 100+ bank branches.",
      },
    ],
  },
  fullstack: {
    label: "Tailored for Full-Stack Engineer roles",
    lines: [
      { kind: "context", text: "Aniket Karmakar — Kolkata, India (Open to relocate)" },
      { kind: "remove", text: "Full-stack developer familiar with JavaScript and databases." },
      {
        kind: "add",
        text: "Ships production TypeScript, React, Next.js, Supabase, and Stripe systems from customer booking flows to provider portals.",
      },
      { kind: "remove", text: "Built several personal web projects." },
      {
        kind: "add",
        text: "Delivered Urban Assist + Pro (Stripe Connect), Crystal People Lite (monthly check-ins + Gemini summaries), and TicTac Match (Cloudflare Durable Objects + D1).",
      },
      {
        kind: "context",
        text: "Core stack: TypeScript, React, Next.js, Python, Supabase, MCP. Go backend work (Vahnly) is AI-agent-assisted.",
      },
      {
        kind: "add",
        text: "SEPLE (Dec 2024 – Present): React + Capacitor mobile app (MLKit QR) and ThingsBoard PE Flutter client.",
      },
    ],
  },
};

export const INTERVIEW_SCOPE_NOTES = [
  {
    area: "Production ownership (SEPLE)",
    status: "direct",
    detail:
      "Dexter Tech Support AI (live RAG over industrial manuals), FAS-Control (React + TypeScript Capacitor + MLKit QR), SAI rollout workflows (100+ bank branches), Swatch360 Flutter client, and SEPLE Tender Agent.",
    evidenceIds: ["dexter-tech-support-ai", "seple-tender-agent", "swatch360-telemetry"],
  },
  {
    area: "MCP & agent tooling",
    status: "direct",
    detail:
      "SocialKit MCP links AI clients to five social APIs via OAuth 2.0. Parry parses proposed shell commands into ASTs and gates execution with an OS sandbox.",
    evidenceIds: ["parry", "social-media-mcp"],
  },
  {
    area: "Go backend scope (honest note)",
    status: "assisted",
    detail:
      "Vahnly's Go gRPC / Kafka / Redis H3 backend is AI-agent-assisted. Aniket focuses directly on TypeScript, React, Next.js, Python, Supabase, and MCP.",
    evidenceIds: ["vahnly", "vahnly-driver"],
  },
  {
    area: "Education & timeline",
    status: "direct",
    detail: `${educationTimeline[0].degree}, ${educationTimeline[0].institution} (${educationTimeline[0].period}, CGPA ${educationTimeline[0].grade}).`,
    evidenceIds: [],
  },
] as const;

export const INITIAL_AGENT_SESSIONS: AgentSession[] = [
  {
    id: "explore-projects",
    title: "Explore projects",
    subtitle: "Shortlist & compare featured builds",
    mode: "agent",
    status: "review",
    targetFile: "src/projects.ts",
    targetRoute: "/projects",
    suggestions: [
      "Compare AI & Agent builds",
      "Shortlist full-stack marketplaces",
      "Show projects using Supabase",
    ],
    messages: [
      {
        id: "seed-explore-u",
        role: "user",
        mode: "agent",
        content: "Shortlist the top AI & Agent builds to review first.",
      },
      {
        id: "seed-explore-a",
        role: "assistant",
        mode: "agent",
        steps: [
          {
            id: "s1",
            kind: "read",
            label: "Reading src/projects.ts",
            detail: `Loaded ${PROJECTS.length} portfolio entries (${PROJECTS.filter((p) => p.featured).length} featured).`,
          },
          {
            id: "s2",
            kind: "filter",
            label: 'Filtering category="AI & Agents"',
            detail: "Matched Parry, SocialKit MCP, Dexter Tech Support AI, and SEPLE Tender Agent.",
          },
          {
            id: "s3",
            kind: "diff",
            label: "Updated review pane",
            detail: "Staged a 3-project comparison table ready to inspect or open in Editor.",
          },
        ],
        content:
          "Staged **Parry**, **Dexter Tech Support AI**, and **SEPLE Tender Agent** in the review pane on the right. Toggle rows to compare stacks, or jump straight to `/projects`.",
      },
    ],
    review: {
      kind: "comparison",
      title: "Project shortlist",
      summary: "3 selected from src/projects.ts for recruiter review.",
      whatChanged: [
        "Ranked featured AI & Agent builds ahead of supporting utilities.",
        "Matched each entry to its exact stack and public/live status.",
      ],
      projectIds: ["parry", "dexter-tech-support-ai", "seple-tender-agent"],
      diffRole: "genai",
      draft: {
        to: contactDetails.email,
        subject: "Inquiry after reviewing AI & Agent builds",
        body: "Hi Aniket,\n\nI reviewed Parry, Dexter, and SEPLE Tender Agent and would love to chat about a role on our team.\n",
      },
    },
  },
  {
    id: "tailor-pitch",
    title: "Tailor pitch",
    subtitle: "Resume & role-fit diff preview",
    mode: "plan",
    status: "review",
    targetFile: "src/about.html",
    targetRoute: "/about",
    suggestions: [
      "Tailor for a GenAI Engineer role",
      "Tailor for a Full-Stack Next.js role",
      "Summarize SEPLE impact in 3 lines",
    ],
    messages: [
      {
        id: "seed-pitch-u",
        role: "user",
        mode: "plan",
        content: "Draft a tighter GenAI positioning diff from my actual work.",
      },
      {
        id: "seed-pitch-a",
        role: "assistant",
        mode: "plan",
        steps: [
          {
            id: "p1",
            kind: "read",
            label: "Reading data/content.ts",
            detail: `Checked role (${portfolioProfile.role}), SEPLE dates, and CGPA 8.2/10.`,
          },
          {
            id: "p2",
            kind: "read",
            label: "Reading experience timeline",
            detail: "Pulled verified outcomes: Dexter live, SAI 100+ bank branches, Tender Agent.",
          },
          {
            id: "p3",
            kind: "diff",
            label: "Prepared summary diff",
            detail: "No unverified metrics added; switch role target in the review pane.",
          },
        ],
        content:
          "Prepared a line-by-line pitch diff tailored for **GenAI / Agentic AI** roles. Switch between GenAI and Full-Stack in the review pane, then click **Approve & copy** to copy the final lines.",
      },
    ],
    review: {
      kind: "diff",
      title: "Resume pitch diff",
      summary: "Unified summary diff grounded in shipped projects and SEPLE outcomes.",
      whatChanged: [
        "Replaced generic web-dev wording with concrete MCP, RAG, and field-rollout outcomes.",
        "Kept education (2021–2024, CGPA 8.2/10) and relocation availability intact.",
      ],
      projectIds: ["dexter-tech-support-ai", "parry", "seple-tender-agent"],
      diffRole: "genai",
      draft: {
        to: contactDetails.email,
        subject: "GenAI / Full-Stack opportunity",
        body: "Hi Aniket,\n\nWe are hiring for a GenAI / Full-Stack role and your work on Dexter, Parry, and SEPLE stood out.\n",
      },
    },
  },
  {
    id: "interview-prep",
    title: "Interview prep",
    subtitle: "Architecture scope & stack proof",
    mode: "ask",
    status: "completed",
    targetFile: "src/experience.ts",
    targetRoute: "/experience",
    suggestions: [
      "What did Aniket own directly at SEPLE?",
      "How is Go used in Vahnly vs core stack?",
      "List verified certifications and degree",
    ],
    messages: [
      {
        id: "seed-int-u",
        role: "user",
        mode: "ask",
        content: "Break down what Aniket owned directly vs AI-agent-assisted work.",
      },
      {
        id: "seed-int-a",
        role: "assistant",
        mode: "ask",
        steps: [
          {
            id: "i1",
            kind: "read",
            label: "Reading src/skills.json matrix",
            detail: "Separated core production stack from learning-next and assisted tooling.",
          },
          {
            id: "i2",
            kind: "filter",
            label: "Cross-checking project ownership",
            detail: "Annotated Vahnly Go backend explicitly as AI-agent-assisted.",
          },
        ],
        content:
          "Core production work spans **TypeScript, React, Next.js, Python, Supabase, and MCP**, with live enterprise deployments at SEPLE. Full scope notes and evidence links are pinned in the review pane.",
      },
    ],
    review: {
      kind: "scope",
      title: "Architecture & scope notes",
      summary: "Transparent ownership map for technical screeners.",
      whatChanged: [
        "Grouped direct SEPLE deliveries, MCP tooling, and education proof.",
        "Marked Go backend (Vahnly) honestly as AI-agent-assisted.",
      ],
      projectIds: ["dexter-tech-support-ai", "parry", "vahnly"],
      diffRole: "genai",
      draft: {
        to: contactDetails.email,
        subject: "Technical interview invite",
        body: "Hi Aniket,\n\nWe would like to schedule a technical chat focused on your RAG and MCP work.\n",
      },
    },
  },
  {
    id: "contact-aniket",
    title: "Contact Aniket",
    subtitle: "Preview & approve outreach draft",
    mode: "agent",
    status: "ready",
    targetFile: "src/contact.css",
    targetRoute: "/contact",
    suggestions: [
      "Draft an interview invite email",
      "Draft a freelance project inquiry",
      "Show direct contact channels",
    ],
    messages: [
      {
        id: "seed-ct-u",
        role: "user",
        mode: "agent",
        content: "Prepare an outreach email draft I can edit and send.",
      },
      {
        id: "seed-ct-a",
        role: "assistant",
        mode: "agent",
        steps: [
          {
            id: "c1",
            kind: "read",
            label: "Reading data/content.ts",
            detail: `Loaded contact endpoint (${contactDetails.email}) and availability status.`,
          },
          {
            id: "c2",
            kind: "draft",
            label: "Staged email draft in review pane",
            detail: "Nothing sent automatically. Edit or click Approve & open draft to launch mailto.",
          },
        ],
        content:
          "Staged an editable draft in the review pane. Adjust the subject or body, then press **Approve & open draft** to launch your email client. Nothing leaves your browser automatically.",
      },
    ],
    review: {
      kind: "contact-draft",
      title: "Outreach draft preview",
      summary: `${contactDetails.status} Kolkata, India · Open to relocate.`,
      whatChanged: [
        "Pre-filled recipient from contact details (no auto-send).",
        "Added quick Edit / Preview and Open in contact.css controls.",
      ],
      projectIds: [],
      diffRole: "genai",
      draft: {
        to: contactDetails.email,
        subject: "Role inquiry — Full-Stack / GenAI",
        body: "Hi Aniket,\n\nI explored your Cursor-IDE portfolio and would love to discuss an opening on our engineering team.\n\nBest,\n",
      },
    },
  },
];

function matchProjectsForQuery(q: string): ProjectItem[] {
  const lower = q.toLowerCase();
  if (/full[- ]?stack|marketplace|urban|stripe|booking/.test(lower)) {
    return PROJECTS.filter((p) => p.category === "Full-Stack" && p.featured).slice(0, 3);
  }
  if (/supabase|pgvector|postgres/.test(lower)) {
    return PROJECTS.filter((p) => p.stack.some((s) => s.toLowerCase().includes("supabase"))).slice(0, 4);
  }
  if (/ai|agent|mcp|rag|parry|tender|dexter/.test(lower)) {
    return PROJECTS.filter((p) => p.category === "AI & Agents").slice(0, 4);
  }
  if (/iot|hardware|thingsboard|drone|esp/.test(lower)) {
    return PROJECTS.filter((p) =>
      p.stack.some((s) => /thingsboard|q450|lightgbm|telemetry/i.test(s)),
    ).slice(0, 3);
  }
  if (/edge|cloudflare|tictac/.test(lower)) {
    return PROJECTS.filter((p) => p.id === "tictac-match");
  }
  return PROJECTS.filter((p) => p.featured).slice(0, 3);
}

export interface LocalAgentResponse {
  content: string;
  steps: ToolStep[];
  reviewPatch?: Partial<AgentReviewState>;
  navigateRoute?: string;
}

export function runLocalAgentTurn(
  prompt: string,
  mode: AgentChatMode,
  currentSession?: AgentSession,
  options?: { hasReviewPane?: boolean },
): LocalAgentResponse {
  const hasReviewPane = options?.hasReviewPane ?? true;
  const q = prompt.trim();
  const lower = q.toLowerCase();
  const stamp = Date.now().toString(36);

  if (/freelance|contract|consult/.test(lower)) {
    const draft = {
      to: contactDetails.email,
      subject: "Freelance / project inquiry",
      body: `Hi Aniket,\n\nI saw your work on Urban Assist and SEPLE and would love to discuss a project.\n\nContext: ${q}\n\nBest,\n`,
    };
    return {
      steps: [
        { id: `${stamp}-1`, kind: "read", label: "Reading data/content.ts", detail: "Loaded contact email and availability note." },
        { id: `${stamp}-2`, kind: "draft", label: "Drafting freelance email", detail: "Populated subject and body preview in review pane." },
      ],
      content:
        "Updated the **Outreach draft preview** in the review pane for a freelance inquiry. Review the wording and click **Approve & open draft** when ready.",
      reviewPatch: {
        kind: "contact-draft",
        title: "Outreach draft preview",
        summary: "Updated from your prompt — ready to edit or approve.",
        whatChanged: ["Generated a freelance subject and opening paragraph.", "Kept sending manual via mailto link."],
        draft,
      },
    };
  }

  if (/contact|email|interview|invite|hire|reach|phone/.test(lower)) {
    const isInvite = /interview|invite|hire/.test(lower);
    const draft = {
      to: contactDetails.email,
      subject: isInvite ? "Interview invitation — Engineering role" : "Hello from your portfolio",
      body: isInvite
        ? "Hi Aniket,\n\nWe reviewed your portfolio and would love to schedule an intro call about an open role.\n\nBest,\n"
        : "Hi Aniket,\n\nI'd love to connect about your work at SEPLE and recent AI projects.\n\nBest,\n",
    };
    return {
      steps: [
        { id: `${stamp}-1`, kind: "read", label: "Reading contactDetails", detail: `${contactDetails.email} · ${contactDetails.phone}` },
        { id: `${stamp}-2`, kind: "draft", label: "Preparing outreach draft", detail: "Updated review pane with editable preview (no auto-send)." },
      ],
      content: `Direct email is **${contactDetails.email}** (${contactDetails.phone}). ${contactDetails.status} Open to relocate anywhere in India.\n\nI also staged an editable email draft in the review pane.`,
      reviewPatch: {
        kind: "contact-draft",
        title: "Outreach draft preview",
        summary: "Editable draft ready for manual approval.",
        whatChanged: [isInvite ? "Drafted an interview invitation." : "Drafted a direct intro note."],
        draft,
      },
    };
  }

  if (/tailor|pitch|resume|summary|diff|full[- ]?stack role|genai role/.test(lower)) {
    const role: "genai" | "fullstack" = /full[- ]?stack|next\.?js|frontend|react/.test(lower) && !/genai|agent/i.test(lower)
      ? "fullstack"
      : "genai";
    const diff = RESUME_DIFFS[role];
    return {
      steps: [
        { id: `${stamp}-1`, kind: "read", label: "Reading portfolioProfile & experience", detail: "Loaded SEPLE outcomes, education (CGPA 8.2/10), and core stack." },
        { id: `${stamp}-2`, kind: "diff", label: `Building ${role} pitch diff`, detail: `${diff.lines.filter((l) => l.kind === "add").length} additions staged in review pane.` },
      ],
      content: `Switched the review pane to **${diff.label}**. No unverified metrics were invented — review each \`+\` line and click **Approve & copy** to grab the text.`,
      reviewPatch: {
        kind: "diff",
        title: "Resume pitch diff",
        summary: diff.label,
        diffRole: role,
        whatChanged: [`Computed ${role} positioning diff from verified shipped work.`],
      },
    };
  }

  if (/cert|degree|education|btech|cgpa|college/.test(lower)) {
    const edu = educationTimeline[0];
    return {
      steps: [
        { id: `${stamp}-1`, kind: "read", label: "Reading educationTimeline", detail: `${edu.institution} (${edu.period})` },
        { id: `${stamp}-2`, kind: "filter", label: "Collecting certifications", detail: "AWS Cloud Computing (Jun 2023), EduSkills AI & ML (Aug 2023)." },
      ],
      content: `**${edu.degree}** — ${edu.institution} (${edu.period}, CGPA **${edu.grade}**).\n\nCertifications: **Cloud Computing** (Amazon Web Services, Jun 2023) and **AI & Machine Learning** (EduSkills, Aug 2023).`,
    };
  }

  if (/go\b|vahnly|own|scope|assist|seple|experience|work/.test(lower)) {
    const seple = experienceTimeline[0];
    return {
      steps: [
        { id: `${stamp}-1`, kind: "read", label: "Reading src/experience.ts", detail: `${seple.role} · ${seple.period}` },
        { id: `${stamp}-2`, kind: "filter", label: "Verifying direct vs assisted scope", detail: "Flagged Vahnly Go backend honestly as AI-agent-assisted." },
      ],
      content: `At **${seple.company}** (${seple.period}), Aniket shipped **FAS-Control** (React + Capacitor + MLKit QR), **Dexter Tech Support AI** (live RAG), **SAI rollout workflows** (100+ bank branches), **Swatch360** Flutter client, and **SEPLE Tender Agent**.\n\n**Honest note on Go:** Vahnly's Go backend is **AI-agent-assisted**. Core day-to-day stack is TypeScript, React, Next.js, Python, Supabase, and MCP.`,
      reviewPatch: {
        kind: "scope",
        title: "Architecture & scope notes",
        summary: "Direct SEPLE deliveries and honest Go scope annotation.",
        whatChanged: ["Pinned scope verification notes in the review pane."],
      },
    };
  }

  if (mode === "plan" || /compare|shortlist|project|build|supabase|ai & agent|marketplace|parry|dexter|tender|mcp/.test(lower)) {
    const matched = matchProjectsForQuery(q);
    const ids = matched.map((p) => p.id);
    const bulletLines = matched.map((p) => `- **${p.title}** (${p.category}) — ${p.tagline}`).join("\n");
    return {
      steps: [
        { id: `${stamp}-1`, kind: "read", label: "Reading src/projects.ts", detail: `Scanned ${PROJECTS.length} entries across AI & Agents and Full-Stack.` },
        { id: `${stamp}-2`, kind: "filter", label: "Ranking matching builds", detail: `Selected ${matched.length}: ${matched.map((p) => p.title).join(", ")}.` },
        { id: `${stamp}-3`, kind: "diff", label: "Updated comparison table", detail: "Staged shortlist in the review pane." },
      ],
      content:
        mode === "plan"
          ? `Here is a focused review plan (${matched.length} builds):\n\n${bulletLines}\n\n${
              hasReviewPane
                ? "Open the **comparison table** on the right to inspect stacks side-by-side."
                : "Switch to **Agents Window** (`Ctrl+Shift+L`) to inspect the comparison table."
            }`
          : `Filtered **${matched.length} matching projects**${
              hasReviewPane ? " and staged them in the review pane" : ""
            }:\n\n${bulletLines}`,
      reviewPatch: {
        kind: "comparison",
        title: "Project shortlist",
        summary: `${matched.length} projects matched "${q.slice(0, 42)}".`,
        projectIds: ids,
        whatChanged: [`Updated comparison table to: ${matched.map((p) => p.title).join(", ")}.`],
      },
      navigateRoute: mode === "agent" && /open projects|go to projects/i.test(lower) ? "/projects" : undefined,
    };
  }

  const fallbackSession = currentSession?.title ?? "local guide";
  return {
    steps: [
      { id: `${stamp}-1`, kind: "read", label: `Checking local data (${fallbackSession})`, detail: "Searched content.ts, projects.ts, and skillMatrix." },
    ],
    content:
      "I run strictly on local portfolio data when offline: try asking to **compare AI & Agent builds**, **tailor a GenAI or Full-Stack pitch**, **check SEPLE ownership & Go scope**, or **draft an interview email**.",
  };
}

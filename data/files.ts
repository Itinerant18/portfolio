import { portfolioProfile, experienceTimeline, educationTimeline, contactDetails, skillMatrix } from "./content";
import { PROJECTS } from "@/src/data/projects";

export const routes: Record<string, string> = {
  "/": "src/home.tsx", "/about": "src/about.html", "/projects": "src/projects.ts",
  "/skills": "src/skills.json", "/contact": "src/contact.css", "/experience": "src/experience.ts", "/readme": "README.md",
};

export interface IDEFile {
  name: string;
  path: string;
  language: "css" | "tsx" | "ts" | "json" | "md";
  content: string;
}

export const portfolioFiles: IDEFile[] = [
  {
    name: "home.tsx",
    path: "src/home.tsx",
    language: "tsx",
    content: portfolioProfile.summary + " " + portfolioProfile.currentStatus,
  },
  {
    name: "projects.ts",
    path: "src/projects.ts",
    language: "ts",
    content: JSON.stringify(PROJECTS, null, 2),
  },
  {
    name: "skills.json",
    path: "src/skills.json",
    language: "json",
    content: JSON.stringify(skillMatrix, null, 2),
  },
  {
    name: "about.html",
    path: "src/about.html",
    language: "tsx",
    content: portfolioProfile.about + " " + JSON.stringify(educationTimeline[0]),
  },
  {
    name: "experience.ts",
    path: "src/experience.ts",
    language: "ts",
    content: JSON.stringify(experienceTimeline, null, 2),
  },
  {
    name: "contact.css",
    path: "src/contact.css",
    language: "css",
    content: JSON.stringify(contactDetails, null, 2),
  },
  {
    name: "resume.pdf",
    path: "resume.pdf",
    language: "md",
    content: "Download Aniket Karmakar’s résumé (PDF)",
  },
  {
    name: "README.md",
    path: "README.md",
    language: "md",
    content: "Aniket Karmakar · Portfolio built with Next.js 15, React 19 and TypeScript.",
  },
];

export const defaultFilePath = "src/home.tsx";

export function getPortfolioFile(path: string): IDEFile | undefined {
  return portfolioFiles.find((f) => f.path === path);
}

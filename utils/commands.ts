import { PROJECTS } from "@/src/data/projects";
import {
  contactDetails,
  portfolioProfile,

  skillMatrix,
} from "@/data/content";
import type { ThemeMode } from "@/store/useIDEStore";
import { portfolioFiles, type IDEFile } from "@/data/files";

export interface CommandDescriptor {
  id: string;
  title: string;
  description: string;
  shortcut: string;
  run: () => void;
}

export interface CommandContext {
  toggleTheme: () => void;
  toggleTerminal: () => void;
  toggleSidebar: () => void;
  toggleAgentMode: () => void;
  focusAIPanel: () => void;
  openFileSearch: () => void;
  closeAllTabs: () => void;
}

export interface TerminalContext {
  openFile: (path: string) => void;
  setTheme?: (theme: ThemeMode) => void;
  downloadResume?: () => void;
}

export interface TerminalResult {
  clear?: boolean;
  lines: string[];
}

export function createCommandDescriptors(
  context: CommandContext,
): CommandDescriptor[] {
  return [
    {
      id: "open-file",
      title: "Quick Open File",
      description: "Search and open workspace files.",
      shortcut: "Ctrl+P",
      run: context.openFileSearch,
    },
    {
      id: "toggle-sidebar",
      title: "Toggle Primary Side Bar",
      description: "Show or hide Explorer (Editor) or Sessions (Agent).",
      shortcut: "Ctrl+B",
      run: context.toggleSidebar,
    },
    {
      id: "toggle-terminal",
      title: "Toggle Panel (Terminal)",
      description: "Show or hide the bottom terminal panel.",
      shortcut: "Ctrl+J",
      run: context.toggleTerminal,
    },
    {
      id: "focus-ai",
      title: "Toggle / Focus Agent",
      description: "Open and focus the AI composer.",
      shortcut: "Ctrl+I",
      run: context.focusAIPanel,
    },
    {
      id: "toggle-agent-mode",
      title: "Switch Editor / Agents Window",
      description: "Toggle between the file Editor and the 3-pane Agents Window.",
      shortcut: "Ctrl+Shift+L",
      run: context.toggleAgentMode,
    },
    {
      id: "toggle-theme",
      title: "Cycle Color Theme",
      description: "Switch between available color themes.",
      shortcut: "Ctrl+Shift+T",
      run: context.toggleTheme,
    },
    {
      id: "close-tabs",
      title: "Close All Tabs",
      description: "Close every open editor tab.",
      shortcut: "Shift+Alt+W",
      run: context.closeAllTabs,
    },
  ];
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function fuzzyScore(query: string, target: string) {
  const q = normalize(query);
  const t = normalize(target);

  if (!q) {
    return 1;
  }

  let queryIndex = 0;
  let gaps = 0;
  let lastMatch = -1;

  for (let targetIndex = 0; targetIndex < t.length; targetIndex += 1) {
    if (t[targetIndex] === q[queryIndex]) {
      if (lastMatch >= 0) {
        gaps += targetIndex - lastMatch - 1;
      }

      lastMatch = targetIndex;
      queryIndex += 1;

      if (queryIndex === q.length) {
        break;
      }
    }
  }

  if (queryIndex !== q.length) {
    return null;
  }

  const startBonus = t.startsWith(q) ? 20 : 0;
  return 100 + startBonus - gaps - t.length * 0.1;
}

export function searchPortfolioFiles(query: string, files: IDEFile[] = portfolioFiles) {
  const q = normalize(query);

  return files
    .map((file) => {
      const score = Math.max(
        fuzzyScore(q, file.name) ?? Number.NEGATIVE_INFINITY,
        fuzzyScore(q, file.path) ?? Number.NEGATIVE_INFINITY,
      );

      return { file, score };
    })
    .filter((entry) => (!q ? true : entry.score > Number.NEGATIVE_INFINITY))
    .sort((left, right) => right.score - left.score || left.file.name.localeCompare(right.file.name))
    .map((entry) => entry.file);
}

export function executeTerminalCommand(
  input: string,
  context: TerminalContext,
): TerminalResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { lines: [] };
  }

  const [command, ...args] = trimmed.split(/\s+/);
  const normalized = command.toLowerCase();

  if (normalized === "clear") {
    return { clear: true, lines: [] };
  }

  if (normalized === "help") {
    return {
      lines: [
        "help               show available commands",
        "whoami             show current user identity",
        "about              show portfolio summary",
        "projects           list featured projects",
        "skills             list technical skills",
        "resume             download Aniket's resume PDF",
        "contact            open contact details & email",
        "stats              show portfolio statistics",
        "open <filename>    open a file in the editor",
        "theme <name>       switch editor theme",
        "clear              clear terminal output",
        "sudo hire aniket   worth a shot",
      ],
    };
  }

  if (normalized === "sudo" && args.join(" ").toLowerCase() === "hire aniket") {
    context.openFile("src/contact.css");
    return {
      lines: [
        "[Success] aniket is in the sudoers file. This incident will be celebrated.",
        `Opening contact.css — or email ${contactDetails.email} (Open to relocate anywhere in India).`,
      ],
    };
  }

  if (normalized === "resume") {
    context.downloadResume?.();
    return {
      lines: [
        "[Success] Downloading Aniket_resume_updated.pdf...",
      ],
    };
  }

  if (normalized === "about") {
    return {
      lines: [
        `${portfolioProfile.name} // ${portfolioProfile.role}`,
        portfolioProfile.summary,
        `Contact: ${contactDetails.email}`,
      ],
    };
  }

  if (normalized === "projects") {
    return {
      lines: PROJECTS.map(
        (project) => `${project.title} · ${project.tagline}`,
      ),
    };
  }

  if (normalized === "whoami") {
    return { lines: [`${portfolioProfile.name} - ${portfolioProfile.role}`] };
  }

  if (normalized === "contact") {
    context.openFile("src/contact.css");
    return { lines: [`Email: ${contactDetails.email}`, `GitHub: ${contactDetails.github}`, `LinkedIn: ${contactDetails.linkedin}`, "Opened src/contact.css"] };
  }

  if (normalized === "skills") {
    return {
      lines: [
        `Languages: ${skillMatrix.languages.join(", ")}`,
        `Frontend: ${skillMatrix.frontend.join(", ")}`,
        `Backend: ${skillMatrix.backend.join(", ")}`,
        `AI & Data: ${skillMatrix.aiAndData.join(", ")}`,
      ]
    };
  }

  if (normalized === "stats") {
    const techCount = PROJECTS.reduce((acc, p) => acc + p.stack.length, 0);
    return {
      lines: [
        "[Success] System stats fetched successfully:",
        `Projects count: ${PROJECTS.length}`,
        `Tech count: ${techCount}`,
        `Current Year: ${new Date().getFullYear()}`,
      ]
    };
  }

  if (normalized === "theme") {
    const requested = args[0]?.toLowerCase();
    const validThemes = ["aniket-dark", "synthwave", "light", "dracula", "cursor-warm", "rose-pine", "tokyo-night", "catppuccin", "nord", "gruvbox"];
    
    if (!requested) {
      return { lines: ["Usage: theme <name>", `Available: ${validThemes.join(", ")}`] };
    }
    
    if (!validThemes.includes(requested)) {
      return { lines: [`Error: Unknown theme '${requested}'`] };
    }
    
    if (context.setTheme) {
      context.setTheme(requested as any);
      return { lines: [`[Success] Theme changed to ${requested}`] };
    }
  }

  if (normalized === "open") {
    const requested = args.join(" ");

    if (!requested) {
      return { lines: ['Usage: open <filename>'] };
    }

    const requestedLower = requested.toLowerCase();
    const matched = portfolioFiles.find((file) => {
      const pathLower = file.path.toLowerCase();
      const nameLower = file.name.toLowerCase();
      return pathLower === requestedLower || nameLower === requestedLower;
    });

    if (!matched) {
      return { lines: [`File not found: ${requested}`] };
    }

    context.openFile(matched.path);
    return { lines: [`Opened ${matched.path}`] };
  }

  return {
    lines: [`command not found: ${command}. Try 'help' (or 'sudo hire aniket' if you're hiring).`],
  };
}

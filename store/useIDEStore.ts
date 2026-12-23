"use client";

import { defaultFilePath } from "@/data/files";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemeMode =
  | "aniket-dark"
  | "synthwave"
  | "dracula"
  | "light"
  | "cursor-warm"
  | "rose-pine"
  | "tokyo-night"
  | "catppuccin"
  | "nord"
  | "gruvbox";
export type PaletteMode = "commands" | "files";
export type EditorMode = "editor" | "agent";
export type SidebarView = "explorer" | "search" | "source-control" | "extensions";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface IDEState {
  hasHydrated: boolean;
  openFiles: string[];
  activeFile: string;
  sidebarOpen: boolean;
  activeSidebarView: SidebarView;
  aiPanelOpen: boolean;
  editorSidebarOpen: boolean;
  editorAIPanelOpen: boolean;
  agentAIPanelOpen: boolean;
  agentSessionsOpen: boolean;
  agentReviewOpen: boolean;
  mobileSidebarOpen: boolean;
  mobileAIPanelOpen: boolean;
  terminalOpen: boolean;
  terminalResetKey: number;
  theme: ThemeMode;
  settingsOpen: boolean;
  commandPaletteOpen: boolean;
  paletteMode: PaletteMode;
  editorMode: EditorMode;
  searchQuery: string;
  chatMessages: ChatMessage[];
  openFile: (file: string) => void;
  closeFile: (file: string) => void;
  closeActiveTab: () => void;
  setActiveFile: (file: string) => void;
  toggleSidebar: () => void;
  setActiveSidebarView: (view: SidebarView) => void;
  toggleAgentReview: () => void;
  toggleAIPanel: () => void;
  toggleMobileSidebar: () => void;
  toggleMobileAIPanel: () => void;
  closeMobilePanels: () => void;
  toggleTerminal: () => void;
  resetTerminal: () => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleSettings: () => void;
  closeSettings: () => void;
  openCommandPalette: (mode?: PaletteMode) => void;
  closeCommandPalette: () => void;
  setEditorMode: (mode: EditorMode) => void;
  setSearchQuery: (query: string) => void;
  closeAllTabs: () => void;
  focusAIPanel: () => void;
  addMessage: (message: ChatMessage) => void;
  updateLastMessage: (text: string) => void;
  clearChat: () => void;
  zoomLevel: number;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setHasHydrated: (value: boolean) => void;
}

const themeOrder: ThemeMode[] = [
  "aniket-dark",
  "synthwave",
  "dracula",
  "light",
  "cursor-warm",
  "rose-pine",
  "tokyo-night",
  "catppuccin",
  "nord",
  "gruvbox",
];

const initialMessages: ChatMessage[] = [
  {
    id: "assistant-welcome",
    role: "assistant",
    content: "Session ready. Ask about projects, architecture, or experience.",
  },
];

function triggerResumeDownload() {
  if (typeof document === "undefined") return;
  const link = document.createElement("a");
  link.href = "/Aniket_resume_updated.pdf";
  link.download = "resume.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const useIDEStore = create<IDEState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      openFiles: [defaultFilePath],
      activeFile: defaultFilePath,
      sidebarOpen: true,
      activeSidebarView: "explorer",
      aiPanelOpen: false,
      editorSidebarOpen: true,
      editorAIPanelOpen: false,
      agentAIPanelOpen: true,
      agentSessionsOpen: true,
      agentReviewOpen: true,
      mobileSidebarOpen: false,
      mobileAIPanelOpen: false,
      terminalOpen: false,
      terminalResetKey: 0,
      theme: "gruvbox",
      settingsOpen: false,
      commandPaletteOpen: false,
      paletteMode: "commands",
      editorMode: "editor",
      searchQuery: "",
      chatMessages: initialMessages,
      openFile: (file) =>
        set((state) => {
          if (file.toLowerCase().endsWith("resume.pdf")) {
            triggerResumeDownload();
            return {};
          }

          return {
            activeFile: file,
            openFiles: state.openFiles.includes(file)
              ? state.openFiles
              : [...state.openFiles, file],
          };
        }),
      closeFile: (file) =>
        set((state) => {
          const remaining = state.openFiles.filter((entry) => entry !== file);
          const nextActive =
            state.activeFile === file
              ? remaining[remaining.length - 1] ?? ""
              : state.activeFile;

          return {
            openFiles: remaining,
            activeFile: nextActive,
          };
        }),
      closeActiveTab: () =>
        set((state) => {
          if (!state.activeFile) {
            return state;
          }

          const remaining = state.openFiles.filter(
            (entry) => entry !== state.activeFile,
          );

          return {
            openFiles: remaining,
            activeFile: remaining[remaining.length - 1] ?? "",
          };
        }),
      setActiveFile: (file) => set({ activeFile: file }),
      toggleSidebar: () =>
        set((state) => {
          if (state.editorMode === "agent") {
            return { agentSessionsOpen: !state.agentSessionsOpen };
          }
          const next = !state.sidebarOpen;
          return {
            sidebarOpen: next,
            editorSidebarOpen: next,
          };
        }),
      setActiveSidebarView: (view) =>
        set((state) => {
          if (state.editorMode === "agent") {
            return {
              editorMode: "editor",
              activeSidebarView: view,
              sidebarOpen: true,
              editorSidebarOpen: true,
              aiPanelOpen: state.editorAIPanelOpen,
            };
          }
          if (state.sidebarOpen && state.activeSidebarView === view) {
            return {
              sidebarOpen: false,
              editorSidebarOpen: false,
            };
          }
          return {
            activeSidebarView: view,
            sidebarOpen: true,
            editorSidebarOpen: true,
          };
        }),
      toggleAgentReview: () =>
        set((state) => ({ agentReviewOpen: !state.agentReviewOpen })),
      toggleAIPanel: () =>
        set((state) => {
          const next = !state.aiPanelOpen;
          return state.editorMode === "agent"
            ? { aiPanelOpen: next, agentAIPanelOpen: next }
            : { aiPanelOpen: next, editorAIPanelOpen: next };
        }),
      toggleMobileSidebar: () =>
        set((state) => ({
          mobileSidebarOpen: !state.mobileSidebarOpen,
        })),
      toggleMobileAIPanel: () =>
        set((state) => ({
          mobileAIPanelOpen: !state.mobileAIPanelOpen,
        })),
      closeMobilePanels: () =>
        set({
          mobileSidebarOpen: false,
          mobileAIPanelOpen: false,
        }),
      toggleTerminal: () =>
        set((state) => ({
          terminalOpen: !state.terminalOpen,
        })),
      resetTerminal: () =>
        set((state) => ({
          terminalOpen: true,
          terminalResetKey: state.terminalResetKey + 1,
        })),
      toggleTheme: () =>
        set((state) => {
          const THEME_CYCLE: ThemeMode[] = [
            "aniket-dark",
            "synthwave",
            "dracula",
            "light",
            "cursor-warm",
            "rose-pine",
            "tokyo-night",
            "catppuccin",
            "nord",
            "gruvbox",
          ];
          const idx = THEME_CYCLE.indexOf(state.theme);
          return { theme: THEME_CYCLE[(idx + 1) % THEME_CYCLE.length] };
        }),
      setTheme: (theme) => set({ theme }),
      toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
      closeSettings: () => set({ settingsOpen: false }),
      openCommandPalette: (mode = "commands") =>
        set({
          commandPaletteOpen: true,
          paletteMode: mode,
          searchQuery: "",
        }),
      closeCommandPalette: () =>
        set({
          commandPaletteOpen: false,
          searchQuery: "",
        }),
      setEditorMode: (editorMode) =>
        set((state) => {
          if (editorMode === state.editorMode) {
            return editorMode === "agent"
              ? { aiPanelOpen: true, agentAIPanelOpen: true }
              : {};
          }
          if (editorMode === "agent") {
            // Save Editor mode state, move AI Chat LEFT replacing Explorer.
            return {
              editorMode: "agent",
              editorSidebarOpen: state.sidebarOpen,
              editorAIPanelOpen: state.aiPanelOpen,
              sidebarOpen: false,
              aiPanelOpen: state.agentAIPanelOpen,
              mobileAIPanelOpen: typeof window !== "undefined" && window.innerWidth < 1024 ? state.agentAIPanelOpen : false,
              mobileSidebarOpen: false,
            };
          }
          // Restore Editor mode state (Explorer LEFT, AI Chat RIGHT).
          return {
            editorMode: "editor",
            agentAIPanelOpen: state.aiPanelOpen,
            sidebarOpen: state.editorSidebarOpen,
            aiPanelOpen: state.editorAIPanelOpen,
            mobileAIPanelOpen: false,
          };
        }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      closeAllTabs: () =>
        set({
          openFiles: [],
          activeFile: "",
        }),
      focusAIPanel: () =>
        set((state) => ({
          aiPanelOpen: true,
          mobileAIPanelOpen: true,
          ...(state.editorMode === "agent"
            ? { agentAIPanelOpen: true }
            : { editorAIPanelOpen: true }),
        })),
      addMessage: (message) =>
        set((state) => ({
          chatMessages: [...state.chatMessages, message],
        })),
      updateLastMessage: (text) =>
        set((state) => ({
          chatMessages: state.chatMessages.map((message, index) =>
            index === state.chatMessages.length - 1
              ? { ...message, content: message.content + text }
              : message,
          ),
        })),
      clearChat: () =>
        set({
          chatMessages: initialMessages,
        }),
      zoomLevel: 1,
      zoomIn: () =>
        set((state) => ({
          zoomLevel: Math.min(state.zoomLevel + 0.1, 2.5),
        })),
      zoomOut: () =>
        set((state) => ({
          zoomLevel: Math.max(state.zoomLevel - 0.1, 0.5),
        })),
      resetZoom: () =>
        set({
          zoomLevel: 1,
        }),
      setHasHydrated: (value) =>
        set({
          hasHydrated: value,
        }),
    }),
    {
      name: "cursor-portfolio-v6",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        editorMode: state.editorMode,
        activeSidebarView: state.activeSidebarView,
        editorSidebarOpen: state.editorSidebarOpen,
        editorAIPanelOpen: state.editorAIPanelOpen,
        agentAIPanelOpen: state.agentAIPanelOpen,
        agentSessionsOpen: state.agentSessionsOpen,
        agentReviewOpen: state.agentReviewOpen,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<IDEState>;
        const nextMode = persisted.editorMode ?? currentState.editorMode;
        const editorSidebarOpen = persisted.editorSidebarOpen ?? currentState.editorSidebarOpen;
        const editorAIPanelOpen = persisted.editorAIPanelOpen ?? currentState.editorAIPanelOpen;
        const agentAIPanelOpen = persisted.agentAIPanelOpen ?? currentState.agentAIPanelOpen;
        return {
          ...currentState,
          ...persisted,
          editorMode: nextMode,
          editorSidebarOpen,
          editorAIPanelOpen,
          agentAIPanelOpen,
          sidebarOpen: nextMode === "agent" ? false : editorSidebarOpen,
          aiPanelOpen: nextMode === "agent" ? agentAIPanelOpen : editorAIPanelOpen,
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);


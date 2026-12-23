import { VscSourceControl, VscCode, VscColorMode } from "react-icons/vsc";
import { useIDEStore } from "@/store/useIDEStore";

export default function StatusBar() {
  const theme = useIDEStore(s => s.theme);
  const editorMode = useIDEStore(s => s.editorMode);
  const toggleAI = useIDEStore(s => s.toggleAIPanel);
  const setEditorMode = useIDEStore(s => s.setEditorMode);
  const toggleSettings = useIDEStore(s => s.toggleSettings);
  const aiTitle = editorMode === "agent" ? "Switch to Editor mode (Ctrl+Shift+L)" : "Toggle AI panel (left, Ctrl+I)";
  return <footer className="hidden h-[22px] items-center gap-4 border-t border-[var(--border)] bg-[var(--bg-soft)] px-3 font-mono text-[12px] leading-none text-[var(--fg-dim)] lg:flex">
    <a href="https://github.com/Itinerant18" target="_blank" rel="noopener noreferrer" className="mr-auto flex items-center gap-1.5 hover:text-[var(--accent)]"><VscSourceControl size={14} />Itinerant18</a>
    <button type="button" className="flex items-center gap-1.5 hover:text-[var(--accent)]" title={aiTitle} onClick={() => (editorMode === "agent" ? setEditorMode("editor") : toggleAI())}><VscCode size={14} />{editorMode === "agent" ? "Agents Window" : "AI Assistant"}</button>
    <span>Next.js 15.5.3</span>
    <span>UTF-8</span>
    <button type="button" className="flex items-center gap-1.5 capitalize hover:text-[var(--accent)]" onClick={toggleSettings}><VscColorMode size={14} />{theme.replaceAll("-", " ")}</button>
  </footer>;
}

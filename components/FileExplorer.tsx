"use client";

import { getFileIcon } from "@/components/FileIcons";
import { portfolioFiles, type IDEFile } from "@/data/files";
import { useIDEStore } from "@/store/useIDEStore";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  VscChevronRight, VscChevronDown,
  VscCollapseAll,
} from "react-icons/vsc";

// Tree generation
type FileNode = {
  name: string;
  type: "file";
  file: IDEFile;
};

type FolderNode = {
  name: string;
  type: "folder";
  children: TreeNode[];
};

type TreeNode = FileNode | FolderNode;

function buildTree(files: IDEFile[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const file of files) {
    const parts = file.path.split("/");
    let currentLevel = root;
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;

      if (isFile) {
        currentLevel.push({ name: part, type: "file", file });
      } else {
        let existingFolder = currentLevel.find((node) => node.name === part && node.type === "folder") as FolderNode;
        if (!existingFolder) {
          existingFolder = { name: part, type: "folder", children: [] };
          currentLevel.push(existingFolder);
        }
        currentLevel = existingFolder.children;
      }
    }
  }

  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.name === '.vscode' || a.name === 'node_modules') return -1;
      if (b.name === '.vscode' || b.name === 'node_modules') return 1;
      
      if (a.type === b.type) {
        if (a.type === "file" && a.name === "home.tsx") return -1;
        if (a.type === "file" && b.name === "home.tsx") return 1;
        return a.name.localeCompare(b.name);
      }
      return a.type === "folder" ? -1 : 1;
    });
    nodes.forEach(n => {
      if (n.type === "folder") {
        sortNodes(n.children);
      }
    });
  };
  sortNodes(root);

  return root;
}

function ActionIcon({ children, onClick, title }: { children: ReactNode; onClick?: (e: MouseEvent<HTMLButtonElement>) => void; title?: string }) {
  return (
    <button 
      type="button" 
      onClick={onClick}
      title={title}
      className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-overlay)] hover:text-[var(--text-primary)]"
    >
      {children}
    </button>
  );
}



export default function FileExplorer() {
  const activeFile = useIDEStore((state) => state.activeFile);
  const openFile = useIDEStore((state) => state.openFile);
  const toggleMobileSidebar = useIDEStore((state) => state.toggleMobileSidebar);

  const tree = useMemo(() => buildTree(portfolioFiles), []);

  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    "src": true,
  });

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => ({
      ...prev,
      [path]: !prev[path]
    }));
  };

  const recursiveRender = (nodes: TreeNode[], currentPath = "", depth = 0) => {
    return nodes.map((node) => {
      const nodePath = currentPath ? `${currentPath}/${node.name}` : node.name;
      
      if (node.type === "folder") {
        const isExpanded = expandedFolders[nodePath];
        return (
          <div key={nodePath} className="w-full">
            <button
               type="button"
               onClick={() => toggleFolder(nodePath)}
               className="inset-focus group flex h-7 w-full items-center px-1 cursor-default hover:bg-[var(--bg-card)]"
               style={{ paddingLeft: `${depth * 12 + 4}px` }}
            >
              <div className="shrink-0 flex items-center justify-center w-4 h-4 text-[var(--fg-dim)] group-hover:text-[var(--fg)]">
                {isExpanded ? <VscChevronDown size={14} /> : <VscChevronRight size={14} />}
              </div>
              <span className="ml-1 truncate font-mono text-[12px] font-medium text-[var(--fg)] group-hover:text-[var(--text-primary)]">
                {node.name}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isExpanded ? (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
                className="relative w-full overflow-hidden"
              >
                <div 
                  className="absolute top-0 bottom-0 border-l border-[var(--border-soft)] z-0" 
                  style={{ left: `${depth * 12 + 12}px` }}
                />
                <div className="relative z-10 w-full">
                  {recursiveRender(node.children, nodePath, depth + 1)}
                </div>
              </motion.div>
            ) : null}
            </AnimatePresence>
          </div>
        );
      }

      // File
      const isActive = activeFile === node.file.path;
      return (
        <button
          key={nodePath}
          type="button"
          onClick={() => {
            openFile(node.file.path);
            if (window.innerWidth < 1024) toggleMobileSidebar();
          }}
          className={`inset-focus group relative flex h-7 w-full items-center gap-2 cursor-default ${isActive ? "bg-[var(--bg-card)] text-[var(--text-primary)]" : "text-[var(--fg)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"}`}
          style={{ paddingLeft: `${depth * 12 + 12}px` }}
        >
          {isActive ? (
            <motion.span
              layoutId="explorer-active-bar"
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute left-0 top-0 h-full w-[2px] bg-[var(--accent)]"
            />
          ) : null}
          <div className="flex h-4 w-4 items-center justify-center shrink-0">
             {getFileIcon(node.name)}
          </div>
          <span className="truncate font-mono text-[12px] font-medium">{node.name}</span>
        </button>
      );
    });
  };

  const collapseAll = () => setExpandedFolders({});

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-[var(--bg-soft)] font-mono text-[13px] select-none">

      {/* Explorer Content */}
        <div className="flex h-7 shrink-0 items-center px-3 lg:hidden">
          <span className="font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">Explorer</span>
        </div>

        <div className="flex flex-1 flex-col min-h-0">
          <button
            type="button"
            className="inset-focus group flex h-7 w-full items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-card)] px-2 cursor-default"
            onClick={() => toggleFolder('root_portfolio')}
          >
            <div className="flex items-center gap-1 font-mono text-[12px] leading-4 font-semibold uppercase tracking-[0.06em] text-[var(--fg)]">
              <span className="text-[var(--fg-dim)] group-hover:text-[var(--fg)]">
                {expandedFolders['root_portfolio'] !== false ? <VscChevronDown size={14} /> : <VscChevronRight size={14} />}
              </span>
              <span>PORTFOLIO</span>
            </div>
            
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
              <span
                role="button"
                tabIndex={0}
                title="Collapse Folders"
                aria-label="Collapse Folders"
                onClick={(e) => { e.stopPropagation(); collapseAll(); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); collapseAll(); } }}
                className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[var(--fg-dim)] cursor-default hover:bg-[var(--border)] hover:text-[var(--fg)]"
              >
                <VscCollapseAll size={14} />
              </span>
            </div>
          </button>

          <div className="ide-scrollbar min-h-0 flex-1 overflow-y-auto w-full overflow-x-hidden py-1">
            {expandedFolders['root_portfolio'] !== false && (
              <div className="pb-4 w-full">
                {recursiveRender(tree, "", 0)}
              </div>
            )}
          </div>
        </div>
    </div>
  );
}

"use client";

import { VscFile, VscFilePdf, VscJson } from "react-icons/vsc";
import { FaMarkdown } from "react-icons/fa";
import {
  SiCss,
  SiHtml5,
  SiJavascript,
  SiPython,
  SiReact,
  SiTypescript,
} from "react-icons/si";

export function getFileIcon(name: string, size = 16) {
  const ext = name.split(".").pop()?.toLowerCase() || "";

  if (ext === "pdf") {
    return <VscFilePdf size={size} style={{ color: "var(--error)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "html") {
    return <SiHtml5 size={size} style={{ color: "var(--file-html)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "json") {
    return <VscJson size={size} style={{ color: "var(--file-json)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "ts") {
    return <SiTypescript size={size} style={{ color: "var(--file-typescript)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "js") {
    return <SiJavascript size={size} style={{ color: "var(--file-javascript)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "py") {
    return <SiPython size={size} style={{ color: "var(--file-python)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "tsx" || ext === "jsx") {
    return <SiReact size={size} style={{ color: "var(--file-react)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "css") {
    return <SiCss size={size} style={{ color: "var(--file-css)" }} className="shrink-0" aria-hidden="true" />;
  }
  if (ext === "md") {
    return <FaMarkdown size={size} style={{ color: "var(--file-markdown)" }} className="shrink-0" aria-hidden="true" />;
  }
  return <VscFile size={size} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />;
}

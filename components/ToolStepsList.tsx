"use client";

import type { ToolStep } from "@/data/agentSessions";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  VscCheck,
  VscChevronDown,
  VscChevronRight,
  VscDiff,
  VscEdit,
  VscFileCode,
  VscFilter,
} from "react-icons/vsc";

function stepIcon(kind: ToolStep["kind"]) {
  switch (kind) {
    case "read":
      return <VscFileCode size={13} className="shrink-0 text-[var(--fg-dim)]" aria-hidden="true" />;
    case "filter":
      return <VscFilter size={13} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />;
    case "diff":
      return <VscDiff size={13} className="shrink-0 text-[var(--green)]" aria-hidden="true" />;
    case "draft":
      return <VscEdit size={13} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />;
  }
}

export default function ToolStepsList({
  steps,
  defaultOpen = false,
  runningCount,
}: {
  steps: ToolStep[];
  defaultOpen?: boolean;
  runningCount?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (!steps.length) return null;

  const isRunning = runningCount !== undefined && runningCount < steps.length;
  const visibleSteps = isRunning ? steps.slice(0, Math.max(1, runningCount)) : steps;
  const summaryLabel = isRunning
    ? `Working locally (${visibleSteps.length}/${steps.length} steps)...`
    : `${steps.length} local ${steps.length === 1 ? "step" : "steps"} completed`;

  return (
    <div className="mb-2 w-full rounded-[var(--r-control)] border border-[var(--border-soft)] bg-[var(--bg-soft)]">
      <button
        type="button"
        aria-expanded={open || isRunning}
        onClick={() => setOpen((prev) => !prev)}
        className="inset-focus flex h-8 w-full items-center gap-2 rounded-[var(--r-control)] px-2.5 text-left font-mono text-[12px] text-[var(--fg-dim)] hover:bg-[var(--bg-card)] hover:text-[var(--fg)]"
      >
        {open || isRunning ? (
          <VscChevronDown size={13} className="shrink-0" aria-hidden="true" />
        ) : (
          <VscChevronRight size={13} className="shrink-0" aria-hidden="true" />
        )}
        <span className="truncate">{summaryLabel}</span>
        {!isRunning ? (
          <VscCheck size={13} className="ml-auto shrink-0 text-[var(--green)]" aria-hidden="true" />
        ) : (
          <span
            className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] availability-pulse"
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence initial={false}>
        {(open || isRunning) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1 border-t border-[var(--border-soft)] bg-[var(--bg)] px-2.5 py-2 font-mono text-[12px]">
              {visibleSteps.map((step) => (
                <div
                  key={step.id}
                  className="flex items-start gap-2 rounded-[var(--r-chrome)] px-1.5 py-1 hover:bg-[var(--bg-soft)]"
                >
                  <span className="mt-0.5">{stepIcon(step.kind)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[var(--fg)]">{step.label}</div>
                    <div className="font-sans text-[12px] leading-4 text-[var(--fg-dim)]">
                      {step.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { defaultFilePath } from "@/data/files";
import { useIDEStore } from "@/store/useIDEStore";

const VisitorGuide = lazy(() => import("./VisitorGuide"));
const storageKey = "portfolio-tour-v1";
type Phase = "pending" | "offer" | "replay" | "tour" | "completed" | null;

function firstVisit() {
  try {
    if (localStorage.getItem(storageKey) !== null) return false;
    // Count even a deep link, a quick departure or an ignored invitation as a visit.
    localStorage.setItem(storageKey, "seen");
    if (localStorage.getItem(storageKey) !== "seen") return false;
    const { pathname, hash, search } = window.location;
    const query = Array.from(new URLSearchParams(search)).flat().join(" ").replaceAll("_", " ");
    const directIntent = /r[eé]sum[eé]|contact|\bcv\b|download|mailto|email|\bhire\b/i;
    return pathname === "/" && !hash && !directIntent.test(query) && !directIntent.test(document.referrer);
  } catch {
    // Without a durable once-only flag, only explicit replay is available.
    return false;
  }
}

function remember(result: string) {
  try {
    localStorage.setItem(storageKey, result);
  } catch {
    // Storage may have been disabled since the page opened.
  }
}

function restoreFocus() {
  const selector = window.innerWidth < 1024 ? '[data-tour="agent"]' : '[data-tour="help"]';
  document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
}

export function useVisitorGuide(home: boolean) {
  const [phase, setPhase] = useState<Phase>("pending");
  const eligible = useRef<boolean | null>(null);

  useEffect(() => {
    if (phase === "replay") {
      if (home) setPhase("tour");
      return;
    }
    if (!phase) return;
    if (phase === "pending") eligible.current ??= firstVisit();
    if (!home || (phase === "pending" && !eligible.current)) {
      setPhase(null);
      return;
    }

    const events = new AbortController();
    const { signal } = events;
    const cancel = () => setPhase(null);
    const dismiss = () => {
      if (phase === "tour") remember("skipped");
      if (phase === "offer") remember("dismissed");
      cancel();
    };
    // Observe activation without swallowing it, including downloads that don't navigate.
    document.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof Element && !target.closest("[data-visitor-guide]") &&
          target.closest("a, button, input, textarea, [role=button]")) dismiss();
    }, { capture: true, signal });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (phase === "tour") {
          event.stopPropagation();
          restoreFocus();
        }
        dismiss();
      } else if ((event.ctrlKey || event.metaKey) && event.key !== "Control" && event.key !== "Meta") {
        dismiss();
      }
    }, { capture: true, signal });
    window.addEventListener("pagehide", cancel, { signal });
    window.addEventListener("hashchange", cancel, { signal });

    let timer: number | undefined;
    if (phase === "pending") {
      const schedule = () => {
        window.clearTimeout(timer);
        if (!document.hidden) timer = window.setTimeout(() => setPhase("offer"), 2000);
      };
      for (const event of ["pointermove", "pointerdown", "keydown", "scroll", "visibilitychange"]) {
        document.addEventListener(event, schedule, { capture: true, passive: true, signal });
      }
      schedule();
    }
    if (phase === "completed") timer = window.setTimeout(cancel, 3000);
    return () => {
      events.abort();
      window.clearTimeout(timer);
    };
  }, [home, phase]);

  function replayTour() {
    const ide = useIDEStore.getState();
    ide.closeMobilePanels();
    if (ide.editorMode !== "editor") ide.setEditorMode("editor");
    if (ide.activeFile !== defaultFilePath) ide.openFile(defaultFilePath);
    setPhase("replay");
  }

  const guide = home && phase && phase !== "pending" && phase !== "replay" && (
    <Suspense fallback={null}>
      <VisitorGuide
        phase={phase}
        start={() => setPhase("tour")}
        end={(result) => {
          remember(result);
          if (result === "skipped") restoreFocus();
          setPhase(result === "completed" ? "completed" : null);
        }}
      />
    </Suspense>
  );
  return { guide, replayTour };
}

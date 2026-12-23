"use client";

import Link from "next/link";
import { useReducedMotionConfig } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { VscArrowRight, VscClose, VscCode, VscFiles, VscTerminal } from "react-icons/vsc";
import styles from "./VisitorGuide.module.css";

type GuideProps = {
  phase: "offer" | "tour" | "completed";
  start: () => void;
  end: (result: "completed" | "skipped" | "dismissed") => void;
};

const steps = [
  {
    title: "Explorer",
    text: "Files are pages. resume.pdf and contact.css are right here.",
    icon: VscFiles,
    target: '[data-sidebar-view="explorer"]',
    fallback: '[data-tour="files"]',
  },
  {
    title: "Editor / Agent",
    text: "Editor = browse the portfolio. Agent = ask about my experience and projects.",
    icon: VscCode,
    target: '[data-tour="mode"]',
    fallback: '[data-tour="agent"]',
  },
  {
    title: "Panel controls",
    text: "Ctrl+P jumps anywhere. Terminal and AI panel live here.",
    icon: VscTerminal,
    target: '[data-tour="panels"]',
    fallback: '[data-tour="search"], [data-tour="terminal"]',
  },
];

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.close} aria-label={label} onClick={onClick}>
      <VscClose size={16} aria-hidden="true" />
    </button>
  );
}

function CoachMark({ end }: Pick<GuideProps, "end">) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index === steps.length - 1;
  const ring = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const card = dialog.current!;
    const outline = ring.current!;
    const primary = document.querySelector<HTMLElement>(step.target);
    const alternatives = Array.from(document.querySelectorAll<HTMLElement>(step.fallback));

    function position() {
      const main = primary?.getBoundingClientRect();
      const targets = alternatives.map(el => el.getBoundingClientRect()).filter(rect => rect.width);
      const first = main?.width ? main : targets[0];
      if (!first) return;
      const right = main?.width ? main.right : targets[targets.length - 1].right;
      const left = Math.max(1, first.left - 3);
      const top = Math.max(1, first.top - 3);
      Object.assign(outline.style, {
        left: `${left}px`, top: `${top}px`,
        width: `${Math.min(innerWidth - 1, right + 3) - left}px`,
        height: `${Math.min(innerHeight - 1, first.bottom + 3) - top}px`,
      });
      const beside = index === 0 && main?.width;
      const center = (first.left + right) / 2;
      const x = beside ? left - card.offsetWidth - 14 : center - card.offsetWidth / 2;
      const y = beside ? top + 44 : first.bottom + 16;
      const cardLeft = Math.max(12, Math.min(x, innerWidth - card.offsetWidth - 12));
      card.style.left = `${cardLeft}px`;
      card.style.top = `${Math.min(y, innerHeight - card.offsetHeight - 12)}px`;
      card.dataset.side = beside ? "left" : "bottom";
      card.style.setProperty("--pointer", `${center - cardLeft}px`);
    }

    function trapTab(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const first = card.querySelector("button");
      if (!card.contains(document.activeElement) || (event.shiftKey && event.target === first)) {
        event.preventDefault();
        next.current?.focus();
      } else if (!event.shiftKey && event.target === next.current) {
        event.preventDefault();
        first?.focus();
      }
    }

    position();
    const observer = new ResizeObserver(position);
    for (const element of [card, primary, ...alternatives]) if (element) observer.observe(element);
    window.addEventListener("resize", position);
    document.addEventListener("keydown", trapTab);
    next.current?.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      document.removeEventListener("keydown", trapTab);
    };
  }, [index, step]);

  const skip = () => end("skipped");

  return (
    <>
      <div ref={ring} className={styles.ring} aria-hidden="true" />
      <div
        key={index} ref={dialog} className={styles.card} role="dialog"
        aria-labelledby="tour-heading tour-progress" aria-describedby="tour-copy"
      >
        <div className={styles.heading}>
          <step.icon size={16} aria-hidden="true" />
          <h2 id="tour-heading">{step.title}</h2>
          <span id="tour-progress">{index + 1} of {steps.length}</span>
          <CloseButton label="Close tour" onClick={skip} />
        </div>
        <p id="tour-copy">{step.text}</p>
        <div className={styles.actions}>
          <button type="button" aria-label="Skip tour" onClick={skip}>Skip</button>
          <button
            type="button" ref={next} className={styles.primary}
            aria-label={last ? "Finish tour" : "Next step"}
            onClick={() => last ? end("completed") : setIndex(index + 1)}
          >
            {last ? "Finish" : "Next"}
            {!last && <VscArrowRight size={15} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </>
  );
}

function Finish() {
  useLayoutEffect(() => {
    const links = document.querySelectorAll<HTMLElement>('.home-intro .profile-actions :is(a[href="/projects"], a[download])');
    links.forEach(link => link.classList.add(styles.highlight));
    links[0]?.focus({ preventScroll: true });
    links[0]?.parentElement?.scrollIntoView({ block: "nearest", behavior: "instant" });
    return () => links.forEach(link => link.classList.remove(styles.highlight));
  }, []);
  return null;
}

function MobileSheet({ dismiss }: { dismiss: () => void }) {
  const sheet = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const panel = sheet.current!;
    const grid = panel.closest("#tour-sheet")!.parentElement!;
    const resume = grid.querySelector(".profile-actions a[download]");
    const scroller = grid.querySelector(".profile-scroll");
    // On short screens, wait until there is room below the original Resume link.
    const fit = () => {
      const bottom = resume?.getBoundingClientRect().bottom ?? 0;
      panel.dataset.deferred = String(bottom + panel.getBoundingClientRect().height + 6 > grid.getBoundingClientRect().bottom);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(grid);
    observer.observe(panel);
    if (resume) observer.observe(resume);
    scroller?.addEventListener("scroll", fit);
    fit();
    return () => {
      observer.disconnect();
      scroller?.removeEventListener("scroll", fit);
    };
  }, []);
  return (
    <section ref={sheet} className={styles.sheet} aria-label="Portfolio shortcuts">
      <div className={styles.heading}>
        <p><strong>New here?</strong> Projects, Resume, and Contact are one tap away.</p>
        <CloseButton label="Dismiss shortcuts" onClick={dismiss} />
      </div>
      <div className={styles.actions}>
        <Link href="/projects" className={styles.primary} aria-label="Projects" onClick={dismiss}>Projects</Link>
        <a href="/Aniket_resume_updated.pdf" download="Aniket-Karmakar-Resume.pdf" aria-label="Resume download" onClick={dismiss}>Resume</a>
        <Link href="/contact" aria-label="Contact" onClick={dismiss}>Contact</Link>
      </div>
    </section>
  );
}

export default function VisitorGuide({ phase, start, end }: GuideProps) {
  const [mobile, setMobile] = useState(() => window.innerWidth < 768);
  const reduced = useReducedMotionConfig();
  useEffect(() => {
    const media = window.matchMedia("(width < 768px)");
    const update = () => setMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (phase === "completed") return <Finish />;
  const dismiss = () => end("dismissed");
  const content = (
    <div data-visitor-guide="" data-theme="gruvbox" data-reduced={!!reduced} className={styles.guide}>
      {mobile ? <MobileSheet dismiss={dismiss} /> : phase === "tour" ? <CoachMark end={end} /> : (
        <div className={styles.chip}>
          <button type="button" aria-label="New here? 20-second tour" onClick={start}>
            New here? <strong>20-second tour</strong>
          </button>
          <CloseButton label="Dismiss tour invitation" onClick={dismiss} />
        </div>
      )}
    </div>
  );
  if (!mobile) return content;
  const slot = document.getElementById("tour-sheet");
  return slot && createPortal(content, slot);
}

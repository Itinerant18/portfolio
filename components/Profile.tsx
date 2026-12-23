"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, Mail } from "lucide-react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa6";
import { contactDetails } from "@/data/content";

export function ResumeLink() {
  return <a className="profile-button" href="/Aniket_resume_updated.pdf" download="Aniket-Karmakar-Resume.pdf"><Download size={16}/>Download Resume</a>;
}

export function Actions() {
  return <div className="profile-actions">
    <Link className="profile-button primary" href="/projects">View Projects <ArrowUpRight size={17} className="cta-arrow" /></Link>
    <ResumeLink/>
    <Link className="profile-button" href="/contact"><Mail size={16}/>Contact</Link>
  </div>;
}

export function Profile({title, children, showLineNumbers = false}: {title: string; children: React.ReactNode; showLineNumbers?: boolean}) {
  const articleRef = useRef<HTMLElement>(null);
  const [lineCount, setLineCount] = useState(20);

  useEffect(() => {
    if (!showLineNumbers || !articleRef.current) return;
    const measure = () => {
      const el = articleRef.current;
      if (!el) return;
      const styles = getComputedStyle(el);
      const pad = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const innerHeight = Math.max(0, el.scrollHeight - pad);
      setLineCount(Math.max(12, Math.ceil(innerHeight / 24)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(articleRef.current);
    return () => observer.disconnect();
  }, [showLineNumbers]);

  if (showLineNumbers) {
    return (
      <div className="profile-scroll ide-scrollbar">
        <div className="profile-gutter-layout">
          <div className="line-gutter" aria-hidden="true">
            {Array.from({ length: lineCount }, (_, index) => (
              <div key={index + 1}>{index + 1}</div>
            ))}
          </div>
          <article ref={articleRef} className="profile" data-ide-editor-content="true">
            <h1>{title}</h1>{children}<Actions/>
          </article>
        </div>
      </div>
    );
  }

  return <div className="profile-scroll ide-scrollbar"><article className="profile" data-ide-editor-content="true">
    <h1>{title}</h1>{children}<Actions/>
  </article></div>;
}

export function Socials() {
  return (
    <div className="profile-social">
      <a
        href={"https://" + contactDetails.github}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 !text-[var(--fg-dim)] !no-underline hover:!text-[var(--text-primary)]"
      >
        <FaGithub size={16} aria-hidden="true" />
        <span>GitHub</span>
        <ArrowUpRight size={13} className="cta-arrow" aria-hidden="true" />
      </a>
      <a
        href={"https://" + contactDetails.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 !text-[var(--fg-dim)] !no-underline hover:!text-[var(--text-primary)]"
      >
        <FaLinkedin size={16} aria-hidden="true" />
        <span>LinkedIn</span>
        <ArrowUpRight size={13} className="cta-arrow" aria-hidden="true" />
      </a>
      <a
        href={"mailto:" + contactDetails.email}
        className="inline-flex items-center gap-1.5 !text-[var(--fg-dim)] !no-underline hover:!text-[var(--text-primary)]"
      >
        <FaEnvelope size={16} aria-hidden="true" />
        <span>{contactDetails.email}</span>
      </a>
    </div>
  );
}

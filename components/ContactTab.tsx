"use client";

import { useState, type FormEvent } from "react";
import { ResumeLink } from "./Profile";
import { contactDetails } from "@/data/content";
import { IDEButton, IDEInput, IDETextArea, SectionLabel } from "@/components/ui/Primitives";
import { 
  FaEnvelope,
  FaGithub,
  FaLinkedin,
  FaPaperPlane,
  FaPhone
} from "react-icons/fa";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { VscCheck } from "react-icons/vsc";

export default function ContactTab() {
  const [formData, setInput] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const [emailTouched, setEmailTouched] = useState(false);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

  const links = [
    {
      key: "email",
      title: "email:",
      detail: contactDetails.email,
      icon: <FaEnvelope className="text-[var(--accent)]" />,
      href: "mailto:" + contactDetails.email,
      external: false,
    },
    {
      key: "linkedin",
      title: "linkedin:",
      detail: "linkedin.com/in/itinerant018",
      icon: <FaLinkedin className="text-[var(--fg)]" />,
      href: "https://linkedin.com/in/itinerant018",
      external: true,
    },
    {
      key: "github",
      title: "github:",
      detail: "github.com/Itinerant18",
      icon: <FaGithub className="text-[var(--text-primary)]" />,
      href: "https://github.com/Itinerant18",
      external: true,
    },
    {
      key: "phone",
      title: "phone:",
      detail: contactDetails.phone,
      icon: <FaPhone className="text-[var(--green)]" />,
      href: "tel:+917602676448",
      external: false,
    }
  ];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message || !emailValid) return;

    const params = new URLSearchParams({
      subject: formData.subject || `Portfolio inquiry from ${formData.name}`,
      body: `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`,
    });

    window.location.href = `mailto:${contactDetails.email}?${params.toString().replaceAll("+", "%20")}`;
    setStatus("success");
    setTimeout(() => {
      setStatus("idle");

      setEmailTouched(false);
    }, 3000);
  };

  return (
    <div className="contact-page ide-scrollbar flex h-full w-full flex-col overflow-auto bg-[var(--bg)] p-4 pb-24 text-[var(--fg)] sm:p-6 md:p-8">
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="font-mono text-[12px] leading-4 text-[var(--fg-dim)]">
            <span className="text-[var(--syntax-punctuation)]">{"/* "}</span>
            contact.css — Kolkata, India · Open to relocate anywhere in India.
            <span className="text-[var(--syntax-punctuation)]">{" */"}</span>
          </div>
          <h1 className="font-sans text-[36px] leading-[1.15] font-bold tracking-[-0.025em] text-[var(--text-primary)]">
            Get in touch
          </h1>
          <div className="type-body text-[var(--fg)]">
            Open to full-stack roles in agentic AI and GenAI. {contactDetails.status}
            <div className="mt-4"><ResumeLink /></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          <div className="flex flex-col gap-4">
            <h2 className="flex items-center gap-3 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
              <span className="h-px w-8 bg-[var(--border)]" />
              Profiles
            </h2>
            <div className="flex flex-col gap-3">
              {links.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  className="group flex flex-row items-center rounded-[var(--r-card)] border border-[var(--border-soft)] bg-[var(--bg-soft)] p-4 hover:border-[var(--selection)] hover:bg-[var(--bg-card)]"
                >
                  <div
                    className="mr-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-card)]"
                  >
                    {link.icon}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="mb-0.5 font-mono text-[12px] leading-4 font-medium text-[var(--fg-dim)]">
                      {link.title}
                    </span>
                    <span className="truncate font-mono text-[13px] leading-5 text-[var(--fg)] group-hover:text-[var(--accent)]">
                      {link.detail}
                    </span>
                  </div>
                  {link.external ? (
                    <div className="ml-2 text-[var(--fg-dim)] group-hover:text-[var(--accent)]">
                      <FaArrowUpRightFromSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  ) : null}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="flex items-center gap-3 font-mono text-[12px] leading-4 font-medium uppercase tracking-[0.06em] text-[var(--fg-dim)]">
              <span className="h-px w-8 bg-[var(--border)]" />
              Message
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-name" className="font-mono text-[12px] leading-4 font-medium text-[var(--fg-dim)]">
                  name: <span className="text-[#d65d0e]">*</span>
                </label>
                <IDEInput
                  id="contact-name"
                  required
                  type="text"
                  value={formData.name}
                  onChange={e => setInput({...formData, name: e.target.value})}
                  placeholder="Your name"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-email" className="font-mono text-[12px] leading-4 font-medium text-[var(--fg-dim)]">
                  email: <span className="text-[#d65d0e]">*</span>
                </label>
                <IDEInput
                  id="contact-email"
                  required
                  type="email"
                  value={formData.email}
                  onBlur={() => setEmailTouched(true)}
                  onChange={e => setInput({...formData, email: e.target.value})}
                  placeholder="name@example.com"
                />
                {emailTouched && formData.email && !emailValid ? (
                  <div className="font-mono text-[12px] text-[var(--error)]">
                    Enter a valid email address.
                  </div>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-subject" className="font-mono text-[12px] leading-4 font-medium text-[var(--fg-dim)]">
                  subject:
                </label>
                <IDEInput
                  id="contact-subject"
                  type="text"
                  value={formData.subject}
                  onChange={e => setInput({...formData, subject: e.target.value})}
                  placeholder="How can I help?"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-message" className="font-mono text-[12px] leading-4 font-medium text-[var(--fg-dim)]">
                  message: <span className="text-[#d65d0e]">*</span>
                </label>
                <IDETextArea
                  id="contact-message"
                  required
                  value={formData.message}
                  onChange={e => setInput({...formData, message: e.target.value})}
                  placeholder="Tell me a bit about the project or role."
                  className="h-24"
                />
              </div>

              <IDEButton
                type="submit"
                disabled={status !== "idle" || !formData.name || !formData.email || !formData.message || !emailValid}
                variant={status === "success" ? "secondary" : "primary"}
                className="h-11 w-full"
              >
                {status === "success" ? (
                  <>
                    <VscCheck size={16} />
                    <span>Message Ready</span>
                  </>
                ) : (
                  <>
                    <FaPaperPlane size={14} />
                    <span>Open email draft</span>
                  </>
                )}
              </IDEButton>

              <div className="text-center font-mono text-[12px] text-[var(--fg-dim)]">
                Review and send your draft in your email app.
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

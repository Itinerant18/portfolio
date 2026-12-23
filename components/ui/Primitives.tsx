"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "border border-[var(--accent)] bg-[var(--accent)] text-[var(--fg-on-accent)] font-semibold hover:bg-[var(--accent-hover)] hover:border-[var(--accent-hover)]",
  secondary:
    "border border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--bg-soft)] hover:text-[var(--accent)]",
  ghost:
    "border border-[var(--border)] bg-transparent text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--bg-card)] hover:text-[var(--accent)]",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 gap-2 px-3",
  md: "h-10 gap-2 px-4",
};

interface IDEButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function IDEButton({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  type = "button",
  ...props
}: IDEButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-[var(--r-control)] font-mono text-[13px] leading-5 font-medium disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-[var(--bg-card)] disabled:text-[var(--fg-dim)] disabled:opacity-100 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

interface IDEInputProps extends ComponentPropsWithoutRef<"input"> {}

export function IDEInput({ className = "", ...props }: IDEInputProps) {
  return (
    <input
      className={`h-10 w-full rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-3 font-sans text-[14px] leading-5 text-[var(--fg)] outline-none placeholder:text-[var(--fg-dim)] focus:border-[var(--accent)] ${className}`.trim()}
      {...props}
    />
  );
}

interface IDETextAreaProps extends ComponentPropsWithoutRef<"textarea"> {}

export function IDETextArea({ className = "", ...props }: IDETextAreaProps) {
  return (
    <textarea
      className={`w-full resize-none rounded-[var(--r-control)] border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-2.5 font-sans text-[14px] leading-6 text-[var(--fg)] outline-none placeholder:text-[var(--fg-dim)] focus:border-[var(--accent)] ${className}`.trim()}
      {...props}
    />
  );
}

export function SectionLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`font-mono text-[11px] leading-4 font-medium uppercase tracking-[0.08em] text-[var(--fg-dim)] ${className}`.trim()}>
      {children}
    </div>
  );
}

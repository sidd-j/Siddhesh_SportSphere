"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

/** Email row: the address is a mailto link; the side button copies it. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div className="glass flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-white/20">
      <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
        <Mail className="size-4" aria-hidden="true" />
      </span>
      <a href={`mailto:${email}`} className="min-w-0 flex-1 rounded-md">
        <span className="block text-xs text-fg-subtle">Email</span>
        <span className="block truncate text-sm text-fg">{email}</span>
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 px-3 text-xs text-fg-muted transition-colors hover:border-white/20 hover:text-fg"
      >
        {copied ? <Check className="size-3.5 text-ok" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}

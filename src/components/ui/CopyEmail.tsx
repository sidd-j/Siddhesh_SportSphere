"use client";

import { useState } from "react";

/** Email as a large mailto link, with a copy button beside it. */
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
    <div className="mt-10">
      <p className="label text-fg-subtle">Email</p>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-3">
        <a
          href={`mailto:${email}`}
          className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 text-[clamp(1.25rem,2.4vw,1.9rem)] font-light tracking-[-0.02em] break-all text-fg transition-[background-size,color] duration-500 ease-out-expo hover:bg-[length:100%_1px] hover:text-accent"
        >
          {email}
        </a>
        <button type="button" onClick={copy} className="label bracket text-fg-muted hover:text-fg">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </div>
  );
}

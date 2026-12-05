"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/**
 * "Resume" with a role picker: there are three tailored résumés.
 * Disclosure pattern: button toggles a list of links; Esc / outside click closes.
 */
export function ResumeMenu({ className, align = "left" }: { className?: string; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className={cn("relative", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="label bracket text-fg"
      >
        Resume
        <span aria-hidden="true" className={cn("text-accent transition-transform duration-300", open && "rotate-180")}>
          ↓
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "absolute top-full z-30 mt-3 w-64 origin-top border border-white/15 bg-ink-950/95 p-1.5 backdrop-blur-xl",
              align === "right" ? "right-0" : "left-0",
            )}
          >
            <p className="label px-3 pt-2 pb-1.5 text-fg-subtle">Choose a focus</p>
            <ul>
              {site.resumes.map((r) => (
                <li key={r.file}>
                  <a
                    href={r.file}
                    download
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg focus-visible:bg-white/[0.06] focus-visible:text-fg"
                  >
                    <span className="flex-1">{r.label}</span>
                    <span className="font-mono text-[10px] text-fg-subtle">PDF</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

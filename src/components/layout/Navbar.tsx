"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { navItems, site } from "@/content/site";
import { useActiveSection } from "@/lib/useActiveSection";
import { cn } from "@/lib/cn";
import { GithubIcon, LinkedinIcon, Monogram } from "@/components/ui/icons";

const ids = navItems.map((n) => n.id);

export function Navbar() {
  const active = useActiveSection(ids);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: lock scroll, close on Escape, return focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-sm focus:text-ink-950"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "transition-[background-color,border-color] duration-500",
          scrolled || open
            ? "border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl"
            : "border-b border-transparent",
        )}
      >
        <nav
          aria-label="Primary"
          className="container-page flex h-[var(--header-h)] items-center justify-between"
        >
          <a
            href="#top"
            className="group flex items-center gap-2.5"
            aria-label={`${site.name} — back to top`}
          >
            <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-fg transition-colors group-hover:border-accent/50 group-hover:text-accent">
              <Monogram className="size-5" />
            </span>
            <span className="hidden text-sm font-medium tracking-tight sm:block">{site.name}</span>
          </a>

          <ul className="glass hidden items-center gap-0.5 rounded-full p-1 md:flex">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} className="relative">
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative z-10 block rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-300",
                      isActive ? "text-fg" : "text-fg-muted hover:text-fg",
                    )}
                  >
                    {item.label}
                  </a>
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.08]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile (opens in a new tab)"
              className="hidden size-9 place-items-center rounded-full text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg sm:grid"
            >
              <GithubIcon className="size-[18px]" />
            </a>
            <a
              href={site.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile (opens in a new tab)"
              className="hidden size-9 place-items-center rounded-full text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg sm:grid"
            >
              <LinkedinIcon className="size-[17px]" />
            </a>
            <a
              href="#contact"
              className="ml-2 hidden h-9 items-center rounded-full bg-fg px-4 text-[13px] font-medium text-ink-950 transition-colors hover:bg-white md:inline-flex"
            >
              Let&apos;s talk
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid size-10 place-items-center rounded-full text-fg md:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 top-[var(--header-h)] bottom-0 overflow-y-auto bg-ink-950/95 backdrop-blur-xl md:hidden"
          >
            <ul className="container-page flex flex-col pt-4">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-baseline justify-between border-b border-white/[0.06] py-4 text-2xl font-medium tracking-tight",
                      active === item.id ? "text-fg" : "text-fg-muted",
                    )}
                  >
                    {item.label}
                    <span className="font-mono text-xs text-fg-subtle">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="container-page mt-8 flex gap-3 pb-8">
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer"
                className="glass flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm"
              >
                <GithubIcon className="size-4" /> GitHub
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noreferrer"
                className="glass flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm"
              >
                <LinkedinIcon className="size-4" /> LinkedIn
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

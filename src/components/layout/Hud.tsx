"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/content/site";
import { zoneById, zones } from "@/components/three/zones";
import { useScramble } from "@/components/ui/Scramble";
import { ResumeMenu } from "@/components/ui/ResumeMenu";
import { useZone } from "@/lib/useZone";
import { cn } from "@/lib/cn";

const clockFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/**
 * Viewfinder-style frame over the city: name and building links on top, the open
 * building bottom left, Mumbai time bottom right. No backgrounds, so the city stays in front.
 */
export function Hud() {
  const active = useZone();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Mobile menu: close on Escape, return focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  const zone = zoneById(active);

  return (
    <header className="hud-text pointer-events-none fixed inset-0 z-50">
      <a
        href="#main"
        className="label pointer-events-auto sr-only bg-fg px-4 py-2 text-ink-950 focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* viewfinder corners */}
      <span aria-hidden="true" className="hud-corner top-3 left-3 hidden border-t border-l md:block" />
      <span aria-hidden="true" className="hud-corner top-3 right-3 hidden border-t border-r md:block" />
      <span aria-hidden="true" className="hud-corner bottom-3 left-3 hidden border-b border-l md:block" />
      <span aria-hidden="true" className="hud-corner right-3 bottom-3 hidden border-r border-b md:block" />

      {/* top row */}
      <div className="absolute inset-x-0 top-0 flex h-[var(--header-h)] items-center justify-between px-[var(--edge)]">
        <a href="#home" className="label pointer-events-auto leading-tight text-fg" aria-label={`${site.name}, back to the city`}>
          {site.name}
          <span className="block text-fg-subtle">Software / QA</span>
        </a>

        <nav aria-label="Primary" className="pointer-events-auto hidden md:block">
          <ul className="flex items-center gap-7">
            {zones.map((z) => (
              <li key={z.id}>
                <NavLink href={`#${z.id}`} label={z.label} n={z.index} active={active === z.id} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="pointer-events-auto flex items-center gap-5">
          <ResumeMenu align="right" className="hidden md:block" />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="label bracket text-fg md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* bottom left: where you are */}
      <div className="label absolute bottom-6 left-[var(--edge)] hidden items-center gap-4 text-fg-subtle md:flex">
        <span className="text-fg tabular-nums">
          {zone ? zone.index : "00"} / {String(zones.length).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px w-16 bg-white/25" />
        <span>{zone ? zone.label : "City overview"}</span>
      </div>

      {/* bottom right: camera and local time */}
      <div className="label absolute right-[var(--edge)] bottom-6 hidden items-center gap-6 text-fg-subtle md:flex">
        <CamLabel label={zone ? `${zone.label} building` : "Overview"} />
        <Clock />
      </div>

      {/* left edge: credit for the city, read bottom to top */}
      <p className="label absolute top-1/2 left-[calc(var(--edge)/2)] hidden -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-fg-subtle md:block">
        3D art by <span className="text-fg">{site.name}</span> / made in Blender
      </p>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto fixed inset-x-0 top-[var(--header-h)] bottom-0 overflow-y-auto bg-ink-950/95 backdrop-blur-md md:hidden"
          >
            <ul className="px-[var(--edge)] pt-6">
              <li className="border-b border-white/10">
                <a href="#home" onClick={() => setOpen(false)} className="flex items-baseline justify-between py-5 text-4xl font-light tracking-tight text-fg-muted uppercase">
                  City
                  <span className="label text-fg-subtle">(00)</span>
                </a>
              </li>
              {zones.map((z) => (
                <li key={z.id} className="border-b border-white/10">
                  <a
                    href={`#${z.id}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-baseline justify-between py-5 text-4xl font-light tracking-tight uppercase",
                      active === z.id ? "text-fg" : "text-fg-muted",
                    )}
                  >
                    {z.label}
                    <span className="label text-fg-subtle">({z.index})</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="label flex flex-col gap-4 px-[var(--edge)] py-8 text-fg-muted">
              {site.resumes.map((r) => (
                <a key={r.file} href={r.file} download className="bracket self-start">
                  Resume / {r.label}
                </a>
              ))}
              <p className="mt-4 text-fg-subtle">
                3D art by <span className="text-fg">{site.name}</span> / made in Blender
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function NavLink({ href, label, n, active }: { href: string; label: string; n: string; active: boolean }) {
  const { display, run } = useScramble(label, 420);
  return (
    <a
      href={href}
      onPointerEnter={run}
      onFocus={run}
      aria-current={active ? "true" : undefined}
      className={cn("label flex items-baseline gap-1.5 transition-colors", active ? "text-fg" : "text-fg-muted hover:text-fg")}
    >
      <span className={cn("text-[9px]", active ? "text-accent" : "text-fg-subtle")}>{n}</span>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{display}</span>
    </a>
  );
}

function CamLabel({ label }: { label: string }) {
  const { display, run } = useScramble(label, 500);
  useEffect(run, [run]);
  return (
    <span>
      Cam <span className="text-fg">{display}</span>
    </span>
  );
}

function Clock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(clockFmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span>
      Mumbai <span className="text-fg tabular-nums">{now ?? "--:--:--"}</span> IST
    </span>
  );
}

"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { projects, type Project } from "@/content/portfolio";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { ProjectDialog } from "@/components/ui/ProjectDialog";
import { useScramble } from "@/components/ui/Scramble";

export function Projects() {
  const [active, setActive] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  const openProject = useCallback((p: Project, trigger: HTMLButtonElement) => {
    lastTrigger.current = trigger;
    setActive(p);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    lastTrigger.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <h2 className="panel-title">Designed, built and put through their paces.</h2>
      <p className="mt-5 text-[15px] leading-relaxed text-fg-muted">
        Mobile apps, backends, a game and a computer-vision model. Open any project for the architecture and stack.
      </p>

      <ul className="mt-10 border-t border-white/15">
        {projects.map((p, i) => (
          <ProjectRow key={p.id} project={p} index={i} onOpen={openProject} />
        ))}
      </ul>

      <ProjectDialog project={active} open={open} onClose={close} />
    </>
  );
}

function ProjectRow({ project: p, index, onOpen }: { project: Project; index: number; onOpen: (p: Project, el: HTMLButtonElement) => void }) {
  const { display, run } = useScramble(p.name.toUpperCase(), 550);

  return (
    <li className="border-b border-white/15">
      <button
        type="button"
        onClick={(e) => onOpen(p, e.currentTarget)}
        onPointerEnter={run}
        onFocus={run}
        aria-haspopup="dialog"
        className="group grid w-full grid-cols-[5.5rem_1fr] items-center gap-5 py-5 text-left sm:grid-cols-[8.5rem_1fr]"
      >
        <span className="relative aspect-[16/10] overflow-hidden border border-white/15 bg-ink-900">
          {p.scene ? (
            <Image src={p.scene.poster} alt="" fill sizes="136px" className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105" />
          ) : (
            <ProjectVisual project={p} sizes="136px" />
          )}
        </span>
        <span className="min-w-0">
          <span className="label flex justify-between gap-4 text-fg-subtle">
            <span>
              <span className="text-accent">{String(index + 1).padStart(2, "0")}</span> {p.category}
            </span>
            <span className="hidden shrink-0 transition-colors group-hover:text-accent sm:inline">
              {p.scene ? "3D / " : ""}Open <span aria-hidden="true">↗</span>
            </span>
          </span>
          <span className="sr-only">{p.name}</span>
          <span aria-hidden="true" className="mt-2 block text-2xl leading-none font-light tracking-[-0.03em] break-words sm:text-[1.75rem]">
            {display}
          </span>
          <span className="mt-1.5 block text-sm text-fg-muted">{p.tagline}</span>
        </span>
      </button>
    </li>
  );
}

"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Lock } from "lucide-react";
import { projects, type Project } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectVisual } from "@/components/ui/ProjectVisual";
import { ProjectDialog } from "@/components/ui/ProjectDialog";
import { GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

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
    <section id="projects" aria-labelledby="projects-title" className="relative py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="container-page">
        <SectionHeading
          id="projects-title"
          index="03"
          eyebrow="Featured Projects"
          title="Things I've designed, built and put through their paces."
          lede="Mobile apps, backends, a game and a computer-vision model. Open any card for the architecture and stack."
        />

        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {projects.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
              data-reveal
              className={cn(p.featured ? "lg:col-span-3" : "lg:col-span-2", i === projects.length - 1 && "md:col-span-2 lg:col-span-2")}
            >
              <ProjectCard project={p} onOpen={openProject} />
            </motion.li>
          ))}
        </ul>
      </div>

      <ProjectDialog project={active} open={open} onClose={close} />
    </section>
  );
}

function ProjectCard({ project: p, onOpen }: { project: Project; onOpen: (p: Project, el: HTMLButtonElement) => void }) {
  const ref = useRef<HTMLElement>(null);

  return (
    <article
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
        ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="group spotlight glass relative flex h-full flex-col overflow-hidden rounded-3xl transition-transform duration-500 ease-out-expo hover:-translate-y-1"
    >
      <div className={cn("relative overflow-hidden border-b border-white/[0.06]", p.featured ? "aspect-[16/10]" : "aspect-[16/11]")}>
        <ProjectVisual
          project={p}
          sizes={p.featured ? "(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"}
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] tracking-[0.14em] text-fg-subtle uppercase">{p.category}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">
          {p.name}
          <span className="mt-0.5 block text-sm font-normal tracking-normal text-fg-muted">{p.tagline}</span>
        </h3>
        <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-fg-muted">{p.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tech stack">
          {p.stack.map((t) => (
            <li key={t} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11.5px] text-fg-muted">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          {/* Stretched button: the whole card opens the details, links sit above it. */}
          <button
            type="button"
            onClick={(e) => onOpen(p, e.currentTarget)}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-fg after:absolute after:inset-0 after:z-[2] after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            View details
            <ArrowUpRight className="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            <span className="sr-only">for {p.name}</span>
          </button>

          <div className="relative z-[3] flex items-center gap-1">
            {p.github && (
              <a href={p.github} target="_blank" rel="noreferrer" aria-label={`${p.name} source on GitHub`} className="grid size-9 place-items-center rounded-full text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg">
                <GithubIcon className="size-4" />
              </a>
            )}
            {p.demo && (
              <a href={p.demo} target="_blank" rel="noreferrer" aria-label={`${p.name} live demo`} className="grid size-9 place-items-center rounded-full text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg">
                <ArrowUpRight className="size-4" />
              </a>
            )}
            {!p.github && !p.demo && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-subtle">
                <Lock className="size-3" aria-hidden="true" /> Private source
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

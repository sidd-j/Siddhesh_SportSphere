"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Lock, X } from "lucide-react";
import type { Project } from "@/content/portfolio";
import { ProjectVisual } from "./ProjectVisual";
import { GithubIcon } from "./icons";
import { buttonClass } from "@/lib/ui";
import { cn } from "@/lib/cn";

type Props = { project: Project | null; open: boolean; onClose: () => void };

/**
 * Project details in a native <dialog>: focus is trapped, Esc closes and the page
 * behind becomes inert — all handled by the browser.
 */
export function ProjectDialog({ project, open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // click on the backdrop (the dialog element itself, outside its panel) closes
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="project-dialog m-auto max-h-[calc(100dvh-2rem)] w-[min(60rem,calc(100%-1.5rem))] max-w-none overflow-hidden rounded-3xl border border-white/10 bg-ink-900 p-0 text-fg shadow-2xl shadow-black/70 backdrop:bg-transparent"
    >
      {project && <DialogBody key={project.id} project={project} onClose={onClose} />}
    </dialog>
  );
}

function DialogBody({ project: p, onClose }: { project: Project; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const gallery = p.gallery ?? [];
  const current = gallery[index];
  const contain = p.visual.kind === "screens";

  return (
    <>
    <button
      type="button"
      onClick={onClose}
      aria-label="Close project details"
      className="absolute top-4 right-4 z-20 grid size-10 place-items-center rounded-full border border-white/10 bg-ink-950/70 text-fg backdrop-blur-md transition-colors hover:bg-ink-800"
    >
      <X className="size-5" aria-hidden="true" />
    </button>
    <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain">
      {/* Media */}
      <div className="relative aspect-[16/9] border-b border-white/[0.06] bg-ink-950">
        {current ? (
          <Image
            src={current.image}
            alt={current.alt}
            fill
            sizes="(min-width: 1024px) 960px, 100vw"
            placeholder="blur"
            className={cn(contain ? "object-contain p-6 md:p-10" : "object-cover")}
          />
        ) : (
          <ProjectVisual project={p} sizes="(min-width: 1024px) 960px, 100vw" />
        )}
      </div>

      {gallery.length > 1 && (
        <div className="flex gap-2 overflow-x-auto border-b border-white/[0.06] px-6 py-3 md:px-10" role="group" aria-label="Screenshots">
          {gallery.map((g, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${gallery.length}`}
              aria-pressed={i === index}
              className={cn(
                "relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-[border-color,opacity]",
                i === index ? "border-accent opacity-100" : "border-white/10 opacity-60 hover:opacity-100",
              )}
            >
              <Image src={g.image} alt="" fill sizes="96px" className={cn(contain ? "object-contain bg-ink-950 p-1" : "object-cover")} />
            </button>
          ))}
        </div>
      )}

      {/* Body */}
      <div className="grid gap-10 p-6 md:grid-cols-[1fr_16rem] md:p-10">
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-fg-subtle uppercase">{p.category}</p>
          <h2 id="project-dialog-title" className="mt-2 text-3xl font-semibold tracking-[-0.03em]">
            {p.name}
          </h2>
          <p className="mt-1 text-fg-muted">{p.tagline}</p>
          <p className="mt-6 leading-relaxed text-pretty text-fg-muted">{p.summary}</p>

          <h3 className="mt-8 font-mono text-[11px] tracking-[0.14em] text-fg-subtle uppercase">Highlights</h3>
          <ul className="mt-4 space-y-3">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[15px] leading-relaxed text-fg-muted">
                <Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        <aside className="space-y-8">
          <div>
            <h3 className="font-mono text-[11px] tracking-[0.14em] text-fg-subtle uppercase">Stack</h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {p.stack.map((t) => (
                <li key={t} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-xs text-fg-muted">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] tracking-[0.14em] text-fg-subtle uppercase">Links</h3>
            <div className="mt-3 flex flex-col gap-2">
              {p.github && (
                <a href={p.github} target="_blank" rel="noreferrer" className={buttonClass("secondary", "justify-start")}>
                  <GithubIcon className="size-4" /> Source on GitHub
                  <ArrowUpRight className="ml-auto size-4 text-fg-subtle" aria-hidden="true" />
                </a>
              )}
              {p.demo && (
                <a href={p.demo} target="_blank" rel="noreferrer" className={buttonClass("secondary", "justify-start")}>
                  Live demo
                  <ArrowUpRight className="ml-auto size-4 text-fg-subtle" aria-hidden="true" />
                </a>
              )}
              {!p.github && !p.demo && (
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-fg-muted">
                  <p className="flex items-center gap-2 font-medium text-fg">
                    <Lock className="size-3.5 text-fg-subtle" aria-hidden="true" /> No public repo or demo yet
                  </p>
                  <p className="mt-1.5">The code is private. Happy to walk you through it on a call.</p>
                  <a
                    href="#contact"
                    onClick={onClose}
                    className="mt-3 inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline"
                  >
                    Request a walkthrough <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
    </>
  );
}

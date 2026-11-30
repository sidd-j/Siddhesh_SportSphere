"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { experience } from "@/content/portfolio";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { cn } from "@/lib/cn";

export function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="container-page">
        <SectionHeading
          id="experience-title"
          index="02"
          eyebrow="Experience"
          title="Where I've built, shipped and tested."
        />

        <ol ref={listRef} className="relative">
          {/* rail + scroll-linked fill */}
          <div aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-white/[0.08] md:left-[calc(12rem+7px)]">
            <motion.div
              style={{ scaleY: progress }}
              className="absolute inset-0 origin-top bg-gradient-to-b from-accent via-accent to-violet"
            />
          </div>

          {experience.map((job, i) => (
            <li key={job.company} className="relative grid gap-4 pb-12 pl-10 last:pb-0 md:grid-cols-[12rem_1fr] md:gap-0 md:pl-0">
              {/* node */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1.5 left-0 grid size-[15px] place-items-center rounded-full border bg-ink-950 md:left-[12rem]",
                  job.current ? "border-accent" : "border-white/25",
                )}
              >
                <span className={cn("size-[5px] rounded-full", job.current ? "bg-accent" : "bg-white/40")} />
                {job.current && (
                  <span className="absolute inset-0 animate-ping rounded-full border border-accent/60 motion-reduce:animate-none" />
                )}
              </span>

              <Reveal delay={0.05} className="md:pt-0.5 md:pr-8 md:text-right">
                <p className="font-mono text-xs tracking-[0.06em] whitespace-nowrap text-fg-subtle uppercase">{job.period}</p>
                {job.current && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/[0.08] px-2.5 py-0.5 font-mono text-[11px] text-accent">
                    Current
                  </p>
                )}
              </Reveal>

              <Reveal delay={0.1 + i * 0.02} className="md:pl-10">
                <SpotlightCard className="p-6 md:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-xl font-semibold tracking-tight">{job.company}</h3>
                    <p className="text-sm text-accent">{job.role}</p>
                  </div>
                  <ul className="mt-5 space-y-2.5">
                    {job.points.map((p) => (
                      <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-fg-muted">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-fg-subtle" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies and platforms">
                    {job.tags.map((t) => (
                      <li key={t} className="rounded-md bg-white/[0.04] px-2 py-0.5 font-mono text-[11.5px] text-fg-subtle">
                        {t}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, Mail, MoveHorizontal } from "lucide-react";

import { site } from "@/content/site";
import { buttonClass } from "@/lib/ui";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";
import { ResumeMenu } from "@/components/ui/ResumeMenu";
import { RoleCycler } from "@/components/ui/RoleCycler";

/** Stagger index for the CSS entrance (globals.css → .hero-in). */
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/*
 * The 3D island (IslandStage) is fixed behind the page. This section is click-through
 * everywhere except the copy column, so the island can be dragged directly.
 */
export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="world-hero pointer-events-none relative isolate flex min-h-[100svh] flex-col"
    >
      <div aria-hidden="true" className="hero-horizon absolute inset-0 -z-10" />

      <div className="container-page flex flex-1 flex-col justify-end pt-[42svh] pb-16 md:justify-center md:pt-[calc(var(--header-h)+3rem)] md:pb-28">
        <div className="pointer-events-auto max-w-[40rem]">
          <p style={d(0)} className="hero-in mb-7 flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok/60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-ok" />
            </span>
            Open to opportunities · {site.location}
          </p>

          <h1
            id="hero-title"
            style={d(1)}
            className="hero-in text-[clamp(3.4rem,8vw,7.25rem)] leading-[0.86] font-semibold tracking-[-0.065em] text-fg"
          >
            SIDDHESH
            <span className="block text-fg-muted">JADHAV</span>
          </h1>

          <p style={d(2)} className="hero-in mt-7 font-mono text-[11px] tracking-[0.16em] text-fg-subtle uppercase sm:text-xs">
            {site.headline}
          </p>

          <p style={d(3)} className="hero-in mt-3 text-xl font-medium tracking-tight sm:text-2xl md:text-[1.7rem]">
            <span className="mr-2 text-fg-subtle">I&apos;m a</span>
            <RoleCycler roles={site.roles} />
          </p>

          <blockquote style={d(4)} className="hero-in mt-8 max-w-lg border-l border-accent/70 pl-5">
            <p className="text-lg leading-relaxed text-pretty text-fg md:text-xl">&ldquo;{site.tagline}&rdquo;</p>
          </blockquote>

          <p style={d(5)} className="hero-in mt-5 max-w-xl leading-relaxed text-pretty text-fg-muted">
            {site.intro}
          </p>

          <div style={d(6)} className="hero-in relative z-20 mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a href="#projects" className={buttonClass("primary")}>
              View Projects
              <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden="true" />
            </a>
            <ResumeMenu />
            <a href="#contact" className={buttonClass("ghost")}>
              <Mail className="size-4" aria-hidden="true" /> Contact Me
            </a>
          </div>

          <div style={d(7)} className="hero-in mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg-subtle">
            <a href={site.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-fg">
              <GithubIcon className="size-4" /> {site.githubHandle}
              <span className="sr-only">on GitHub (opens in a new tab)</span>
            </a>
            <span aria-hidden="true" className="h-4 w-px bg-white/15" />
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-fg">
              <LinkedinIcon className="size-4" /> LinkedIn
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom strip: scroll cue + island hint and credit */}
      <div className="container-page absolute inset-x-0 bottom-7 hidden items-end justify-between gap-6 md:flex">
        <a
          href="#about"
          style={d(8)}
          className="hero-in pointer-events-auto inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-fg-subtle uppercase transition-colors hover:text-fg"
        >
          Begin the walk <ArrowDown className="size-3.5 animate-bounce motion-reduce:animate-none" aria-hidden="true" />
        </a>
        <div style={d(8)} className="hero-in text-right">
          <p className="flex items-center justify-end gap-2 font-mono text-[10px] tracking-[0.18em] text-fg-muted uppercase">
            <MoveHorizontal className="size-3.5 text-accent" aria-hidden="true" /> Drag the island · scroll to walk around it
          </p>
          <p className="mt-1.5 text-[11px] text-fg-subtle">
            3D model: &ldquo;Gull Watch&rdquo;, Sea of Pirates island pack (third-party asset)
          </p>
        </div>
      </div>
    </section>
  );
}

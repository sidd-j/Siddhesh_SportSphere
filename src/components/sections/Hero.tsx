import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { zones } from "@/components/three/zones";
import { RoleTicker } from "@/components/ui/RoleTicker";

/** Stagger index for the CSS entrance (globals.css, .hero-in). */
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/**
 * Home: a small caption over the city. The buildings do the talking; this names the site
 * and lists the buildings for anyone who would rather not hunt for them.
 */
export function Intro() {
  return (
    <div className="hud-text pointer-events-none fixed inset-x-0 bottom-0 z-10 px-[var(--edge)] pb-8 md:bottom-12 md:pb-6">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p style={d(0)} className="hero-in label text-accent">
            Portfolio {new Date().getFullYear()} / Open to work
          </p>
          <h1
            id="hero-title"
            style={d(1)}
            className="hero-in mt-4 text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.85] font-light tracking-[-0.055em] text-fg uppercase"
          >
            {site.name}
          </h1>
          <div style={d(2)} className="hero-in mt-5">
            <RoleTicker roles={site.roles} />
          </div>
        </div>

        <nav style={d(3)} aria-label="Buildings" className="hero-in pointer-events-auto">
          <p className="label text-fg-subtle">
            <span className="hidden md:inline">Click a building, or pick one</span>
            <span className="md:hidden">Tap a building, or pick one</span>
          </p>
          <ul className="label mt-3 grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-1">
            {zones.map((z) => (
              <li key={z.id}>
                <a href={`#${z.id}`} className="bracket text-fg">
                  <span className="text-accent">{z.index}</span> {z.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

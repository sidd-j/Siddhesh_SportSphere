import { site } from "@/content/site";

/**
 * First-visit intro: a counter runs to 100 and the screen wipes away.
 * Pure CSS (globals.css, .site-loader), so it can never trap the page.
 */
export function Loader() {
  return (
    <div className="site-loader" aria-hidden="true">
      <div className="label absolute top-6 left-[var(--edge)] text-fg-subtle">
        {site.name}
        <span className="block">Portfolio / {new Date().getFullYear()}</span>
      </div>
      <div className="label absolute top-6 right-[var(--edge)] text-right text-fg-subtle">
        Mumbai, IN
        <span className="block">19.07°N 72.88°E</span>
      </div>
      <div className="absolute inset-x-[var(--edge)] bottom-8">
        <div className="flex items-end justify-between">
          <span className="loader-count text-[clamp(5rem,18vw,15rem)] leading-[0.8] font-light tracking-[-0.06em] text-fg tabular-nums" />
          <span className="label pb-2 text-fg-subtle">Loading city</span>
        </div>
        <div className="mt-6 h-px w-full bg-white/10">
          <div className="loader-bar h-full w-full bg-accent" />
        </div>
      </div>
    </div>
  );
}

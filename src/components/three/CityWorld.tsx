"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import poster from "@/assets/projects/sportsphere-city.webp";
import type { AnchorFn, Pointer } from "./CityWorldCanvas";
import { SceneBoundary, hasWebGL, useMediaQuery } from "./support";
import { zoneById, zones, type ZoneId } from "./zones";
import { useScramble } from "@/components/ui/Scramble";
import { closeZone, openZone, useZone } from "@/lib/useZone";
import { cn } from "@/lib/cn";

// three.js and the 4 MB city load on the client only.
const CityWorldCanvas = dynamic(() => import("./CityWorldCanvas"), { ssr: false });

type Props = {
  /** Shown over the city while no building is open. */
  intro: ReactNode;
  /** One panel per building. */
  panels: Record<ZoneId, ReactNode>;
};

/**
 * The whole site: the city in the foreground, one building per section. Clicking a building
 * (or a menu link) flies the camera to it and opens its section on a billboard-style panel.
 */
export function CityWorld({ intro, panels }: Props) {
  const active = useZone();
  const [hovered, setHovered] = useState<ZoneId | null>(null);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [noGL, setNoGL] = useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const compact = useMediaQuery("(max-width: 767px)");
  const pointerRef = useRef<Pointer>({ x: 0, y: 0 });
  const kickRef = useRef<(() => void) | null>(null);
  const anchorRef = useRef<AnchorFn | null>(null);
  const resetRef = useRef<(() => void) | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (hasWebGL()) setMount(true);
      else setNoGL(true);
    }, 200);
    return () => window.clearTimeout(id);
  }, []);

  // Pointer: parallax for the camera, position for the hover tag.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      tipRef.current?.style.setProperty("translate", `${e.clientX + 18}px ${e.clientY + 18}px`);
      kickRef.current?.();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Esc goes back to the city (the project dialog handles its own Esc first).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]") && zoneById(window.location.hash.slice(1))) closeZone();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
  }, [hovered]);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setNoGL(true), []);
  const onSelect = useCallback((id: ZoneId) => openZone(id), []);
  const hoveredZone = zoneById(hovered);

  return (
    <>
      <div aria-hidden="true" className="world">
        {noGL && <Image src={poster} alt="" fill sizes="100vw" preload className="object-cover object-[60%_50%] opacity-70" />}
        {mount && !noGL && (
          <div className={cn("absolute inset-0 transition-opacity duration-[1400ms]", ready ? "opacity-100" : "opacity-0")}>
            <SceneBoundary onFail={onFail}>
              <CityWorldCanvas
                active={active}
                hovered={hovered}
                onHover={setHovered}
                onSelect={onSelect}
                pointerRef={pointerRef}
                kickRef={kickRef}
                anchorRef={anchorRef}
                resetRef={resetRef}
                compact={compact}
                reducedMotion={reduced}
                onReady={onReady}
              />
            </SceneBoundary>
          </div>
        )}
        <p
          className={cn(
            "label absolute top-1/2 left-1/2 -translate-x-1/2 text-fg-subtle transition-opacity duration-700",
            mount && !ready && !noGL ? "opacity-100" : "opacity-0",
          )}
        >
          Loading city<span className="blink">_</span>
        </p>
      </div>

      {/* hover tag that follows the cursor */}
      <div
        ref={tipRef}
        aria-hidden="true"
        className={cn(
          "label hud-text pointer-events-none fixed top-0 left-0 z-40 hidden whitespace-nowrap text-fg transition-opacity duration-200 [@media(hover:hover)_and_(pointer:fine)]:block",
          hoveredZone && hoveredZone.id !== active ? "opacity-100" : "opacity-0",
        )}
      >
        <span className="text-accent">({hoveredZone?.index})</span> {hoveredZone?.label}{" "}
        <span className="text-fg-subtle">[ open ]</span>
      </div>

      <div className={cn("transition-opacity duration-500", active ? "pointer-events-none opacity-0" : "opacity-100")} aria-hidden={active ? true : undefined}>
        {intro}
      </div>

      {/* how to move around, while the city is free to explore (desktop) */}
      <div
        className={cn(
          "label hud-text fixed bottom-6 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-5 whitespace-nowrap text-fg-subtle transition-opacity duration-500 md:flex",
          ready && !active ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!ready || active ? true : undefined}
      >
        <span>
          <span className="text-fg">Drag</span> rotate
        </span>
        <span>
          <span className="text-fg">Right-drag</span> pan
        </span>
        <span>
          <span className="text-fg">Scroll</span> zoom
        </span>
        <button type="button" onClick={() => resetRef.current?.()} className="bracket text-fg-muted hover:text-fg">
          Reset view
        </button>
      </div>

      <Leader active={active} anchorRef={anchorRef} kickRef={kickRef} />

      {zones.map((z) => (
        <Panel key={z.id} id={z.id} index={z.index} label={z.label} open={active === z.id}>
          {panels[z.id]}
        </Panel>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */

function Panel({ id, index, label, open, children }: { id: ZoneId; index: string; label: string; open: boolean; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { display, run } = useScramble(label.toUpperCase(), 520);

  useEffect(() => {
    if (!open) return;
    run();
    ref.current?.focus({ preventScroll: true });
    ref.current?.querySelector(".panel-body")?.scrollTo({ top: 0 });
  }, [open, run]);

  return (
    <section
      ref={ref}
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      data-open={open}
      inert={!open}
      className="panel outline-none"
    >
      <header className="panel-head">
        <p className="label flex items-center gap-3">
          <span className="text-accent">({index})</span>
          <span id={`${id}-title`} className="text-fg">
            <span className="sr-only">{label}</span>
            <span aria-hidden="true">{display}</span>
          </span>
        </p>
        <a href="#home" className="label bracket text-fg-muted hover:text-fg">
          Back to city
        </a>
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}

/** A thin line from the open building's billboard to its panel (desktop). */
function Leader({
  active,
  anchorRef,
  kickRef,
}: {
  active: ZoneId | null;
  anchorRef: React.MutableRefObject<AnchorFn | null>;
  kickRef: React.MutableRefObject<(() => void) | null>;
}) {
  const line = useRef<SVGLineElement>(null);
  const dot = useRef<SVGRectElement>(null);

  useEffect(() => {
    anchorRef.current = (x, y) => {
      const panel = active ? document.getElementById(active) : null;
      if (!panel || !line.current || !dot.current) return;
      const r = panel.getBoundingClientRect();
      line.current.setAttribute("x1", String(x));
      line.current.setAttribute("y1", String(y));
      line.current.setAttribute("x2", String(r.left));
      line.current.setAttribute("y2", String(r.top + 28));
      dot.current.setAttribute("x", String(x - 3));
      dot.current.setAttribute("y", String(y - 3));
    };
    kickRef.current?.();
    return () => {
      anchorRef.current = null;
    };
  }, [active, anchorRef, kickRef]);

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-20 hidden size-full transition-opacity duration-700 md:block",
        active ? "opacity-100 delay-500" : "opacity-0",
      )}
    >
      <line ref={line} stroke="var(--color-accent)" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3 4" />
      <rect ref={dot} width="6" height="6" fill="var(--color-accent)" />
    </svg>
  );
}

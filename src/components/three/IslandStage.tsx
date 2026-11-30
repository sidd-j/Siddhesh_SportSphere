"use client";

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Interaction, SceneState } from "./IslandCanvas";
import { cn } from "@/lib/cn";

// three.js + the model load on the client only, after first paint.
const IslandCanvas = dynamic(() => import("./IslandCanvas"), { ssr: false });

/** If WebGL is unavailable or the model fails, render nothing — the page still works. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[world] 3D scene disabled:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Persistent island world, fixed behind the whole page.
 * - Full strength in the hero, recedes behind the content sections, partly returns at Contact.
 * - Renders continuously only while the hero is on screen or the page is scrolling.
 */
export function IslandStage({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const interaction = useRef<Interaction>({ px: 0, py: 0, dragTotal: 0, dragging: false });
  const scene = useRef<SceneState>({ progress: 0 });
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState(true);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const compact = useMediaQuery("(max-width: 767px)");

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (hasWebGL()) setMount(true);
    }, 200);
    return () => window.clearTimeout(id);
  }, []);

  // Scroll drives: story progress (camera), stage opacity (CSS var) and whether we render every frame.
  useEffect(() => {
    let idle = 0;
    let isLive = true;
    let hidden = document.visibilityState !== "visible";
    const setLiveIfChanged = (v: boolean) => {
      if (v !== isLive) {
        isLive = v;
        setLive(v);
      }
    };

    const update = () => {
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const y = window.scrollY;
      scene.current.progress = clamp01(y / max);

      const pastHero = clamp01(y / (vh * 0.85));
      const atEnd = clamp01((y - (max - vh * 0.9)) / (vh * 0.9));
      const opacity = 1 - pastHero * 0.82 + atEnd * 0.32;
      wrap.current?.style.setProperty("--world-o", opacity.toFixed(3));
      return y < vh * 0.9;
    };

    const onScroll = () => {
      update();
      if (hidden) return;
      setLiveIfChanged(true);
      window.clearTimeout(idle);
      // keep animating ~1.2 s after scrolling stops so the camera can settle
      idle = window.setTimeout(() => setLiveIfChanged(update() && !hidden), 1200);
    };
    const onVisibility = () => {
      hidden = document.visibilityState !== "visible";
      setLiveIfChanged(!hidden && update());
    };

    setLiveIfChanged(update());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Small pointer parallax.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      interaction.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      interaction.current.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Drag to spin (horizontal only, so vertical touch scrolling still works).
  const lastX = useRef(0);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    interaction.current.dragging = true;
    lastX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    setLive(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interaction.current.dragging) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    interaction.current.dragTotal += dx * 0.006;
  };
  const endDrag = () => {
    interaction.current.dragging = false;
  };
  const onReady = useCallback(() => setReady(true), []);

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={cn("world-stage select-none touch-pan-y", className)}
    >
      <div className="world-glow pointer-events-none absolute inset-0" />
      {mount && (
        <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
          <SceneBoundary>
            <IslandCanvas
              interaction={interaction}
              scene={scene}
              live={live}
              reducedMotion={reduced}
              compact={compact}
              onReady={onReady}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}

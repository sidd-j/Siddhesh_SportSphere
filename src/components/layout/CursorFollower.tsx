"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop-only trailing ring. The native cursor stays visible (accessibility);
 * the ring eases behind it and expands over interactive elements.
 */
export function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let raf = 0;
    let visible = false;

    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        x = tx;
        y = ty;
        el.dataset.visible = "true";
      }
      const target = e.target as Element | null;
      el.dataset.hover = target?.closest(
        "a, button, [role='button'], input, textarea, select, label",
      )
        ? "true"
        : "false";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      visible = false;
      el.dataset.visible = "false";
    };
    const onDown = () => {
      el.dataset.down = "true";
    };
    const onUp = () => {
      el.dataset.down = "false";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-visible="false"
      className="pointer-events-none fixed top-0 left-0 z-[60] hidden size-8 rounded-full border border-accent/50 opacity-0 transition-[width,height,opacity,background-color,border-color] duration-300 ease-out-expo data-[down=true]:size-6 data-[hover=true]:size-12 data-[hover=true]:border-accent/30 data-[hover=true]:bg-accent/[0.08] data-[visible=true]:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:block"
    />
  );
}

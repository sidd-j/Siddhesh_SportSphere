"use client";

import { useCallback, useEffect, useRef, useState, type ElementType } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>[]";
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

function reduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Decodes `text` from random glyphs, left to right. Returns the string to show and a
 * function that runs the effect. Spaces and punctuation stay put so words keep their shape.
 */
export function useScramble(text: string, duration = 700) {
  const [display, setDisplay] = useState(text);
  const frame = useRef(0);

  const run = useCallback(() => {
    if (reduced()) return;
    cancelAnimationFrame(frame.current);
    const chars = [...text];
    const n = chars.length;
    const reveal = chars.map((_, i) => (i / Math.max(1, n)) * duration * 0.7 + Math.random() * duration * 0.3);
    const start = performance.now();
    let lastSwap = 0;
    let noise = chars.map(pick);

    const tick = (now: number) => {
      const t = now - start;
      if (now - lastSwap > 45) {
        noise = chars.map(pick);
        lastSwap = now;
      }
      let done = true;
      const out = chars.map((c, i) => {
        if (t >= reveal[i] || !/[a-z0-9]/i.test(c)) return c;
        done = false;
        return noise[i];
      });
      setDisplay(out.join(""));
      if (!done) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [text, duration]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return { display, run };
}

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** "view": once when scrolled into view. "mount": once on load, after `delay` ms. */
  trigger?: "view" | "mount";
  delay?: number;
  duration?: number;
  /** Also re-run on hover. */
  hover?: boolean;
};

/** Text that decodes itself. Screen readers get the plain text, never the noise. */
export function Scramble({ text, as: Tag = "span", className, id, trigger = "view", delay = 0, duration, hover }: Props) {
  const { display, run } = useScramble(text, duration);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (trigger === "mount") {
      const skip = document.documentElement.classList.contains("no-loader");
      const id = window.setTimeout(run, skip ? delay : delay + 1250);
      return () => window.clearTimeout(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          window.setTimeout(run, delay);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [run, trigger, delay]);

  return (
    <Tag ref={ref} id={id} className={className} onPointerEnter={hover ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </Tag>
  );
}

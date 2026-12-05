"use client";

import { useEffect, useState } from "react";
import { useScramble } from "./Scramble";

/** "> QA AUTOMATION ENGINEER_" cycling through roles, each decoded in place. */
export function RoleTicker({ roles, interval = 2800 }: { roles: readonly string[]; interval?: number }) {
  const [i, setI] = useState(0);
  const { display, run } = useScramble(roles[i], 600);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % roles.length), interval);
    return () => window.clearInterval(id);
  }, [roles.length, interval]);

  // Decode whenever the role changes.
  useEffect(run, [run]);

  return (
    <p className="label text-fg">
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden="true">
        <span className="text-accent">&gt; </span>
        {display}
        <span className="blink text-accent">_</span>
      </span>
    </p>
  );
}

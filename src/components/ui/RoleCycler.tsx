"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/** Cycles through roles with a vertical slide. Screen readers get the full list once. */
export function RoleCycler({ roles, interval = 2600 }: { roles: readonly string[]; interval?: number }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % roles.length), interval);
    return () => window.clearInterval(id);
  }, [roles.length, interval, reduce]);

  return (
    <span className="inline-flex items-baseline">
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden="true" className="relative inline-grid [clip-path:inset(0_-1em)]">
        {/* Invisible sizers keep width stable; every role shares one grid cell, so enter/exit overlap without layout shift */}
        {roles.map((r) => (
          <span key={r} className="invisible col-start-1 row-start-1 pr-2 whitespace-nowrap">
            {r}
          </span>
        ))}
        <AnimatePresence initial={false}>
          <motion.span
            key={roles[i]}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="col-start-1 row-start-1 whitespace-nowrap"
          >
            <span className="text-gradient">{roles[i]}</span>
            <span className="caret ml-1 inline-block h-[0.95em] w-[2px] translate-y-[0.12em] bg-accent" />
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

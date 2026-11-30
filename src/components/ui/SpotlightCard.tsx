"use client";

import { useCallback, type HTMLAttributes, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

/** Card whose border and surface glow follow the cursor (CSS in globals: `spotlight`). */
export function SpotlightCard({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div
      onPointerMove={onPointerMove}
      className={cn("spotlight glass rounded-2xl", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

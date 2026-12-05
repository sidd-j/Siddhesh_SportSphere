"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box } from "lucide-react";
import type { ProjectScene } from "@/content/portfolio";
import { SceneBoundary, hasWebGL, useMediaQuery } from "./support";
import { buttonClass } from "@/lib/ui";
import { cn } from "@/lib/cn";

// three.js and the 4 MB model are only fetched once someone asks for them.
const CityCanvas = dynamic(() => import("./CityCanvas"), { ssr: false });

/** Still image of the city that turns into a live 3D scene on request. Small screens keep the still. */
export function CityStage({ scene }: { scene: ProjectScene }) {
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const roomy = useMediaQuery("(min-width: 768px)");
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setUnsupported(true), []);

  const start = () => {
    if (hasWebGL()) setStarted(true);
    else setUnsupported(true);
  };

  const live = started && roomy && !unsupported;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <Image
        src={scene.poster}
        alt={scene.alt}
        fill
        sizes="(min-width: 1024px) 960px, 100vw"
        placeholder="blur"
        className={cn("object-cover transition-opacity duration-700", live && ready && "opacity-0")}
      />

      {live && (
        <div
          role="img"
          aria-label={`Interactive 3D view. ${scene.alt}`}
          className={cn("absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing", ready ? "opacity-100" : "opacity-0")}
        >
          <SceneBoundary onFail={onFail}>
            <CityCanvas reducedMotion={reduced} onReady={onReady} />
          </SceneBoundary>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
        {roomy && !started && !unsupported ? (
          <button type="button" onClick={start} className={buttonClass("primary", "pointer-events-auto")}>
            <Box className="size-4" aria-hidden="true" /> Explore in 3D
            <span className="font-normal opacity-60">{scene.size}</span>
          </button>
        ) : (
          <p role="status" className="rounded-full bg-ink-950/70 px-3 py-1 font-mono text-[11px] text-fg-muted empty:hidden">
            {live ? (ready ? "Drag to look around" : "Loading 3D scene…") : unsupported ? "3D isn't available in this browser" : ""}
          </p>
        )}
        <p className="rounded-full bg-ink-950/70 px-3 py-1 font-mono text-[11px] text-fg-subtle">{scene.credit}</p>
      </div>
    </div>
  );
}

import Image from "next/image";
import type { Project } from "@/content/portfolio";
import { cn } from "@/lib/cn";

type Props = {
  project: Project;
  sizes: string;
  className?: string;
};

/** Thumbnail for a project: screenshots on a lit stage, full-bleed art, or a custom SVG. */
export function ProjectVisual({ project, sizes, className }: Props) {
  const { visual, accent } = project;

  return (
    <div
      className={cn("relative size-full overflow-hidden bg-ink-900", className)}
      style={{ "--accent-p": accent } as React.CSSProperties}
    >
      {visual.kind === "cover" && (
        <>
          <Image
            src={visual.image}
            alt={visual.alt}
            fill
            sizes={sizes}
            placeholder="blur"
            className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
        </>
      )}

      {visual.kind === "screens" && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: `radial-gradient(70% 70% at 50% 100%, color-mix(in oklab, ${accent} 22%, transparent), transparent 70%), radial-gradient(50% 60% at 50% 0%, rgb(255 255 255 / 0.05), transparent 70%)`,
            }}
          />
          <div aria-hidden="true" className="tech-grid absolute inset-0 opacity-60" />
          <div className="absolute inset-x-[10%] top-[12%] bottom-0 transition-transform duration-[1.2s] ease-out-expo group-hover:-translate-y-1.5">
            <Image
              src={visual.image}
              alt={visual.alt}
              fill
              sizes={sizes}
              placeholder="blur"
              className="rounded-t-xl object-contain object-bottom drop-shadow-[0_20px_40px_rgb(0_0_0/0.55)]"
            />
          </div>
        </>
      )}

      {visual.kind === "art" && visual.art === "turf" && <TurfArt />}
      {visual.kind === "art" && visual.art === "detection" && <DetectionArt />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SportsSphere — pitch + booking slots                               */
/* ------------------------------------------------------------------ */

function TurfArt() {
  const slots = [
    { t: "5 PM", s: "booked" },
    { t: "6 PM", s: "booked" },
    { t: "7 PM", s: "selected" },
    { t: "8 PM", s: "open" },
  ] as const;

  return (
    <svg
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Illustration: a football turf with a row of bookable time slots"
      className="absolute inset-0 size-full transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]"
    >
      <defs>
        <radialGradient id="turf-glow" cx="50%" cy="60%" r="70%">
          <stop offset="0%" stopColor="#8dbb88" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#07080a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="turf-stripes" x1="0" x2="1">
          <stop offset="0" stopColor="#8dbb88" stopOpacity="0.05" />
          <stop offset="1" stopColor="#8dbb88" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill="#0b0f0d" />
      <rect width="480" height="300" fill="url(#turf-glow)" />

      {/* pitch in light perspective */}
      <g transform="translate(240 168) scale(1 0.62) rotate(0)" stroke="#8dbb88" strokeOpacity="0.45" fill="none" strokeWidth="1.4">
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={-190 + i * 47.5} y={-120} width={47.5 / 2} height={240} fill="url(#turf-stripes)" stroke="none" />
        ))}
        <rect x="-190" y="-120" width="380" height="240" rx="6" />
        <line x1="0" y1="-120" x2="0" y2="120" />
        <circle r="38" />
        <circle r="2.5" fill="#8dbb88" />
        <rect x="-190" y="-55" width="48" height="110" />
        <rect x="142" y="-55" width="48" height="110" />
      </g>

      {/* booking card */}
      <g transform="translate(28 26)">
        <rect width="210" height="74" rx="12" fill="#0f1513" fillOpacity="0.9" stroke="#ffffff" strokeOpacity="0.08" />
        <text x="16" y="28" fill="#eceef1" fontSize="14" fontWeight="600" fontFamily="var(--font-geist-sans)">Turf A · 5-a-side</text>
        <text x="16" y="50" fill="#7d8693" fontSize="11" fontFamily="var(--font-geist-mono)">Today · pick a slot</text>
        <circle cx="186" cy="24" r="4" fill="#8dbb88" />
      </g>

      {/* slots */}
      <g transform="translate(28 238)" fontFamily="var(--font-geist-mono)" fontSize="11">
        {slots.map((s, i) => {
          const x = i * 104;
          const selected = s.s === "selected";
          const booked = s.s === "booked";
          return (
            <g key={s.t} transform={`translate(${x} 0)`}>
              <rect
                width="92"
                height="36"
                rx="9"
                fill={selected ? "#8dbb88" : "#0f1513"}
                fillOpacity={selected ? 0.16 : 0.9}
                stroke={selected ? "#8dbb88" : "#ffffff"}
                strokeOpacity={selected ? 0.7 : 0.08}
              />
              <text x="14" y="23" fill={booked ? "#5b636e" : "#eceef1"} textDecoration={booked ? "line-through" : undefined}>
                {s.t}
              </text>
              <text x="78" y="23" textAnchor="end" fill={selected ? "#8dbb88" : "#5b636e"}>
                {selected ? "✓" : booked ? "×" : "+"}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  YOLOv8 — detection boxes over abstract produce                     */
/* ------------------------------------------------------------------ */

function DetectionArt() {
  const boxes = [
    { x: 62, y: 70, w: 128, h: 122, label: "tomato", conf: "0.94", c: "#7cc7c7" },
    { x: 214, y: 112, w: 188, h: 92, label: "carrot", conf: "0.91", c: "#d9b98a" },
    { x: 300, y: 28, w: 120, h: 104, label: "broccoli", conf: "0.88", c: "#8dbb88" },
  ];

  return (
    <svg
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Illustration: vegetables with object-detection bounding boxes and confidence scores"
      className="absolute inset-0 size-full transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]"
    >
      <defs>
        <radialGradient id="tomato" cx="40%" cy="35%" r="65%">
          <stop offset="0" stopColor="#ff8a7a" />
          <stop offset="0.6" stopColor="#d9412f" />
          <stop offset="1" stopColor="#5a160f" />
        </radialGradient>
        <linearGradient id="carrot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb25c" />
          <stop offset="1" stopColor="#c45a12" />
        </linearGradient>
        <radialGradient id="broc" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#7ed37a" />
          <stop offset="1" stopColor="#1f5a24" />
        </radialGradient>
        <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="#ffffff" fillOpacity="0.025" />
        </pattern>
      </defs>

      <rect width="480" height="300" fill="#0c0d10" />
      <rect width="480" height="300" fill="url(#scan)" />

      {/* produce (softened so the boxes read first) */}
      <g opacity="0.78">
        <circle cx="126" cy="134" r="52" fill="url(#tomato)" />
        <path d="M112 86 q14 -12 28 0 q-6 6 -14 4 q-8 2 -14 -4z" fill="#3e8a3a" />
        <path d="M226 158 q90 -40 170 -6 q-80 40 -170 6z" fill="url(#carrot)" />
        <path d="M392 152 l22 -14 M394 156 l24 -4" stroke="#3e8a3a" strokeWidth="5" strokeLinecap="round" />
        <rect x="350" y="78" width="20" height="44" rx="6" fill="#2f6e30" />
        <circle cx="338" cy="70" r="22" fill="url(#broc)" />
        <circle cx="366" cy="56" r="26" fill="url(#broc)" />
        <circle cx="392" cy="74" r="20" fill="url(#broc)" />
      </g>

      {/* detections */}
      <g fontFamily="var(--font-geist-mono)" fontSize="11">
        {boxes.map((b) => (
          <g key={b.label}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke={b.c} strokeWidth="1.6" />
            {/* corner ticks */}
            <path
              d={`M${b.x} ${b.y + 12} V${b.y} H${b.x + 12} M${b.x + b.w - 12} ${b.y + b.h} H${b.x + b.w} V${b.y + b.h - 12}`}
              stroke={b.c}
              strokeWidth="3.5"
              fill="none"
            />
            <rect x={b.x - 0.8} y={b.y - 19} width={b.label.length * 6.7 + 46} height="19" fill={b.c} />
            <text x={b.x + 6} y={b.y - 6} fill="#07080a" fontWeight="600">
              {b.label} {b.conf}
            </text>
          </g>
        ))}
      </g>

      <g fontFamily="var(--font-geist-mono)" fontSize="10" fill="#7d8693">
        <text x="52" y="282">yolov8 · 3 detections</text>
        <text x="428" y="282" textAnchor="end">640×640</text>
      </g>
    </svg>
  );
}

import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group/btn relative inline-flex h-11 items-center justify-center gap-2.5 px-5 font-mono text-[11px] tracking-[0.14em] uppercase transition-[background-color,border-color,color] duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-fg text-ink-950 hover:bg-accent",
  secondary: "border border-white/20 text-fg hover:border-accent hover:text-accent",
  ghost: "text-fg-muted hover:text-fg",
};

export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

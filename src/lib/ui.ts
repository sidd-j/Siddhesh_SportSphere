import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 h-11 px-5";

const variants: Record<Variant, string> = {
  primary:
    "bg-fg text-ink-950 hover:bg-white shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_8px_30px_-8px_rgb(124_199_199/0.35)] hover:shadow-[0_0_0_1px_rgb(255_255_255/0.4),0_10px_40px_-6px_rgb(124_199_199/0.5)]",
  secondary:
    "glass text-fg hover:border-white/20 hover:bg-white/[0.07]",
  ghost: "text-fg-muted hover:text-fg hover:bg-white/[0.05]",
};

export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

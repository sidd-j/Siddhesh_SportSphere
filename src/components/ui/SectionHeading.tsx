import { Reveal } from "./Reveal";
import { cn } from "@/lib/cn";

type Props = {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  id?: string;
  className?: string;
};

export function SectionHeading({ index, eyebrow, title, lede, id, className }: Props) {
  return (
    <Reveal className={cn("mb-12 max-w-2xl md:mb-16", className)}>
      <p className="mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-fg-subtle uppercase">
        <span className="text-accent">{index}</span>
        <span aria-hidden className="h-px w-8 bg-gradient-to-r from-accent/60 to-transparent" />
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl font-semibold tracking-[-0.03em] text-balance md:text-[2.75rem] md:leading-[1.08]">
        {title}
      </h2>
      {lede && <p className="mt-5 text-base leading-relaxed text-pretty text-fg-muted md:text-lg">{lede}</p>}
    </Reveal>
  );
}

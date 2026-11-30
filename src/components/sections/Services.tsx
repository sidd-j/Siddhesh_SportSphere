import { CodeXml, Gamepad2, Server, ShieldCheck, type LucideIcon } from "lucide-react";
import { services, type Service } from "@/content/portfolio";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const icons: Record<Service["id"], LucideIcon> = {
  software: CodeXml,
  backend: Server,
  qa: ShieldCheck,
  games: Gamepad2,
};

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(182_167_141/0.08),transparent)] blur-2xl"
      />
      <div className="container-page">
        <SectionHeading
          id="services-title"
          index="05"
          eyebrow="What I Do"
          title="Four ways I can help your team."
          lede="Build the product, engineer what's behind it, prove it works — and when it's a game, make it fun."
        />

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const Icon = icons[s.id];
            return (
              <li key={s.id}>
                <Reveal delay={i * 0.07} className="h-full">
                  <SpotlightCard className="group flex h-full flex-col p-6 transition-colors duration-500 hover:bg-white/[0.035]">
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-accent/20 to-violet/10 text-accent ring-1 ring-white/10 transition-transform duration-500 ease-out-expo group-hover:rotate-[-4deg] group-hover:scale-105">
                        <Icon className="size-[22px]" aria-hidden="true" strokeWidth={1.75} />
                      </span>
                      <span className="font-mono text-xs text-fg-subtle">0{i + 1}</span>
                    </div>
                    <h3 className="mt-8 text-lg font-semibold tracking-tight">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">{s.description}</p>
                    <ul className="mt-6 space-y-2 border-t border-white/[0.06] pt-5">
                      {s.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2.5 text-[13px] text-fg-muted">
                          <span aria-hidden="true" className="size-1 rounded-full bg-accent" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

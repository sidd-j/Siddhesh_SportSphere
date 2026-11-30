import { Braces, Cloud, Database, Gamepad2, MonitorSmartphone, ShieldCheck, type LucideIcon } from "lucide-react";
import { skillGroups, type SkillGroup } from "@/content/portfolio";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { cn } from "@/lib/cn";

const icons: Record<SkillGroup["id"], LucideIcon> = {
  languages: Braces,
  frontend: MonitorSmartphone,
  backend: Database,
  qa: ShieldCheck,
  devops: Cloud,
  games: Gamepad2,
};

// Bento spans on a 6-column grid (lg+)
const spans: Record<SkillGroup["id"], string> = {
  languages: "lg:col-span-3",
  backend: "lg:col-span-3",
  qa: "lg:col-span-4",
  frontend: "lg:col-span-2",
  devops: "lg:col-span-3",
  games: "lg:col-span-3",
};

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="container-page">
        <SectionHeading
          id="skills-title"
          index="04"
          eyebrow="Technical Skills"
          title="A toolkit that spans the stack — and the test plan."
          lede="Grouped by where I use them. No percentage bars: the projects and experience below show the depth."
        />

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {skillGroups.map((group, i) => {
            const Icon = icons[group.id];
            return (
              <li key={group.id} className={cn(spans[group.id])}>
                <Reveal delay={(i % 3) * 0.06} className="h-full">
                  <SpotlightCard className="group flex h-full flex-col p-6 transition-colors duration-500 hover:bg-white/[0.035]">
                    <div className="mb-6 flex items-start justify-between">
                      <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-transparent text-accent transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:scale-105">
                        <Icon className="size-5" aria-hidden="true" strokeWidth={1.75} />
                      </span>
                      <span className="font-mono text-xs text-fg-subtle">
                        {String(group.items.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight">{group.title}</h3>
                    <p className="mt-1 text-sm text-fg-subtle">{group.blurb}</p>
                    <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[13px] text-fg-muted transition-[color,border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent/[0.06] hover:text-fg"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

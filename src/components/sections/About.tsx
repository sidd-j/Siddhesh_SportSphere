import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const glance = [
  { k: "Based in", v: "Mumbai, India" },
  { k: "Education", v: "B.Sc. Computer Science" },
  { k: "Currently", v: "Co-founder, SportsSphere" },
  { k: "Focus", v: "Backend · QA Automation · Mobile" },
  { k: "Recognition", v: "1st place, MVM Expogen 2024–25" },
];

const stats = [
  { value: "2+", label: "years building & testing software" },
  { value: "50+", label: "game releases tested" },
  { value: "5", label: "platforms — Android to Steam" },
  { value: "4", label: "disciplines, one mindset" },
];

// Illustrative test-run output — the "beyond the happy path" idea, made literal.
const cases = [
  { name: "books a slot and pays", tag: "happy path" },
  { name: "payment gateway times out mid-request", tag: "edge" },
  { name: "two users book the same slot at once", tag: "race" },
  { name: "session token expires during checkout", tag: "auth" },
  { name: "app resumes after going offline", tag: "network" },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 md:py-36">
      <div className="container-page">
        <SectionHeading
          id="about-title"
          index="01"
          eyebrow="About"
          title={
            <>
              An engineer who builds it —{" "}
              <span className="text-fg-subtle">then tries to break it.</span>
            </>
          }
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal className="space-y-5 text-[1.0625rem] leading-relaxed text-pretty text-fg-muted">
              <p>
                I&apos;m a <strong className="font-medium text-fg">Computer Science graduate</strong> working across
                the whole life of software — designing backends, building mobile apps, and testing them the way real
                users and real failures will.
              </p>
              <p>
                I&apos;ve built backend services with <strong className="font-medium text-fg">Node.js and PostgreSQL</strong>,
                cross-platform apps in <strong className="font-medium text-fg">React Native and Flutter</strong>, and
                spent a year testing games on Android, iOS, Fire OS, Roku and Steam. That mix gives me a practical feel
                for how frontend and backend architectures fit together — and where they tend to break.
              </p>
              <p>
                I care most about <strong className="font-medium text-fg">automation and software reliability</strong>.
                Outside of that, I build games in Unity and keep a close eye on emerging technology.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] sm:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse gap-1.5 bg-ink-950 p-5">
                    <dt className="text-[13px] leading-snug text-fg-subtle">{s.label}</dt>
                    <dd className="text-3xl font-semibold tracking-tight text-fg">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <Reveal delay={0.05}>
              <SpotlightCard className="p-6">
                <p className="mb-4 font-mono text-[11px] tracking-[0.16em] text-fg-subtle uppercase">At a glance</p>
                <dl className="divide-y divide-white/[0.06]">
                  {glance.map((g) => (
                    <div key={g.k} className="flex items-baseline justify-between gap-6 py-3 text-sm">
                      <dt className="shrink-0 text-fg-subtle">{g.k}</dt>
                      <dd className="text-right text-fg">{g.v}</dd>
                    </div>
                  ))}
                </dl>
              </SpotlightCard>
            </Reveal>

            <Reveal delay={0.12}>
              <figure className="overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900">
                <figcaption className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
                  <span aria-hidden="true" className="flex gap-1.5">
                    <span className="size-2.5 rounded-full bg-white/10" />
                    <span className="size-2.5 rounded-full bg-white/10" />
                    <span className="size-2.5 rounded-full bg-white/10" />
                  </span>
                  <span className="ml-2 font-mono text-xs text-fg-subtle">beyond-the-happy-path.spec.ts</span>
                </figcaption>
                <ul className="space-y-2 px-4 py-4 font-mono text-[12.5px] leading-relaxed">
                  {cases.map((c) => (
                    <li key={c.name} className="flex items-start gap-3">
                      <span aria-hidden="true" className="text-ok">✓</span>
                      <span className="flex-1 text-fg-muted">{c.name}</span>
                      <span className="hidden rounded border border-white/10 px-1.5 text-[10.5px] text-fg-subtle sm:inline">
                        {c.tag}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-white/[0.06] px-4 py-3 font-mono text-xs text-fg-subtle">
                  <span className="text-ok">{cases.length} passed</span> · 1 happy path, {cases.length - 1} edge
                  cases
                </p>
              </figure>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

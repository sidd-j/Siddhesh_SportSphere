import { site } from "@/content/site";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";

const glance = [
  { k: "Based in", v: "Mumbai, India" },
  { k: "Education", v: "B.Sc. Computer Science" },
  { k: "Currently", v: "Co-founder, SportsSphere" },
  { k: "Focus", v: "Backend / QA automation / Mobile" },
  { k: "Recognition", v: "1st place, MVM Expogen 2024-25" },
];

const stats = [
  { value: "2+", label: "Years building and testing software" },
  { value: "50+", label: "Game releases tested" },
  { value: "5", label: "Platforms, Android to Steam" },
  { value: "4", label: "Disciplines" },
];

// Illustrative test run: "beyond the happy path", made literal.
const cases = [
  { name: "books a slot and pays", tag: "happy path" },
  { name: "payment gateway times out mid-request", tag: "edge" },
  { name: "two users book the same slot at once", tag: "race" },
  { name: "session token expires during checkout", tag: "auth" },
  { name: "app resumes after going offline", tag: "network" },
];

export function About() {
  return (
    <>
      <h2 className="panel-title">I build software, then I try to break it.</h2>
      <p className="mt-6 text-[15px] leading-relaxed text-pretty text-fg-muted">
        Computer Science graduate working across backend engineering, mobile apps, QA automation and game development.
        Backends in Node.js and PostgreSQL, apps in React Native and Flutter, and a year testing games on Android, iOS,
        Fire OS, Roku and Steam. What I care about most is reliability: the paths users take when nothing goes to plan.
        Currently co-building SportsSphere, the sports-tech platform this city is named after.
      </p>

      <dl className="mt-10 grid grid-cols-2 gap-y-8">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse gap-2 border-l border-white/15 pr-3 pl-4">
            <dt className="label text-fg-subtle">{s.label}</dt>
            <dd className="text-5xl font-light tracking-[-0.05em] text-fg">{s.value}</dd>
          </div>
        ))}
      </dl>

      <dl className="mt-10 border-t border-white/10">
        {glance.map((g) => (
          <div key={g.k} className="flex items-baseline justify-between gap-6 border-b border-white/10 py-3">
            <dt className="label text-fg-subtle">{g.k}</dt>
            <dd className="text-right text-[15px] text-fg">{g.v}</dd>
          </div>
        ))}
      </dl>

      <figure className="mt-10 font-mono text-[12.5px] leading-relaxed">
        <figcaption className="label text-fg">$ npm test beyond-the-happy-path</figcaption>
        <ul className="mt-4 space-y-1.5">
          {cases.map((c) => (
            <li key={c.name} className="grid grid-cols-[3.25rem_1fr_auto] gap-3 text-fg-muted">
              <span className="text-ok">PASS</span>
              <span>{c.name}</span>
              <span className="hidden text-fg-subtle sm:inline">{c.tag}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-fg-subtle">
          Tests: <span className="text-ok">{cases.length} passed</span>, {cases.length} total.
        </p>
      </figure>

      <div className="label mt-10 flex flex-wrap gap-x-6 gap-y-3 text-fg">
        {site.resumes.map((r) => (
          <a key={r.file} href={r.file} download className="bracket">
            Resume / {r.label}
          </a>
        ))}
        <a href={site.github} target="_blank" rel="noreferrer" className="bracket">
          <GithubIcon className="size-3.5" /> GitHub
        </a>
        <a href={site.linkedin} target="_blank" rel="noreferrer" className="bracket">
          <LinkedinIcon className="size-3.5" /> LinkedIn
        </a>
      </div>
    </>
  );
}

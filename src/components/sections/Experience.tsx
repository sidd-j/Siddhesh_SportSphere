import { experience } from "@/content/portfolio";

export function Experience() {
  return (
    <>
      <h2 className="panel-title">Where I&apos;ve built, shipped and tested.</h2>
      <ol className="mt-10 border-t border-white/15">
        {experience.map((job, i) => (
          <li key={job.company} className="border-b border-white/15 py-8">
            <p className="label flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-subtle">
              <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span>{job.period}</span>
              {job.current && (
                <span className="flex items-center gap-2 text-ok">
                  <span className="size-1.5 bg-ok" aria-hidden="true" /> Now
                </span>
              )}
            </p>
            <h3 className="mt-4 text-3xl font-light tracking-[-0.03em] uppercase">{job.company}</h3>
            <p className="label mt-2 text-accent">{job.role}</p>
            <ul className="mt-5 space-y-2.5 text-[15px] leading-relaxed text-fg-muted">
              {job.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="label mt-5 text-fg-subtle">
              <span className="sr-only">Technologies and platforms: </span>
              {job.tags.join(" / ")}
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}

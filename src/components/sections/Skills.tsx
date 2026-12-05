import { services, skillGroups } from "@/content/portfolio";

export function Skills() {
  return (
    <>
      <h2 className="panel-title">Build the product. Engineer what&apos;s behind it. Prove it works.</h2>

      <ol className="mt-10 border-t border-white/15">
        {services.map((s, i) => (
          <li key={s.id} className="border-b border-white/15 py-6">
            <p className="label text-accent">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 text-2xl font-light tracking-[-0.03em] uppercase">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{s.description}</p>
            <p className="label mt-3 text-fg-subtle">{s.points.join(" / ")}</p>
          </li>
        ))}
      </ol>

      <p className="label mt-12 text-fg-subtle">Toolkit</p>
      <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
        {skillGroups.map((g) => (
          <li key={g.id}>
            <p className="label flex items-baseline justify-between border-b border-white/15 pb-2.5 text-fg">
              {g.title.replace("Programming ", "")}
              <span className="text-fg-subtle">{String(g.items.length).padStart(2, "0")}</span>
            </p>
            <ul className="mt-3 space-y-1" aria-label={`${g.title} skills`}>
              {g.items.map((item) => (
                <li key={item} className="text-[15px] text-fg-muted">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

import { site } from "@/content/site";
import { ContactForm } from "@/components/ui/ContactForm";
import { CopyEmail } from "@/components/ui/CopyEmail";

export function Contact() {
  const year = new Date().getFullYear();
  return (
    <>
      <h2 className="panel-title">Let&apos;s build something.</h2>
      <p className="mt-5 text-[15px] leading-relaxed text-pretty text-fg-muted">
        A role, a freelance build or a product that needs testing before launch. Send a message and I&apos;ll get back
        to you.
      </p>

      <CopyEmail email={site.email} />

      <dl className="mt-8 border-t border-white/15">
        {[
          { k: "LinkedIn", v: `in/${site.linkedinHandle}`, href: site.linkedin },
          { k: "GitHub", v: `github.com/${site.githubHandle}`, href: site.github },
        ].map((l) => (
          <div key={l.k} className="flex items-baseline justify-between gap-6 border-b border-white/15 py-3.5">
            <dt className="label text-fg-subtle">{l.k}</dt>
            <dd className="min-w-0">
              <a href={l.href} target="_blank" rel="noreferrer" className="block truncate text-[15px] text-fg transition-colors hover:text-accent">
                {l.v} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-6 border-b border-white/15 py-3.5">
          <dt className="label text-fg-subtle">Location</dt>
          <dd className="text-[15px] text-fg">{site.location}, IST</dd>
        </div>
      </dl>

      <div className="mt-12">
        <ContactForm />
      </div>

      <p className="label mt-14 text-fg-subtle">
        © {year} {site.name} / 3D city: SportsSphere, built with Buildify in Blender
      </p>
    </>
  );
}

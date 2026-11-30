import { MapPin } from "lucide-react";
import { site } from "@/content/site";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/ui/ContactForm";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div aria-hidden="true" className="tech-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_60%_60%_at_20%_30%,#000,transparent_70%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(45_117_115/0.18),transparent)] blur-2xl"
      />

      <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-fg-subtle uppercase">
              <span className="text-accent">06</span>
              <span aria-hidden className="h-px w-8 bg-gradient-to-r from-accent/60 to-transparent" />
              Contact
            </p>
            <h2 id="contact-title" className="text-4xl font-semibold tracking-[-0.035em] text-balance md:text-5xl md:leading-[1.05]">
              Have an interesting project in mind?
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-pretty text-fg-muted">
              Let&apos;s build something meaningful. Whether it&apos;s a role, a freelance build or a product that
              needs testing before launch, send a message and I&apos;ll get back to you.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="mt-10 space-y-3">
              <li>
                <CopyEmail email={site.email} />
              </li>
              <li>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="group glass flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-white/20"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-white/[0.05] text-fg-muted group-hover:text-fg">
                    <LinkedinIcon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-fg-subtle">LinkedIn</span>
                    <span className="block truncate text-sm text-fg">in/{site.linkedinHandle}</span>
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className="group glass flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-white/20"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-white/[0.05] text-fg-muted group-hover:text-fg">
                    <GithubIcon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-fg-subtle">GitHub</span>
                    <span className="block truncate text-sm text-fg">github.com/{site.githubHandle}</span>
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
            <p className="mt-6 flex items-center gap-2 text-sm text-fg-subtle">
              <MapPin className="size-4" aria-hidden="true" /> {site.location} · IST (UTC+5:30)
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.08} className="lg:col-span-7">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}

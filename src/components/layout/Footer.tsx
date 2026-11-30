import { ArrowUp, Mail } from "lucide-react";
import { navItems, site } from "@/content/site";
import { GithubIcon, LinkedinIcon, Monogram } from "@/components/ui/icons";

function currentYear() {
  return new Date().getFullYear();
}

export function Footer() {
  const year = currentYear();

  return (
    <footer className="relative border-t border-white/[0.06]">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_auto] md:items-start">
        <div>
          <a href="#top" className="inline-flex items-center gap-3" aria-label="Back to top">
            <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03]">
              <Monogram className="size-5" />
            </span>
            <span className="text-base font-medium tracking-tight">{site.name}</span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg-subtle">{site.tagline}</p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="text-fg-muted transition-colors hover:text-fg">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex gap-2">
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub (opens in a new tab)"
            className="glass grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg"
          >
            <GithubIcon className="size-4" />
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn (opens in a new tab)"
            className="glass grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg"
          >
            <LinkedinIcon className="size-4" />
          </a>
          <a
            href={`mailto:${site.email}`}
            aria-label="Email"
            className="glass grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg"
          >
            <Mail className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p>
              © {year} {site.name}. All rights reserved.
            </p>
            <p className="mt-1">3D island: &ldquo;Gull Watch&rdquo; from the Sea of Pirates island pack (third-party asset).</p>
          </div>
          <p className="font-mono">Next.js · TypeScript · Tailwind CSS · Framer Motion · three.js</p>
          <a href="#top" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}

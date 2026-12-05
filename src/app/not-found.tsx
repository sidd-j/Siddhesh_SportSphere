import Link from "next/link";
import { buttonClass } from "@/lib/ui";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="label text-accent">(404) Not found</p>
      <h1 className="mt-6 text-5xl leading-[0.9] font-light tracking-[-0.05em] uppercase md:text-8xl">This path wasn&apos;t in the test plan.</h1>
      <p className="mt-4 max-w-lg text-fg-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link href="/" className={buttonClass("primary", "mt-8")}>
        Back to the portfolio
      </Link>
    </section>
  );
}

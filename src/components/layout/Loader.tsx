import { Monogram } from "@/components/ui/icons";

/**
 * First-visit loading mark. Pure CSS (globals.css → .site-loader): draws the monogram,
 * then fades out on its own — no JS gate, so it can never trap the page.
 */
export function Loader() {
  return (
    <div className="site-loader" aria-hidden="true">
      <div className="flex flex-col items-center gap-5">
        <Monogram className="size-14 text-fg" strokeWidth={1.6} />
        <div className="h-px w-24 overflow-hidden bg-white/10">
          <div className="loader-bar h-full w-full bg-gradient-to-r from-accent to-violet" />
        </div>
      </div>
    </div>
  );
}

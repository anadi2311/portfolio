import Link from "next/link";
import { NAV, SOCIAL } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="room pb-[max(env(safe-area-inset-bottom),2.5rem)]">
        <div className="horizon" />
        <div className="grid grid-cols-2 gap-10 pt-12 sm:grid-cols-[1fr_auto_auto] sm:gap-16">
          <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
            <Link
              href="/"
              className="font-display text-[1.625rem] leading-none text-ink"
            >
              Anadi Pandharkar
            </Link>
            <p className="max-w-xs text-sm leading-6 text-ink-2">
              Product management and product engineering. Free lessons on a
              live product.
            </p>
          </div>

          <nav aria-label="Site" className="flex flex-col gap-2 text-sm">
            <p className="kicker mb-1">Site</p>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="w-fit text-ink-2 transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/api-docs"
              className="w-fit text-ink-2 transition-colors hover:text-ink"
            >
              API docs
            </Link>
          </nav>

          <nav aria-label="Elsewhere" className="flex flex-col gap-2 text-sm">
            <p className="kicker mb-1">Elsewhere</p>
            {SOCIAL.map((item) => (
              <a
                key={item.href}
                href={item.href}
                {...(item.href.startsWith("mailto:")
                  ? {}
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className="w-fit text-ink-2 transition-colors hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

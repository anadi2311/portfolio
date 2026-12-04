import Link from "next/link";
import { NAV, SOCIAL } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="room pb-[max(env(safe-area-inset-bottom),2.5rem)]">
        <div className="border-t border-rule" />
        <div className="grid grid-cols-2 gap-10 pt-12 sm:grid-cols-[auto_auto] sm:justify-between sm:gap-16">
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

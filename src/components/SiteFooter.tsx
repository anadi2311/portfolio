import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { NAV, SOCIAL } from "@/data/site";

/** Spec plate: what the site is, where to go, and the stack it is built on. */
export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="room pb-[max(env(safe-area-inset-bottom),2rem)] pt-20 sm:pt-28">
        <div className="panel overflow-hidden">
          <div className="grid gap-10 px-6 py-9 sm:px-9 sm:py-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div className="flex flex-col gap-5">
              <Link href="/" className="flex w-fit items-center gap-2.5" aria-label="anadi.space home">
                <BrandMark className="size-5" />
                <span className="text-base font-semibold tracking-[-0.03em] text-ink">
                  anadi<span className="text-ink-3">.space</span>
                </span>
              </Link>
              <p className="max-w-[22rem] text-[0.9375rem] leading-6 text-ink-2">
                From vibe-coded demo to production. What to build, how to ship it,
                taught on the site you are reading.
              </p>
              <p className="flex items-center gap-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink-3">
                <span aria-hidden className="led is-ok is-live" />
                Live product · built in public
              </p>
            </div>

            <nav aria-label="Site" className="flex flex-col gap-2.5 text-sm">
              <p className="kicker mb-1.5">Site</p>
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="w-fit text-ink-2 transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/api-docs" className="w-fit text-ink-2 transition-colors hover:text-ink">
                API docs
              </Link>
            </nav>

            <nav aria-label="Elsewhere" className="flex flex-col gap-2.5 text-sm">
              <p className="kicker mb-1.5">Elsewhere</p>
              {SOCIAL.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  {...(item.href.startsWith("mailto:")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                  className="group flex w-fit items-center gap-1.5 text-ink-2 transition-colors hover:text-ink"
                >
                  {item.label}
                  {item.href.startsWith("mailto:") ? null : (
                    <span
                      aria-hidden
                      className="text-ink-3 transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
                    >
                      ↗
                    </span>
                  )}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t border-rule px-6 py-4 font-mono text-[0.6875rem] tracking-[0.04em] text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-9">
            <span>© {new Date().getFullYear()} Anadi Pandharkar</span>
            <span>Next.js · Fumadocs · Neon Postgres · Vercel</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

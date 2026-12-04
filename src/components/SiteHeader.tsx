"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { NAV } from "@/data/site";

function navActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The wordmark already goes home, so the header nav skips the Home entry. */
const HEADER_NAV = NAV.filter((item) => item.href !== "/");

/** Same header in every room. On home (and Learn) it floats so the page can fill the viewport. */
export function SiteHeader({
  overlay = false,
  float = false,
}: {
  overlay?: boolean;
  /** Take out of flow so Learn sidebar can reach the top of the screen. */
  float?: boolean;
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  // Home: the header rides over the board, then frosts once the page moves under it.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const read = () => setScrolled(window.scrollY > 24);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [overlay]);

  return (
    <header
      className={`z-50 w-full transition-[background-color,border-color,backdrop-filter] duration-500 ${
        overlay
          ? `fixed inset-x-0 top-0 border-b ${
              scrolled
                ? "border-rule bg-[color-mix(in_srgb,var(--paper)_72%,transparent)] backdrop-blur-xl backdrop-saturate-150"
                : "border-transparent"
            }`
          : float
            ? "sticky top-0 border-b border-rule bg-[color-mix(in_srgb,var(--paper)_86%,transparent)] backdrop-blur-xl backdrop-saturate-150 md:absolute md:inset-x-0 md:top-0 md:border-b-0 md:bg-transparent md:backdrop-blur-none"
            : "sticky top-0 border-b border-rule bg-[color-mix(in_srgb,var(--paper)_78%,transparent)] backdrop-blur-xl backdrop-saturate-150"
      }`}
    >
      <div
        className={`room flex flex-wrap items-center gap-x-3 gap-y-1 pt-[max(env(safe-area-inset-top),0.5rem)] pb-1.5 sm:flex-nowrap ${
          float ? "md:pt-4 md:pb-2" : "sm:pb-2.5 sm:pt-2.5"
        }`}
      >
        <Link
          href="/"
          aria-label="anadi.space home"
          className={`group order-1 flex items-center gap-2.5 py-1 ${float ? "md:invisible" : ""}`}
        >
          <BrandMark className="size-[18px] transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:rotate-90" />
          <span className="text-[0.9375rem] font-semibold tracking-[-0.03em] text-ink">
            anadi<span className="text-ink-3">.space</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="order-3 -mx-1 flex w-full items-center justify-between gap-0.5 overflow-x-auto sm:order-2 sm:mx-0 sm:ml-auto sm:w-auto sm:justify-end sm:overflow-visible"
        >
          {HEADER_NAV.map((item) => {
            const active = navActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-[0.78125rem] tracking-[-0.005em] transition-colors hover:text-ink sm:px-2.5 sm:py-1.5 sm:text-[0.8125rem] ${
                  active ? "bg-ink/[0.06] text-ink" : "text-ink-2"
                }`}
              >
                {active ? <span aria-hidden className="led is-lamp !size-[5px]" /> : null}
                {item.label}
              </Link>
            );
          })}
          {status === "authenticated" && session?.user ? (
            <Link
              href="/account"
              aria-label="Your account"
              aria-current={pathname.startsWith("/account") ? "page" : undefined}
              title={session.user.email ?? "Account"}
              className="relative ml-1 flex shrink-0 items-center self-center px-1"
            >
              <span
                aria-hidden
                className={`flex size-7 items-center justify-center rounded-md text-[0.7rem] font-semibold tracking-wide ${
                  pathname.startsWith("/account")
                    ? "bg-lamp text-[#1a1104]"
                    : "bg-ink/10 text-ink"
                }`}
              >
                {(session.user.name ?? session.user.email ?? "?")
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
              </span>
            </Link>
          ) : status === "unauthenticated" ? (
            <Link
              href="/login"
              aria-current={pathname.startsWith("/login") ? "page" : undefined}
              className={`relative whitespace-nowrap rounded-md px-2 py-1 text-[0.78125rem] transition-colors hover:text-ink sm:px-2.5 sm:py-1.5 sm:text-[0.8125rem] ${
                pathname.startsWith("/login") ? "bg-ink/[0.06] text-ink" : "text-ink-2"
              }`}
            >
              Sign in
            </Link>
          ) : null}
        </nav>

        <ThemeSwitch className="order-2 ml-auto self-center sm:order-3 sm:ml-1.5" />
      </div>
    </header>
  );
}

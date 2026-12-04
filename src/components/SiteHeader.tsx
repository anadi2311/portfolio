"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { NAV } from "@/data/site";

function navActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Same header in every room. On home (and Learn) it floats so the shell can fill the viewport. */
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

  return (
    <header
      className={`z-50 w-full ${
        overlay
          ? // The shore sky is dark at its top by night and by day: the header reads in cream on both.
            "absolute inset-x-0 top-0 [--ink-2:rgb(244_241_234/0.78)] [--ink:#f7f4ec]"
          : float
            ? // Transparent so the Learn sidebar grey shows through to the top edge.
              "absolute inset-x-0 top-0"
            : "relative"
      }`}
    >
      <div className="room flex flex-wrap items-center gap-x-2 gap-y-1 pb-3 pt-[max(env(safe-area-inset-top),0.9rem)] sm:flex-nowrap sm:justify-end sm:pt-5">
        <nav
          aria-label="Primary"
          className="order-3 -mx-2 flex w-full justify-between sm:order-1 sm:mx-0 sm:ml-auto sm:w-auto sm:justify-end sm:gap-1"
        >
          {NAV.map((item) => {
            const active = navActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-2 py-2 text-[0.8125rem] tracking-[0.01em] transition-colors hover:text-ink ${
                  active ? "text-ink" : "text-ink-2"
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden
                    className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-lamp"
                  />
                ) : null}
              </Link>
            );
          })}
          {status === "authenticated" && session?.user ? (
            <Link
              href="/account"
              aria-label="Your account"
              aria-current={pathname.startsWith("/account") ? "page" : undefined}
              title={session.user.email ?? "Account"}
              className="relative ml-1 flex items-center self-center px-1.5 py-1.5"
            >
              <span
                aria-hidden
                className={`flex size-7 items-center justify-center rounded-full text-[0.7rem] font-medium tracking-wide ${
                  pathname.startsWith("/account")
                    ? "bg-ink text-paper"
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
              className="relative px-2 py-2 text-[0.8125rem] tracking-[0.01em] text-ink-2 transition-colors hover:text-ink"
            >
              Sign in
            </Link>
          ) : null}
        </nav>

        <ThemeSwitch
          onOcean={overlay}
          className="order-2 ml-auto self-center sm:order-2 sm:ml-2"
        />
      </div>
    </header>
  );
}

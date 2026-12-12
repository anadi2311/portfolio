"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

/** Learn docs: account status pill, top-right of the page chrome. */
export function LearnThemeToggle() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const loginHref = `/login?callbackUrl=${encodeURIComponent(pathname || "/learn")}`;
  const initial = (session?.user?.name ?? session?.user?.email ?? "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-end p-2 max-md:top-[var(--fd-header-height,0px)] md:px-4"
      data-learn-theme-toggle=""
    >
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-paper/80 px-1.5 py-0.5 backdrop-blur-sm">
        {status === "authenticated" && session?.user ? (
          <Link
            href="/account"
            aria-label="Your account"
            title={session.user.email ?? "Account"}
            className="flex items-center gap-2 rounded-full py-1 pl-2 pr-1.5 text-[0.8125rem] text-ink-2 transition-colors hover:text-ink"
          >
            <span className="hidden sm:inline">Account</span>
            <span
              aria-hidden
              className="flex size-7 items-center justify-center rounded-full bg-ink/10 text-[0.7rem] font-medium tracking-wide text-ink"
            >
              {initial}
            </span>
          </Link>
        ) : status === "unauthenticated" ? (
          <Link
            href={loginHref}
            className="rounded-full px-3 py-1.5 text-[0.8125rem] text-ink-2 transition-colors hover:text-ink"
          >
            Sign in
          </Link>
        ) : (
          <span className="px-3 py-1.5 text-[0.8125rem] text-ink-3" aria-hidden>
            …
          </span>
        )}
      </div>
    </div>
  );
}

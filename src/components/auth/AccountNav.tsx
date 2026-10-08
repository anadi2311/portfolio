"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/account", label: "Account", match: (p: string) => p === "/account" },
  {
    href: "/account/highlights",
    label: "Highlights",
    match: (p: string) => p.startsWith("/account/highlights"),
  },
] as const;

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account" className="space-y-1">
      <p className="mb-3 text-[0.75rem] uppercase tracking-[0.08em] text-ink-3">
        Account
      </p>
      <ul className="space-y-0.5">
        {LINKS.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded px-2.5 py-2 text-sm transition-colors ${
                  active
                    ? "bg-ink/[0.06] font-medium text-ink"
                    : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="pt-4">
        <Link href="/learn" className="px-2.5 text-sm text-ink-3 hover:text-ink">
          ← Back to Learn
        </Link>
      </p>
    </nav>
  );
}

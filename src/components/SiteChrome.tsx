"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Every public room shares one header and footer. Learn keeps the Fumadocs shell. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (pathname.startsWith("/learn")) {
    return <ViewTransition>{children}</ViewTransition>;
  }

  return (
    <>
      {isHome ? null : (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(70rem_36rem_at_78%_-8%,color-mix(in_srgb,var(--lamp)_9%,transparent),transparent_70%)]"
        />
      )}
      <SiteHeader overlay={isHome} />
      <ViewTransition>
        <div className="flex flex-1 flex-col">{children}</div>
      </ViewTransition>
      <SiteFooter />
    </>
  );
}

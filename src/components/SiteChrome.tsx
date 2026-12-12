"use client";

import { usePathname } from "next/navigation";
import { useEffect, ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Every public room shares one header. Learn keeps the Fumadocs shell below it (no site footer). */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isLearn = pathname.startsWith("/learn");

  useEffect(() => {
    const root = document.documentElement;
    if (isHome) {
      root.setAttribute("data-home-night", "true");
    } else {
      root.removeAttribute("data-home-night");
    }
  }, [isHome]);

  return (
    <>
      {isHome || isLearn ? null : (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(70rem_36rem_at_78%_-8%,color-mix(in_srgb,var(--lamp)_9%,transparent),transparent_70%)]"
        />
      )}
      <SiteHeader overlay={isHome} float={isLearn} />
      <ViewTransition>
        <div
          className={`flex flex-1 flex-col ${isLearn ? "min-h-dvh" : ""}`}
          data-learn-shell={isLearn ? "" : undefined}
        >
          {children}
        </div>
      </ViewTransition>
      {isLearn ? null : <SiteFooter />}
    </>
  );
}

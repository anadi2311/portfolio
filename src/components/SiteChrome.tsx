"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Every public room shares one header. Learn keeps the Fumadocs shell below it (no site footer). */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isLearn = pathname.startsWith("/learn");

  return (
    <>
      {isHome || isLearn ? null : (
        // Drafting paper: a dot grid that fades out below the fold, under a faint amber key light.
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(90rem_42rem_at_50%_-10%,black,transparent_75%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-12%,color-mix(in_srgb,var(--lamp)_7%,transparent),transparent_70%)]" />
        </div>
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

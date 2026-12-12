import type { ReactNode } from "react";
import { SOCIAL } from "@/data/site";

function SocialIcon({ label }: { label: (typeof SOCIAL)[number]["label"] }): ReactNode {
  switch (label) {
    case "X / Twitter":
      return (
        <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "LinkedIn":
      return (
        <svg viewBox="0 0 24 24" className="size-[16px]" fill="currentColor" aria-hidden>
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
        </svg>
      );
    case "GitHub":
      return (
        <svg viewBox="0 0 24 24" className="size-[17px]" fill="currentColor" aria-hidden>
          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2" />
        </svg>
      );
    case "Book a call":
      return (
        <svg
          viewBox="0 0 24 24"
          className="size-[16px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case "Email":
      return (
        <svg
          viewBox="0 0 24 24"
          className="size-[16px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
  }
}

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="room pb-[max(env(safe-area-inset-bottom),2rem)]">
        <div className="border-t border-rule" />
        <div className="flex flex-wrap items-center justify-between gap-4 pt-7">
          <p className="kicker">Elsewhere</p>
          <nav aria-label="Elsewhere" className="flex items-center gap-2.5">
            {SOCIAL.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                {...(item.href.startsWith("mailto:")
                  ? {}
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className="flex size-9 items-center justify-center rounded-full border border-rule text-ink-2 transition-colors hover:border-ink/40 hover:bg-ink/[0.04] hover:text-ink"
              >
                <SocialIcon label={item.label} />
                <span className="sr-only">{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

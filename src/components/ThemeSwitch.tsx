"use client";

import { useTheme } from "next-themes";
import { useIsClient } from "@/lib/beam";

type Choice = "dark" | "light";

const OPTIONS: { value: Choice; label: string }[] = [
  { value: "dark", label: "Night" },
  { value: "light", label: "Day" },
];

function MoonGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden fill="none">
      <path
        d="M13.2 10.1A5.6 5.6 0 0 1 5.9 2.8a5.6 5.6 0 1 0 7.3 7.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SunGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden fill="none">
      <circle cx="8" cy="8" r="3" fill="currentColor" />
      <path
        d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M3.5 12.5l1.1-1.1M11.4 4.6l1.1-1.1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Night or Day, chosen by the visitor and remembered. A two-position machined switch. */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = useIsClient();
  const current: Choice | null = isClient
    ? resolvedTheme === "light"
      ? "light"
      : "dark"
    : null;

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={`well relative grid grid-cols-2 p-[3px] text-ink-3 ${className}`}
    >
      <span
        aria-hidden
        className="absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[0.45rem] bg-[linear-gradient(180deg,var(--metal-hi),var(--metal-lo))] shadow-[inset_0_1px_0_var(--chamfer),0_0_0_1px_var(--rule-2),0_2px_6px_rgb(0_0_0/0.3)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)]"
        style={{
          transform: current === "light" ? "translateX(100%)" : "translateX(0)",
          opacity: current ? 1 : 0,
        }}
      />
      {OPTIONS.map(({ value, label }) => {
        const active = current === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={`relative z-10 inline-flex h-7 w-8 items-center justify-center rounded-[0.45rem] transition-colors duration-300 ${
              active ? "text-lamp-ink" : "hover:text-ink-2"
            }`}
          >
            {value === "dark" ? <MoonGlyph /> : <SunGlyph />}
          </button>
        );
      })}
    </div>
  );
}

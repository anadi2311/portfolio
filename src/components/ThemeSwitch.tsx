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
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="none">
      <path
        d="M13.2 10.1A5.6 5.6 0 0 1 5.9 2.8a5.6 5.6 0 1 0 7.3 7.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SunGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden fill="none">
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

/** Night or Day, chosen by the visitor and remembered. Same control in every room. */
export function ThemeSwitch({
  className = "",
  onOcean = false,
}: {
  className?: string;
  /** Light strokes on a glass track so it reads over the shore sky. */
  onOcean?: boolean;
}) {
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
      className={`relative grid grid-cols-2 rounded-full p-0.5 text-[0.75rem] ${
        onOcean
          ? "border border-[#f4f1ea]/30 bg-[rgb(8_14_18/0.32)] text-[#f4f1ea]/75 backdrop-blur-sm"
          : "border border-rule bg-ink/[0.04] text-ink-3"
      } ${className}`}
    >
      <span
        aria-hidden
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-full transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] ${
          onOcean
            ? "bg-[#f4f1ea]/18 shadow-[inset_0_0_0_1px_rgb(244_241_234/0.28)]"
            : "bg-paper shadow-[0_1px_3px_rgb(0_0_0/0.14),inset_0_0_0_1px_var(--rule)]"
        }`}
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
            className={`relative z-10 inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-2.5 transition-colors duration-300 sm:px-3 ${
              active
                ? onOcean
                  ? "text-white"
                  : "text-ink"
                : onOcean
                  ? "hover:text-white"
                  : "hover:text-ink-2"
            }`}
          >
            <span
              className={`transition-colors duration-500 ${
                active ? (value === "dark" ? "text-[#f2c46b]" : "text-lamp") : ""
              }`}
            >
              {value === "dark" ? <MoonGlyph /> : <SunGlyph />}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

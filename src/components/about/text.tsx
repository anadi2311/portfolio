import { Fragment, type ReactNode } from "react";
import type { Role } from "@/data/about";

/** Stable anchor for a role or school in the log, so readouts can cite their source. */
export function logId(...parts: string[]) {
  return `log-${parts
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

export function roleId(role: Role) {
  return logId(role.org, role.title);
}

/** House voice has no em dashes; data copy keeps its meaning with a comma instead. */
export function tidy(text: string) {
  return text.replace(/\s+—\s+/g, ", ");
}

/**
 * Figures inside a sentence (~100×, $3M, 150+, +60%, 85.6%, 94th) render in full ink so a
 * skim of the log lands on the numbers. Everything else stays body ink.
 */
const FIGURE = /((?<![\w$£~+])[~+]?[$£]?\d(?:[\d,.]*\d)?(?:[kKMB](?![a-z]))?(?:×|%|\+|st|nd|rd|th)?)/g;

export function withFigures(text: string): ReactNode {
  const parts = tidy(text).split(FIGURE);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-medium text-ink">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

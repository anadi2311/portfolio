"use client";

import { useSyncExternalStore } from "react";

/**
 * Heading ids that currently have at least one saved highlight in this lesson.
 * Shared between LessonHighlightPaint (writer) and the TOC (reader).
 */
const listeners = new Set<() => void>();
let headingIds = new Set<string>();

function emit() {
  listeners.forEach((l) => l());
}

export function setHighlightHeadingIds(ids: Iterable<string>) {
  const next = new Set(
    [...ids].map((id) => id.replace(/^#/, "")).filter(Boolean),
  );
  let changed = next.size !== headingIds.size;
  if (!changed) {
    for (const id of next) {
      if (!headingIds.has(id)) {
        changed = true;
        break;
      }
    }
  }
  if (!changed) return;
  headingIds = next;
  emit();
}

export function clearHighlightHeadingIds() {
  if (headingIds.size === 0) return;
  headingIds = new Set();
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return headingIds;
}

const empty = new Set<string>();

export function useHighlightHeadingIds(): Set<string> {
  return useSyncExternalStore(subscribe, getSnapshot, () => empty);
}

/** Nearest preceding h2/h3/h4 with an id (selection is usually in a paragraph). */
export function findNearestHeadingId(from: Element | null): string | null {
  if (!from) return null;
  const direct = from.closest("h2, h3, h4");
  if (direct?.id) return direct.id;
  const section = from.closest("section[id]");
  if (section?.id) return section.id;

  let el: Element | null = from;
  while (el) {
    let sib: Element | null = el.previousElementSibling;
    while (sib) {
      if (/^H[2-4]$/.test(sib.tagName) && sib.id) return sib.id;
      const nested = sib.querySelector("h2[id], h3[id], h4[id]");
      if (nested?.id) return nested.id;
      sib = sib.previousElementSibling;
    }
    el = el.parentElement;
    if (el?.hasAttribute("data-lesson-body")) break;
  }
  return null;
}

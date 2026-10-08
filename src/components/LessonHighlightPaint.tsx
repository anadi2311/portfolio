"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef } from "react";
import {
  clearHighlightHeadingIds,
  setHighlightHeadingIds,
} from "@/lib/lessons/highlight-headings";
import {
  clearLessonHighlights,
  headingIdsForQuotes,
  paintLessonHighlights,
} from "@/lib/lessons/paint-highlights";

type SavedHighlight = {
  id: string;
  quote: string;
  headingId?: string | null;
};

/**
 * Loads DB highlights and paints them without mutating React MDX nodes
 * (CSS Highlight API / overlay). Re-applies when the lesson DOM changes.
 * Publishes heading ids so the TOC can mark sections with highlights.
 */
export function LessonHighlightPaint({ lessonSlug }: { lessonSlug: string }) {
  const { data: session, status } = useSession();
  const signedIn = status === "authenticated" && Boolean(session?.user?.id);
  const quotesRef = useRef<string[]>([]);
  const storedHeadingIdsRef = useRef<string[]>([]);
  const paintingRef = useRef(false);

  const body = useCallback(
    () => document.querySelector("[data-lesson-body]"),
    [],
  );

  const publishHeadings = useCallback(
    (quotes: string[], storedIds: string[]) => {
      const root = body();
      const inferred = root ? headingIdsForQuotes(root, quotes) : [];
      setHighlightHeadingIds([...storedIds, ...inferred]);
    },
    [body],
  );

  const apply = useCallback(
    (quotes: string[]) => {
      const root = body();
      if (!root || quotes.length === 0) return 0;
      if (paintingRef.current) return 0;
      paintingRef.current = true;
      try {
        const n = paintLessonHighlights(root, quotes);
        publishHeadings(quotes, storedHeadingIdsRef.current);
        return n;
      } finally {
        paintingRef.current = false;
      }
    },
    [body, publishHeadings],
  );

  useEffect(() => {
    if (!signedIn) {
      quotesRef.current = [];
      storedHeadingIdsRef.current = [];
      clearHighlightHeadingIds();
      const root = body();
      if (root) clearLessonHighlights(root);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];
    let observer: MutationObserver | null = null;

    const schedule = (quotes: string[], delay: number) => {
      timers.push(
        window.setTimeout(() => {
          if (!cancelled) apply(quotes);
        }, delay),
      );
    };

    (async () => {
      try {
        const res = await fetch(
          `/api/highlights?lesson=${encodeURIComponent(lessonSlug)}`,
          { credentials: "same-origin" },
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { highlights?: SavedHighlight[] };
        const rows = data.highlights ?? [];
        const quotes = rows.map((h) => h.quote);
        const storedIds = rows
          .map((h) => h.headingId)
          .filter((id): id is string => Boolean(id));
        if (cancelled) return;
        quotesRef.current = quotes;
        storedHeadingIdsRef.current = storedIds;
        if (quotes.length === 0) {
          clearHighlightHeadingIds();
          return;
        }
        apply(quotes);
        schedule(quotes, 200);
        schedule(quotes, 800);
        schedule(quotes, 2000);
      } catch {
        // Dev server restart / offline: skip paint; do not throw into React.
      }
    })();

    const root = body();
    if (root && typeof MutationObserver !== "undefined") {
      let debounce = 0;
      observer = new MutationObserver(() => {
        if (!quotesRef.current.length || paintingRef.current) return;
        window.clearTimeout(debounce);
        debounce = window.setTimeout(() => {
          if (!cancelled) apply(quotesRef.current);
        }, 120);
      });
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    const onSaved = (event: Event) => {
      const detail = (
        event as CustomEvent<{ quote: string; headingId?: string | null }>
      ).detail;
      if (!detail?.quote) return;
      quotesRef.current = [...quotesRef.current, detail.quote];
      if (detail.headingId) {
        storedHeadingIdsRef.current = [
          ...storedHeadingIdsRef.current,
          detail.headingId,
        ];
      }
      apply(quotesRef.current);
      schedule(quotesRef.current, 200);
    };
    window.addEventListener("lesson-highlight-saved", onSaved);

    const onResize = () => {
      if (quotesRef.current.length) apply(quotesRef.current);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      for (const t of timers) window.clearTimeout(t);
      observer?.disconnect();
      window.removeEventListener("lesson-highlight-saved", onSaved);
      window.removeEventListener("resize", onResize);
    };
  }, [signedIn, lessonSlug, apply, body]);

  return null;
}

"use client";

import Link from "next/link";
import { getSession, useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { findNearestHeadingId } from "@/lib/lessons/highlight-headings";

type Props = { lessonSlug: string };

/**
 * Select lesson body text → Save highlight.
 * Painting is handled by LessonHighlightPaint (always mounted).
 */
export function LessonHighlightTool({ lessonSlug }: Props) {
  const { data: session, status, update } = useSession();
  const [selection, setSelection] = useState<{
    quote: string;
    headingId: string | null;
  } | null>(null);
  const [modal, setModal] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const signedIn = status === "authenticated" && Boolean(session?.user?.id);

  const onMouseUp = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const quote = sel.toString().trim();
    if (quote.length < 2 || quote.length > 4000) return;

    const node = sel.anchorNode;
    const el =
      node instanceof Element ? node : (node?.parentElement ?? null);
    if (!el) return;

    if (!el.closest("[data-lesson-body]")) return;
    if (el.closest("nav, button, a, pre, .fd-codeblock")) return;
    if (el.closest('[aria-label="Save highlight"]')) return;

    setSelection({ quote, headingId: findNearestHeadingId(el) });
  }, []);

  useEffect(() => {
    document.addEventListener("mouseup", onMouseUp);
    return () => document.removeEventListener("mouseup", onMouseUp);
  }, [onMouseUp]);

  async function ensureSignedIn(): Promise<boolean> {
    if (signedIn) return true;
    if (status === "loading") {
      const fresh = await getSession();
      return Boolean(fresh?.user?.id);
    }
    const fresh = await getSession();
    if (fresh?.user?.id) {
      await update();
      return true;
    }
    return false;
  }

  async function save() {
    if (!selection) return;
    setBusy(true);
    setToast(null);
    try {
      const ok = await ensureSignedIn();
      if (!ok) {
        setModal(true);
        return;
      }

      const res = await fetch("/api/highlights", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug,
          quote: selection.quote,
          note: note || null,
          headingId: selection.headingId,
        }),
      });
      if (res.status === 401) {
        setModal(true);
        return;
      }
      if (!res.ok) {
        setToast("Could not save highlight.");
        return;
      }
      window.dispatchEvent(
        new CustomEvent("lesson-highlight-saved", {
          detail: {
            quote: selection.quote,
            headingId: selection.headingId,
          },
        }),
      );
      setToast("Saved in this lesson and under Account → Highlights.");
      setSelection(null);
      setNote("");
      window.getSelection()?.removeAllRanges();
      window.setTimeout(() => setToast(null), 4000);
    } catch {
      setToast("Could not reach the server. Refresh and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!selection && !modal && !toast) return null;

  return (
    <>
      {selection ? (
        <div
          className="fixed bottom-6 left-1/2 z-50 w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 rounded-lg border border-ink/15 bg-paper p-4 shadow-lg"
          role="dialog"
          aria-label="Save highlight"
        >
          <p className="line-clamp-3 text-sm text-ink">
            &ldquo;{selection.quote}&rdquo;
          </p>
          <label className="mt-3 block text-xs text-ink-3">
            Note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 w-full rounded border border-ink/15 bg-transparent px-2 py-1.5 text-sm text-ink"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || status === "loading"}
              onClick={() => void save()}
              className="rounded bg-ink px-3 py-1.5 text-sm text-paper disabled:opacity-60"
            >
              {signedIn || status === "loading"
                ? "Save highlight"
                : "Save (sign in)"}
            </button>
            <button
              type="button"
              className="rounded px-3 py-1.5 text-sm text-ink-2 underline"
              onClick={() => {
                setSelection(null);
                setNote("");
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      {modal ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="highlight-login-title"
        >
          <div className="w-full max-w-md rounded-lg border border-ink/10 bg-paper p-6 shadow-xl">
            <h2
              id="highlight-login-title"
              className="font-display text-xl text-ink"
            >
              Sign in to keep this highlight
            </h2>
            <p className="mt-2 text-sm text-ink-2">
              Reading stays free. Sign in only if you want this passage saved to
              your account across devices.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(`/learn/${lessonSlug}`)}`}
                className="rounded bg-ink px-4 py-2 text-sm text-paper"
              >
                Sign in
              </Link>
              <button
                type="button"
                className="rounded px-4 py-2 text-sm underline text-ink-2"
                onClick={() => {
                  setModal(false);
                  setSelection(null);
                }}
              >
                Keep reading
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <p
          className="fixed bottom-6 right-6 z-50 rounded border border-ink/10 bg-paper px-3 py-2 text-xs text-ink-2 shadow"
          role="status"
        >
          {toast}
        </p>
      ) : null}
    </>
  );
}

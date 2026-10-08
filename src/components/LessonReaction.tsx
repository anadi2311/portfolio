"use client";

import { useEffect, useState } from "react";

type LessonReactionProps = {
  /** Lesson slug like engineering/apis */
  slug: string;
};

type Status = "loading" | "ready" | "saving" | "error";

/**
 * Live specimen: lesson claps + visit count.
 * Clap is at the bottom of every published lesson ("Did this lesson land?").
 */
export function LessonReaction({ slug }: LessonReactionProps) {
  const [claps, setClaps] = useState(0);
  const [views, setViews] = useState(0);
  const [reacted, setReacted] = useState(false);
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<string | null>(null);

  const reactionsBase = `/api/lessons/${slug}/reactions`;
  const viewsBase = `/api/lessons/${slug}/views`;
  const startsBase = `/api/lessons/${slug}/starts`;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      setMessage(null);
      try {
        const [countRes, meRes, viewPost] = await Promise.all([
          fetch(reactionsBase, { credentials: "same-origin" }),
          fetch(`${reactionsBase}/me`, { credentials: "same-origin" }),
          fetch(viewsBase, { method: "POST", credentials: "same-origin" }),
          // First-open activation event (once per visitor); ignore body for UI.
          fetch(startsBase, { method: "POST", credentials: "same-origin" }),
        ]);
        if (!countRes.ok || !meRes.ok) {
          throw new Error("Could not load reactions.");
        }
        const countJson = (await countRes.json()) as { count: number };
        const meJson = (await meRes.json()) as { reacted: boolean };
        let viewCount = 0;
        if (viewPost.ok) {
          const viewJson = (await viewPost.json()) as { count: number };
          viewCount = viewJson.count;
        } else {
          const viewGet = await fetch(viewsBase, {
            credentials: "same-origin",
          });
          if (viewGet.ok) {
            const viewJson = (await viewGet.json()) as { count: number };
            viewCount = viewJson.count;
          }
        }
        if (cancelled) return;
        setClaps(countJson.count);
        setReacted(meJson.reacted);
        setViews(viewCount);
        setStatus("ready");
      } catch {
        if (cancelled) return;
        setStatus("error");
        setMessage("Reactions unavailable right now.");
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [reactionsBase, viewsBase, startsBase]);

  async function onReact() {
    if (status === "saving" || reacted) return;
    setStatus("saving");
    setMessage(null);
    try {
      const res = await fetch(reactionsBase, {
        method: "POST",
        credentials: "same-origin",
      });
      const body = (await res.json()) as {
        count?: number;
        created?: boolean;
        error?: { code: string; message: string };
      };

      if (res.status === 429) {
        setStatus("ready");
        setMessage(
          body.error?.message ??
            "Too many tries from this network. Wait a minute and try again.",
        );
        return;
      }

      if (!res.ok) {
        setStatus("ready");
        setMessage(body.error?.message ?? "Could not save your clap.");
        return;
      }

      if (typeof body.count === "number") setClaps(body.count);
      setReacted(true);
      setStatus("ready");
      if (body.created === false) {
        setMessage("You already clapped for this lesson.");
      }
    } catch {
      setStatus("ready");
      setMessage("Could not save your clap.");
    }
  }

  const busy = status === "loading" || status === "saving";

  return (
    <div
      id="lesson-reaction"
      className="not-prose my-10 flex flex-col gap-2 border-t border-ink/10 pt-8"
    >
      <p className="kicker text-ink-3">Did this lesson land?</p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => void onReact()}
          disabled={busy || reacted}
          aria-pressed={reacted}
          aria-label={
            reacted
              ? `You clapped for this lesson. ${claps} total`
              : `Clap for this lesson. ${claps} total`
          }
          className={`inline-flex items-center gap-2 rounded-sm border px-3 py-2 text-sm transition-colors ${
            reacted
              ? "border-ink/30 bg-ink/[0.04] text-ink"
              : "border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/[0.03]"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span aria-hidden className="text-base leading-none">
            👏
          </span>
          <span>{reacted ? "Clapped" : "Clap"}</span>
          <span className="tabular-nums text-ink-2">{claps}</span>
        </button>
        <p
          className="text-sm tabular-nums text-ink-2"
          aria-label={`${views} page views`}
        >
          {views} {views === 1 ? "view" : "views"}
        </p>
        {status === "loading" ? (
          <span className="text-xs text-ink-3">Loading…</span>
        ) : null}
      </div>
      {message ? <p className="text-xs text-ink-2">{message}</p> : null}
      <p className="text-xs text-ink-3">
        Tap Clap once per browser. Views count at most once per visitor per day.
        Network tab → Fetch/XHR, or{" "}
        <a
          href="/api-docs"
          className="text-link text-ink underline-offset-2 hover:underline"
        >
          API docs
        </a>
        .
      </p>
    </div>
  );
}

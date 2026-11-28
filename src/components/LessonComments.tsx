"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

type CommentRow = {
  id: string;
  body: string;
  createdAt: string;
  authorLabel: string;
  userId: string;
};

async function fetchLessonComments(
  lessonSlug: string,
): Promise<CommentRow[] | null> {
  try {
    const res = await fetch(
      `/api/comments?lesson=${encodeURIComponent(lessonSlug)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { comments: CommentRow[] };
    return data.comments;
  } catch {
    // Dev server restart / offline: leave the empty list; do not throw into React.
    return null;
  }
}

export function LessonComments({ lessonSlug }: { lessonSlug: string }) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<CommentRow[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const comments = await fetchLessonComments(lessonSlug);
    if (comments) setItems(comments);
  }, [lessonSlug]);

  useEffect(() => {
    let active = true;
    void fetchLessonComments(lessonSlug).then((comments) => {
      if (active && comments) setItems(comments);
    });
    return () => {
      active = false;
    };
  }, [lessonSlug]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (status !== "authenticated") {
      setError("Sign in to comment.");
      return;
    }
    if (!body.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug, body: body.trim() }),
      });
      if (!res.ok) {
        const data = (await res.json()) as {
          error?: { message?: string };
        };
        setError(data.error?.message ?? "Could not post.");
        return;
      }
      setBody("");
      await load();
    } catch {
      setError("Could not reach the server. Refresh and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    try {
      await fetch(`/api/comments/${id}`, { method: "DELETE" });
      await load();
    } catch {
      // ignore — list stays as-is until next successful load
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-12 border-t border-ink/10 pt-8" aria-label="Comments">
      <h2 className="text-lg font-medium text-ink">Comments</h2>
      <p className="mt-1 text-sm text-ink-3">
        Sign in to post. Authors and admins can delete. Reading the lesson stays
        free.
      </p>

      <ul className="mt-6 space-y-4">
        {items.length === 0 ? (
          <li className="text-sm text-ink-3">No comments yet.</li>
        ) : (
          items.map((c) => {
            const canDelete =
              session?.user?.id === c.userId || session?.user?.role === "admin";
            return (
              <li key={c.id} className="text-sm text-ink-2">
                <p className="text-xs text-ink-3">
                  {c.authorLabel}
                  {c.createdAt
                    ? ` · ${new Date(c.createdAt).toLocaleDateString()}`
                    : ""}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-ink">{c.body}</p>
                {canDelete ? (
                  <button
                    type="button"
                    disabled={busy}
                    className="mt-1 text-xs underline text-ink-3"
                    onClick={() => void remove(c.id)}
                  >
                    Delete
                  </button>
                ) : null}
              </li>
            );
          })
        )}
      </ul>

      {status === "authenticated" ? (
        <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-2">
          <label className="block text-sm text-ink-2">
            Add a comment
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              maxLength={4000}
              className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-sm text-ink"
              required
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="rounded bg-ink px-3 py-1.5 text-sm text-paper disabled:opacity-60"
          >
            Post
          </button>
        </form>
      ) : (
        <p className="mt-6 text-sm text-ink-3">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/learn/${lessonSlug}`)}`}
            className="underline"
          >
            Sign in
          </Link>{" "}
          to join the thread.
        </p>
      )}

      {error ? (
        <p className="mt-2 text-sm text-red-700 dark:text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

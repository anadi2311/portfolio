"use client";

import { useState, useTransition } from "react";
import {
  changePassword,
  revokeAllSessions,
  signOutAction,
} from "@/lib/auth/actions";
import { PASSWORD_HINT } from "@/lib/auth/password";

export function AccountForms({ hasPassword }: { hasPassword: boolean }) {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="mt-10 space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-ink">
          {hasPassword ? "Change password" : "Set a password"}
        </h2>
        <p className="text-xs text-ink-3">
          {hasPassword
            ? "Updating your password also signs other devices out. Leave current password blank if you signed in with a magic link and forgot it."
            : "You signed in with a magic link. Add a password if you want email-and-password sign-in too."}
        </p>
        <p className="text-xs text-ink-3">{PASSWORD_HINT}</p>
        <form
          className="space-y-3"
          action={(fd) => {
            setError(null);
            setMessage(null);
            start(async () => {
              const res = await changePassword(fd);
              if (!res.ok) setError(res.error);
              else
                setMessage(
                  "Password updated. Other devices must sign in again.",
                );
            });
          }}
        >
          {hasPassword ? (
            <label className="block text-sm text-ink-2">
              Current password
              <span className="font-normal text-ink-3"> (optional)</span>
              <input
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-ink"
              />
            </label>
          ) : (
            <input type="hidden" name="currentPassword" value="" />
          )}
          <label className="block text-sm text-ink-2">
            New password
            <input
              name="newPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-ink"
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="rounded bg-ink px-4 py-2.5 text-sm text-paper disabled:opacity-60"
          >
            Save password
          </button>
        </form>
        {message ? (
          <p className="text-sm text-ink-2" role="status">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-red-700 dark:text-red-300" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <section className="space-y-4 border-t border-ink/10 pt-8">
        <div>
          <h2 className="text-sm font-medium text-ink">Sign out</h2>
          <p className="mt-1 text-xs text-ink-3">
            Leave this browser, or kick every device if a session might be open
            elsewhere.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <form
            action={signOutAction}
            className="flex flex-col gap-2 rounded border border-ink/10 px-4 py-3"
          >
            <p className="text-sm font-medium text-ink">This browser</p>
            <p className="flex-1 text-xs text-ink-3">
              Ends only the session on this device.
            </p>
            <button
              type="submit"
              className="mt-1 self-start rounded bg-ink px-3.5 py-2 text-sm text-paper"
            >
              Sign out
            </button>
          </form>

          <form
            action={() => {
              setError(null);
              start(async () => {
                await revokeAllSessions();
              });
            }}
            className="flex flex-col gap-2 rounded border border-ink/10 px-4 py-3"
          >
            <p className="text-sm font-medium text-ink">All devices</p>
            <p className="flex-1 text-xs text-ink-3">
              Signs you out here and on phones, laptops, and other browsers.
            </p>
            <button
              type="submit"
              disabled={pending}
              className="mt-1 self-start rounded border border-ink/25 px-3.5 py-2 text-sm text-ink disabled:opacity-60"
            >
              Sign out everywhere
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

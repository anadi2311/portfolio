"use client";

import { signIn } from "next-auth/react";
import { useState, useTransition } from "react";
import {
  registerWithPassword,
  signInWithPassword,
  signInWithMagicLink,
} from "@/lib/auth/actions";
import { PASSWORD_HINT } from "@/lib/auth/password";

type Providers = {
  credentials: true;
  resend: boolean;
  google: boolean;
};

export function LoginForms({
  providers,
  callbackUrl,
}: {
  providers: Providers;
  callbackUrl: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [pending, start] = useTransition();

  return (
    <div className="mt-8 space-y-8">
      {providers.google ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-ink">Google</h2>
          <p className="text-xs text-ink-3">
            Authorization code flow via Google. We never see your Google
            password.
          </p>
          <button
            type="button"
            className="rounded border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink hover:border-ink/30"
            onClick={() => signIn("google", { callbackUrl })}
          >
            Continue with Google
          </button>
        </section>
      ) : (
        <p className="text-xs text-ink-3">
          Google sign-in appears when{" "}
          <code className="font-mono">AUTH_GOOGLE_ID</code> and{" "}
          <code className="font-mono">AUTH_GOOGLE_SECRET</code> are set.
        </p>
      )}

      <section className="space-y-3 border-t border-ink/10 pt-8">
        <h2 className="text-sm font-medium text-ink">Magic link (passwordless)</h2>
        <p className="text-xs text-ink-3">
          Prove inbox control. No password stored. Needs Resend (
          <code className="font-mono">AUTH_RESEND_KEY</code>).
        </p>
        {providers.resend ? (
          <form
            className="space-y-3"
            action={(fd) => {
              setError(null);
              start(async () => {
                fd.set("callbackUrl", callbackUrl);
                const res = await signInWithMagicLink(fd);
                if (!res.ok) setError(res.error);
              });
            }}
          >
            <label className="block text-sm text-ink-2">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-ink"
              />
            </label>
            <button
              type="submit"
              disabled={pending}
              className="rounded bg-ink px-4 py-2.5 text-sm text-paper disabled:opacity-60"
            >
              Email me a link
            </button>
          </form>
        ) : (
          <p className="text-xs text-ink-3">
            Set <code className="font-mono">AUTH_RESEND_KEY</code> (or{" "}
            <code className="font-mono">RESEND_API_KEY</code>) to enable.
          </p>
        )}
      </section>

      <section className="space-y-3 border-t border-ink/10 pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-sm font-medium text-ink">Email and password</h2>
          <button
            type="button"
            className="text-xs underline text-ink-3"
            onClick={() => {
              setMode(mode === "signin" ? "register" : "signin");
              setError(null);
            }}
          >
            {mode === "signin" ? "Create an account" : "Have an account? Sign in"}
          </button>
        </div>
        <p className="text-xs text-ink-3">
          {mode === "register"
            ? PASSWORD_HINT
            : "Use the password you set when you created the account."}
        </p>
        <form
          className="space-y-3"
          action={(fd) => {
            setError(null);
            start(async () => {
              fd.set("callbackUrl", callbackUrl);
              const res =
                mode === "register"
                  ? await registerWithPassword(fd)
                  : await signInWithPassword(fd);
              if (!res.ok) setError(res.error);
            });
          }}
        >
          {mode === "register" ? (
            <label className="block text-sm text-ink-2">
              Name (optional)
              <input
                name="name"
                type="text"
                autoComplete="name"
                className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-ink"
              />
            </label>
          ) : null}
          <label className="block text-sm text-ink-2">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-ink"
            />
          </label>
          <label className="block text-sm text-ink-2">
            Password
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              className="mt-1 w-full rounded border border-ink/15 bg-transparent px-3 py-2 text-ink"
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="rounded bg-ink px-4 py-2.5 text-sm text-paper disabled:opacity-60"
          >
            {mode === "register" ? "Create account" : "Sign in"}
          </button>
        </form>
      </section>

      {error ? (
        <p className="text-sm text-red-700 dark:text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

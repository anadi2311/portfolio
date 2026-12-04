"use client";

import { signIn, useSession } from "next-auth/react";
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

const fieldClass =
  "mt-1.5 w-full rounded-md border border-rule bg-transparent px-3 py-2.5 text-[0.9375rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-3 focus:border-lamp/55 focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--lamp)_18%,transparent)]";

function finishAuth(redirectTo: string) {
  window.location.assign(redirectTo);
}

export function LoginForms({
  providers,
  callbackUrl,
}: {
  providers: Providers;
  callbackUrl: string;
}) {
  const { update } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [pending, start] = useTransition();

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-display text-[2rem] leading-none tracking-[-0.02em] text-ink sm:text-[2.25rem]">
          {mode === "register" ? "Create account" : "Sign in"}
        </h1>
        <button
          type="button"
          className="mb-0.5 shrink-0 text-[0.8125rem] text-lamp-ink underline decoration-lamp/35 underline-offset-[0.28em] transition-colors hover:text-ink"
          onClick={() => {
            setMode(mode === "signin" ? "register" : "signin");
            setError(null);
            setMagicSent(false);
          }}
        >
          {mode === "signin" ? "Create an account" : "Sign in instead"}
        </button>
      </div>

      <p className="mt-3 text-[0.875rem] leading-relaxed text-ink-2">
        {mode === "register"
          ? "Highlights and comments stay with you across devices."
          : "Highlights and comments across devices."}
      </p>

      {providers.google && mode === "signin" ? (
        <div className="mt-6 space-y-4">
          <button
            type="button"
            className="btn-line w-full justify-center"
            onClick={() => signIn("google", { callbackUrl })}
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.16em] text-ink-3">
            <span className="h-px flex-1 bg-rule" />
            or
            <span className="h-px flex-1 bg-rule" />
          </div>
        </div>
      ) : null}

      <form
        className={`${providers.google && mode === "signin" ? "mt-4" : "mt-6"} space-y-3`}
        action={(fd) => {
          setError(null);
          start(async () => {
            fd.set("callbackUrl", callbackUrl);
            const res =
              mode === "register"
                ? await registerWithPassword(fd)
                : await signInWithPassword(fd);
            if (!res.ok) {
              setError(res.error);
              return;
            }
              try {
                await update();
              } catch {
                // Cookie is set; hard nav remounts SessionProvider.
              }
              finishAuth(res.redirectTo ?? callbackUrl);
            });
          }}
        >
        {mode === "register" ? (
          <label className="block text-[0.75rem] tracking-[0.02em] text-ink-2">
            Name
            <input
              name="name"
              type="text"
              autoComplete="name"
              className={fieldClass}
            />
          </label>
        ) : null}
        <label className="block text-[0.75rem] tracking-[0.02em] text-ink-2">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={fieldClass}
          />
        </label>
        <label className="block text-[0.75rem] tracking-[0.02em] text-ink-2">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            className={fieldClass}
          />
        </label>
        {mode === "register" ? (
          <p className="text-[0.7rem] leading-relaxed text-ink-3">
            {PASSWORD_HINT}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="btn-lamp mt-2 w-full justify-center disabled:opacity-60"
        >
          {pending
            ? mode === "register"
              ? "Creating…"
              : "Signing in…"
            : mode === "register"
              ? "Create account"
              : "Sign in"}
          <span className="arrow" aria-hidden>
            →
          </span>
        </button>
      </form>

      {providers.resend && mode === "signin" ? (
        <div className="mt-7">
          <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.16em] text-ink-3">
            <span className="h-px flex-1 bg-rule" />
            or
            <span className="h-px flex-1 bg-rule" />
          </div>

          {magicSent ? (
            <p
              className="mt-4 text-[0.875rem] leading-relaxed text-ink-2"
              role="status"
            >
              Check your inbox for the sign-in link.
            </p>
          ) : (
            <form
              className="mt-4 space-y-3"
              action={(fd) => {
                setError(null);
                start(async () => {
                  fd.set("callbackUrl", callbackUrl);
                  const res = await signInWithMagicLink(fd);
                  if (!res.ok) {
                    setError(res.error);
                    return;
                  }
                  setMagicSent(true);
                  if (res.redirectTo) {
                    window.location.assign(res.redirectTo);
                  }
                });
              }}
            >
              <label className="block text-[0.75rem] tracking-[0.02em] text-ink-2">
                Email for magic link
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={fieldClass}
                />
              </label>
              <button
                type="submit"
                disabled={pending}
                className="btn-line w-full justify-center disabled:opacity-60"
              >
                Email me a link
              </button>
            </form>
          )}
        </div>
      ) : null}

      {error ? (
        <p
          className="mt-5 text-[0.8125rem] leading-relaxed text-red-700 dark:text-red-300"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

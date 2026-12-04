"use client";

import { signIn, useSession } from "next-auth/react";
import { useState, useTransition, type CSSProperties } from "react";
import {
  registerWithPassword,
  signInWithPassword,
  signInWithMagicLink,
} from "@/lib/auth/actions";
import { LoginSpecimen, type AuthMethod, type AuthMode, type TracePhase } from "./AuthSpecimen";
import type { AuthLesson } from "./authLesson";
import { FieldLabel, PanelStrip, Readout } from "./AuthUI";
import { PasswordField } from "./PasswordField";
import "./auth.css";

type Providers = {
  credentials: true;
  resend: boolean;
  google: boolean;
};

const FIELD = "auth-field h-11 w-full px-3.5 text-[0.9375rem]";

function finishAuth(redirectTo: string) {
  window.location.assign(redirectTo);
}

/** Two-position machined switch: sign in, or create an account. */
function ModeSwitch({ mode, onChange }: { mode: AuthMode; onChange: (mode: AuthMode) => void }) {
  return (
    <div role="group" aria-label="Sign in or create an account" className="well relative grid grid-cols-2 p-[3px] normal-case tracking-normal">
      <span
        aria-hidden
        className="absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[0.45rem] bg-[linear-gradient(180deg,var(--metal-hi),var(--metal-lo))] shadow-[inset_0_1px_0_var(--chamfer),0_0_0_1px_var(--rule-2),0_2px_6px_rgb(0_0_0/0.3)] transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none"
        style={{ transform: mode === "register" ? "translateX(100%)" : "translateX(0)" }}
      />
      {(["signin", "register"] as const).map((value) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(value)}
            className={`relative z-10 inline-flex h-7 items-center justify-center whitespace-nowrap rounded-[0.45rem] px-2.5 font-sans text-[0.75rem] font-medium transition-colors duration-300 sm:px-3 ${
              active ? "text-ink" : "text-ink-3 hover:text-ink-2"
            }`}
          >
            {value === "signin" ? "Sign in" : "Create account"}
          </button>
        );
      })}
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-ink-3">
      <span className="h-px flex-1 bg-rule" />
      or
      <span className="h-px flex-1 bg-rule" />
    </div>
  );
}

/** Small spinner for pending buttons: a machined ring with one lit segment. */
function Spinner() {
  return (
    <span
      aria-hidden
      className="inline-block size-3.5 rounded-full border-[1.5px] border-current border-r-transparent opacity-80 motion-safe:animate-spin"
    />
  );
}

export function LoginForms({
  providers,
  callbackUrl,
  notice,
  lesson,
}: {
  providers: Providers;
  callbackUrl: string;
  /** Message for an ?error= from Auth.js redirects, worded by the page. */
  notice?: string | null;
  lesson: AuthLesson | null;
}) {
  const { update } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [pending, start] = useTransition();
  // Presentation only: which form ran last, whether it finished, and what to put back
  // in the fields after React resets the form on an error.
  const [method, setMethod] = useState<AuthMethod>("password");
  const [done, setDone] = useState(false);
  const [last, setLast] = useState({ name: "", email: "", magicEmail: "" });

  const phase: TracePhase = pending ? "pending" : done ? "done" : error ? "error" : "idle";
  const passwordError = error && method === "password" ? error : null;
  const magicError = error && method === "magic" ? error : null;
  // Ring the field the message is about ("Wrong email or password." rings both).
  const emailInvalid = Boolean(passwordError && /email/i.test(passwordError));
  const passwordInvalid = Boolean(passwordError && /password/i.test(passwordError));
  const busyPassword = pending && method === "password";
  const busyMagic = pending && method === "magic";

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    setMode(next);
    setError(null);
    setMagicSent(false);
    setDone(false);
    setMethod("password");
  };

  const led =
    phase === "pending"
      ? "is-lamp is-live"
      : phase === "error"
        ? "is-fault"
        : phase === "done"
          ? "is-ok"
          : "is-lamp";
  const statusWord =
    phase === "pending"
      ? "Checking"
      : phase === "error"
        ? "Rejected"
        : phase === "done"
          ? method === "magic"
            ? "Link sent"
            : "Signed in"
          : mode === "register"
            ? "New account"
            : "Ready";

  return (
    <div className="mt-8 grid items-start gap-10 sm:mt-10 lg:grid-cols-[minmax(0,29rem)_minmax(0,1fr)] lg:gap-12 xl:gap-20">
      <section
        aria-labelledby="auth-title"
        className="panel rise overflow-hidden"
        style={{ "--rise-delay": "60ms" } as CSSProperties}
      >
        <PanelStrip
          start={
            <>
              <span aria-hidden className={`led ${led}`} />
              <span className="text-ink-2 max-sm:hidden">Auth</span>
              <span aria-hidden className="max-sm:hidden">·</span>
              <span className="truncate">{statusWord}</span>
            </>
          }
          end={<ModeSwitch mode={mode} onChange={switchMode} />}
        />

        <div className="px-5 pb-7 pt-6 sm:px-7 sm:pb-8 sm:pt-7">
          {notice ? (
            <Readout tone="fault" role="alert" className="mb-6">
              {notice}
            </Readout>
          ) : null}

          <h1 id="auth-title" className="display text-[clamp(2rem,2.6vw,2.375rem)]">
            {mode === "register" ? "Create an account" : "Sign in"}
          </h1>
          <p className="mt-3 text-[0.9375rem] leading-6 text-ink-2">
            {mode === "register"
              ? "Free. It keeps your highlights and comments on every device."
              : "Pick up your highlights and comments on any device."}
          </p>

          {providers.google && mode === "signin" ? (
            <div className="mt-6 space-y-5">
              <button
                type="button"
                className="btn-line w-full justify-between"
                onClick={() => signIn("google", { callbackUrl })}
              >
                Continue with Google
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-3">OAuth</span>
              </button>
              <Divider />
            </div>
          ) : null}

          <form
            className={`${providers.google && mode === "signin" ? "mt-5" : "mt-7"} space-y-5`}
            aria-busy={busyPassword || undefined}
            action={(fd) => {
              setError(null);
              setDone(false);
              setMethod("password");
              setLast((l) => ({
                ...l,
                name: String(fd.get("name") ?? ""),
                email: String(fd.get("email") ?? ""),
              }));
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
                setDone(true);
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
              <div>
                <FieldLabel htmlFor="auth-name" hint="Optional">
                  Name
                </FieldLabel>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  defaultValue={last.name}
                  placeholder="Shown on your comments"
                  aria-describedby="auth-name-note"
                  className={FIELD}
                />
                <p id="auth-name-note" className="mt-2 font-mono text-[0.6875rem] leading-4 text-ink-3">
                  Without one, comments show the part of your email before the @.
                </p>
              </div>
            ) : null}

            <div>
              <FieldLabel htmlFor="auth-email">Email</FieldLabel>
              <input
                id="auth-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                defaultValue={last.email}
                placeholder="you@domain.com"
                spellCheck={false}
                aria-invalid={emailInvalid || undefined}
                className={FIELD}
              />
            </div>

            <PasswordField
              id="auth-password"
              name="password"
              label="Password"
              hint={mode === "register" ? "8+ chars · 1 special" : undefined}
              required
              minLength={8}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              rules={mode === "register"}
              invalid={passwordInvalid}
            />

            {passwordError ? (
              <Readout tone="fault" role="alert">
                {passwordError}
              </Readout>
            ) : null}

            <button
              type="submit"
              disabled={pending}
              className="btn-lamp w-full justify-center disabled:cursor-wait disabled:opacity-70"
            >
              {busyPassword ? (
                <>
                  <Spinner />
                  {mode === "register" ? "Creating…" : "Signing in…"}
                </>
              ) : (
                <>
                  {mode === "register" ? "Create account" : "Sign in"}
                  <span className="arrow" aria-hidden>
                    →
                  </span>
                </>
              )}
            </button>
          </form>

          {providers.resend && mode === "signin" ? (
            <div className="mt-7 space-y-5">
              <Divider />

              {magicSent ? (
                <Readout tone="lamp" role="status">
                  Check your inbox for the sign-in link.
                </Readout>
              ) : (
                <form
                  className="space-y-3"
                  aria-busy={busyMagic || undefined}
                  action={(fd) => {
                    setError(null);
                    setDone(false);
                    setMethod("magic");
                    setLast((l) => ({ ...l, magicEmail: String(fd.get("email") ?? "") }));
                    start(async () => {
                      fd.set("callbackUrl", callbackUrl);
                      const res = await signInWithMagicLink(fd);
                      if (!res.ok) {
                        setError(res.error);
                        return;
                      }
                      setDone(true);
                      setMagicSent(true);
                      if (res.redirectTo) {
                        window.location.assign(res.redirectTo);
                      }
                    });
                  }}
                >
                  <FieldLabel htmlFor="auth-magic-email" hint="No password">
                    Email me a sign-in link
                  </FieldLabel>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      id="auth-magic-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      defaultValue={last.magicEmail}
                      placeholder="you@domain.com"
                      spellCheck={false}
                      aria-invalid={magicError ? true : undefined}
                      className={`${FIELD} sm:flex-1`}
                    />
                    <button
                      type="submit"
                      disabled={pending}
                      className="btn-line h-11 shrink-0 justify-center disabled:cursor-wait disabled:opacity-70"
                    >
                      {busyMagic ? (
                        <>
                          <Spinner />
                          Sending…
                        </>
                      ) : (
                        "Email me a link"
                      )}
                    </button>
                  </div>
                  {magicError ? (
                    <Readout tone="fault" role="alert">
                      {magicError}
                    </Readout>
                  ) : null}
                </form>
              )}
            </div>
          ) : null}
        </div>

        <PanelStrip
          foot
          start={<span>Auth.js · JWT session</span>}
          end={<span>14-day cookie</span>}
        />
      </section>

      <div className="rise" style={{ "--rise-delay": "160ms" } as CSSProperties}>
        <LoginSpecimen lesson={lesson} mode={mode} method={method} phase={phase} />
      </div>
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import type { AuthLesson } from "./authLesson";
import { Trace, type StepState, type TraceStep } from "./AuthUI";

/*
 * The login is the worked example in the auth lesson, so the page shows its own
 * mechanism: a drawing sheet beside the form. Every line below matches src/auth.ts
 * and src/lib/auth/actions.ts (bcrypt cost 12, JWT session, 14-day maxAge,
 * sessionVersion revoke). Keep it that way when auth changes.
 */

export type AuthMode = "signin" | "register";
export type AuthMethod = "password" | "magic";
export type TracePhase = "idle" | "pending" | "error" | "done";

type StepCopy = Omit<TraceStep, "state">;

/** The five steps of a sign-in, worded for the path being taken. */
export function authSteps(mode: AuthMode, method: AuthMethod): StepCopy[] {
  const verify: StepCopy =
    method === "magic"
      ? {
          key: "verify",
          label: "Verify",
          code: "Resend · one-time link",
          detail: "A link is emailed to you. It works once and expires soon.",
        }
      : mode === "register"
        ? {
            key: "verify",
            label: "Verify",
            code: "bcrypt.hash · cost 12",
            detail: "Your password is salted and hashed before the row is written. The plain text is never stored.",
          }
        : {
            key: "verify",
            label: "Verify",
            code: "bcrypt.compare · cost 12",
            detail: "Your password is checked against a salted hash. The plain text is never stored.",
          };

  return [
    {
      key: "send",
      label: "Send",
      code: "POST /login · server action",
      detail:
        method === "magic"
          ? "Your email posts to a server action. In production, TLS encrypts the trip."
          : "The form posts to a server action. In production, TLS encrypts the trip.",
    },
    verify,
    {
      key: "issue",
      label: "Issue",
      code: "JWT · sub, role, sessionVersion",
      detail: "Auth.js encrypts your claims with the server secret.",
    },
    {
      key: "keep",
      label: "Keep",
      code: "HttpOnly · SameSite=Lax · 14 d",
      detail: "The session rides in a cookie that page scripts cannot read.",
    },
    {
      key: "revoke",
      label: "Revoke",
      code: "sessionVersion + 1",
      detail: "Later, Sign out everywhere bumps the version, so every older token stops working.",
    },
  ];
}

/** Apply node states to the steps, in order. Missing states read as idle; the last step is "later". */
export function withStates(steps: StepCopy[], states: StepState[]): TraceStep[] {
  return steps.map((step, i) => ({
    ...step,
    state: states[i] ?? (i === steps.length - 1 ? "later" : "idle"),
  }));
}

/** Drawing sheet: registration marks, a mono kicker with the lesson code, and a lesson footer. */
export function SpecimenSheet({
  lesson,
  labelledBy,
  heading,
  children,
  footnote,
  className = "",
}: {
  lesson: AuthLesson | null;
  labelledBy?: string;
  heading?: ReactNode;
  children: ReactNode;
  footnote?: ReactNode;
  className?: string;
}) {
  return (
    <aside
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : "How this sign-in works"}
      className={`reg relative px-5 py-7 [--reg-size:12px] sm:px-8 sm:py-9 lg:px-10 ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="kicker flex items-center gap-3">
          <span className="text-ink-2">Specimen</span>
          <span aria-hidden className="h-px w-6 bg-rule-2" />
          How to build
        </p>
        {lesson ? <span className="tag">{lesson.code}</span> : null}
      </div>

      {heading}

      <div className="mt-7">{children}</div>

      {lesson ? (
        <div className="mt-8 flex flex-col gap-4 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.875rem] leading-6 text-ink-2">
            <span className="flex items-center gap-2">
              <span aria-hidden className="led is-fault !size-[6px]" />
              <span className="text-ink">&ldquo;{lesson.symptom}&rdquo;</span>
            </span>
            <span aria-hidden className="text-ink-3">
              →
            </span>
            <span className="sr-only">is filled by</span>
            <span className="font-medium text-ink">{lesson.piece}</span>
          </p>
          <Link href={lesson.href} className="btn-line shrink-0 self-start sm:self-auto">
            {footnote ?? <>Open lesson {lesson.code}</>}
            <span aria-hidden className="arrow">
              →
            </span>
          </Link>
        </div>
      ) : null}
    </aside>
  );
}

const ACCESS: { label: string; visitor: boolean }[] = [
  { label: "Read every lesson", visitor: true },
  { label: "Clap for a lesson", visitor: true },
  { label: "Save highlights", visitor: false },
  { label: "Post comments", visitor: false },
];

function Mark({ on, unlocked = false }: { on: boolean; unlocked?: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className={`mx-auto block size-[0.5rem] rounded-full ${
          !on
            ? "shadow-[inset_0_0_0_1px_var(--ink-3)] opacity-70"
            : unlocked
              ? "bg-lamp shadow-[0_0_0_3px_color-mix(in_srgb,var(--lamp)_18%,transparent),0_0_10px_color-mix(in_srgb,var(--lamp)_55%,transparent)]"
              : "bg-ink-2"
        }`}
      />
      <span className="sr-only">{on ? "Yes" : "No"}</span>
    </>
  );
}

/** Authorization, drawn as a table: what a visitor may do, and what signing in adds. */
export function AccessMatrix() {
  return (
    <div>
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">What signing in unlocks</caption>
        <thead>
          <tr className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-3">
            <th scope="col" className="pb-2.5 font-normal">
              Access
            </th>
            <th scope="col" className="w-[4.75rem] pb-2.5 text-center font-normal">
              Visitor
            </th>
            <th scope="col" className="w-[4.75rem] pb-2.5 text-center font-normal">
              Signed in
            </th>
          </tr>
        </thead>
        <tbody>
          {ACCESS.map((row) => (
            <tr key={row.label} className="border-t border-rule">
              <th
                scope="row"
                className={`py-2.5 text-[0.875rem] font-normal ${row.visitor ? "text-ink-2" : "text-ink"}`}
              >
                {row.label}
              </th>
              <td className="py-2.5">
                <Mark on={row.visitor} />
              </td>
              <td className="py-2.5">
                <Mark on unlocked={!row.visitor} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 border-t border-rule pt-3 text-[0.8125rem] leading-5 text-ink-2">
        Reading stays free. An account only adds the parts that need to remember you.
      </p>
    </div>
  );
}

/** The login page's sheet: its own trace, live with the form, and the access table. */
export function LoginSpecimen({
  lesson,
  mode,
  method,
  phase,
}: {
  lesson: AuthLesson | null;
  mode: AuthMode;
  method: AuthMethod;
  phase: TracePhase;
}) {
  const steps = authSteps(mode, method);
  const states: StepState[] =
    phase === "pending"
      ? ["scan", "scan", "scan", "scan"]
      : phase === "error"
        ? ["ok", "fault"]
        : phase === "done"
          ? method === "magic"
            ? ["ok", "active"]
            : ["ok", "ok", "ok", "ok"]
          : [];

  const status =
    phase === "pending"
      ? "In flight"
      : phase === "error"
        ? "No session issued"
        : phase === "done"
          ? method === "magic"
            ? "Link sent"
            : "Session issued"
          : "Ready";
  const tone =
    phase === "pending" || (phase === "done" && method === "magic")
      ? "is-lamp is-live"
      : phase === "error"
        ? "is-fault"
        : phase === "done"
          ? "is-ok"
          : "";
  const action = mode === "register" ? "Create account" : "Sign in";

  return (
    <SpecimenSheet
      lesson={lesson}
      labelledBy="specimen-title"
      heading={
        <>
          <h2 id="specimen-title" className="display mt-5 text-[clamp(1.875rem,2.9vw,2.75rem)]">
            This login is a <em>lesson</em>.
          </h2>
          <p className="mt-4 max-w-[34rem] text-[0.9375rem] leading-6 text-ink-2">
            The sign-in form is the worked example in{" "}
            {lesson ? (
              <Link href={lesson.href} className="text-link text-ink">
                {lesson.title}
              </Link>
            ) : (
              "the auth lesson"
            )}
            . Here is what happens when you press <span className="text-ink">{action}</span>.
          </p>
        </>
      }
    >
      <Trace
        title={`Trace · ${method === "magic" ? "magic link" : mode === "register" ? "new account" : "sign in"}`}
        status={status}
        tone={tone}
        running={phase === "pending"}
        steps={withStates(steps, states)}
      />
      <div className="mt-8">
        <AccessMatrix />
      </div>
    </SpecimenSheet>
  );
}

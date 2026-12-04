import type { CSSProperties, ReactNode } from "react";

/*
 * Small parts shared by the sign-in and account rooms. No hooks, so server pages
 * and client forms can both use them.
 */

/** Tick marks from the PageIntro baseline, so every room starts on the same ruler. */
function Ticks() {
  return (
    <span aria-hidden className="flex items-center gap-1.5">
      <span className="h-2 w-px bg-ink-3" />
      <span className="h-1 w-px bg-ink-3/60" />
      <span className="h-1 w-px bg-ink-3/60" />
      <span className="h-1 w-px bg-ink-3/60" />
      <span className="h-2 w-px bg-ink-3" />
    </span>
  );
}

/** Ruled baseline at the top of an auth room: ticks, a mono trail, right-aligned meta. */
export function AuthRule({ trail, meta }: { trail: ReactNode; meta?: ReactNode }) {
  return (
    <div className="rise flex items-center justify-between gap-6 border-b border-rule pb-3 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink-3">
      <span className="flex min-w-0 items-center gap-3">
        <Ticks />
        <span className="flex min-w-0 items-center gap-2 truncate">{trail}</span>
      </span>
      {meta ? <span className="shrink-0 text-right max-sm:hidden">{meta}</span> : null}
    </div>
  );
}

/** Engraved strip across the top (or foot) of a machined panel. */
export function PanelStrip({
  start,
  end,
  foot = false,
  className = "",
}: {
  start: ReactNode;
  end?: ReactNode;
  foot?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex min-h-12 items-center justify-between gap-2.5 px-3.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-3 sm:gap-4 sm:px-6 ${
        foot ? "border-t border-rule py-3" : "border-b border-rule py-2"
      } ${className}`}
    >
      <span className="flex min-w-0 items-center gap-2.5">{start}</span>
      {end ? <span className="flex shrink-0 items-center gap-2">{end}</span> : null}
    </div>
  );
}

export type Tone = "fault" | "ok" | "lamp";

/** One-line status readout: an LED and a message in a recessed strip. */
export function Readout({
  tone,
  role,
  children,
  className = "",
}: {
  tone: Tone;
  role?: "alert" | "status";
  children: ReactNode;
  className?: string;
}) {
  const ring =
    tone === "fault"
      ? "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fault)_45%,transparent)] bg-fault/[0.07]"
      : tone === "ok"
        ? "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ok)_40%,transparent)] bg-ok/[0.06]"
        : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--lamp)_45%,transparent)] bg-lamp/[0.07]";
  return (
    <p
      role={role}
      className={`flex items-start gap-3 rounded-[0.55rem] px-3.5 py-3 text-[0.8125rem] leading-5 text-ink ${ring} ${className}`}
    >
      <span aria-hidden className={`led is-${tone} mt-[0.4rem]`} />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/** Label row for a field: a clear label on the left, a mono hint on the right. */
export function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor: string;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[0.8125rem] font-medium tracking-[-0.005em] text-ink">
        {children}
      </label>
      {hint ? (
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink-3">{hint}</span>
      ) : null}
    </div>
  );
}

/** Mono section label with an index, e.g. "01 — Activity". */
export function SectionLabel({
  index,
  children,
  end,
  id,
}: {
  index: string;
  children: ReactNode;
  end?: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-rule pb-3">
      <h2 id={id} className="kicker flex items-center gap-3">
        <span className="text-ink-2">{index}</span>
        <span aria-hidden className="h-px w-6 bg-rule-2" />
        {children}
      </h2>
      {end ? <div className="shrink-0">{end}</div> : null}
    </div>
  );
}

/* ---------------------------------------------------------------------------------- */
/* Trace: the auth path drawn as a rail with one node per step.                       */
/* ---------------------------------------------------------------------------------- */

export type StepState = "idle" | "scan" | "ok" | "fault" | "active" | "later";

export type TraceStep = {
  key: string;
  label: string;
  /** Mono spec on the right: the real mechanism, e.g. "bcrypt.compare · cost 12". */
  code: string;
  detail: ReactNode;
  state: StepState;
};

function Node({ state, index }: { state: StepState; index: number }) {
  const base = "relative z-10 mt-[0.3rem] block size-[0.5625rem] rotate-45 rounded-[2px]";
  if (state === "scan") {
    return <span aria-hidden className={`${base} auth-node-scan`} style={{ "--i": index } as CSSProperties} />;
  }
  const look: Record<Exclude<StepState, "scan">, string> = {
    idle: "bg-paper shadow-[inset_0_0_0_1px_var(--ink-3)]",
    later: "bg-paper shadow-[inset_0_0_0_1px_var(--rule-2)]",
    ok: "bg-ok shadow-[0_0_0_3px_color-mix(in_srgb,var(--ok)_16%,transparent),0_0_10px_color-mix(in_srgb,var(--ok)_55%,transparent)]",
    fault:
      "bg-fault shadow-[0_0_0_3px_color-mix(in_srgb,var(--fault)_16%,transparent),0_0_12px_color-mix(in_srgb,var(--fault)_65%,transparent)]",
    active:
      "bg-lamp shadow-[0_0_0_3px_color-mix(in_srgb,var(--lamp)_18%,transparent),0_0_12px_color-mix(in_srgb,var(--lamp)_60%,transparent)] motion-safe:animate-[led-breathe_2.4s_ease-in-out_infinite]",
  };
  return <span aria-hidden className={`${base} ${look[state]}`} />;
}

const STATE_WORD: Record<StepState, string> = {
  idle: "waiting",
  scan: "in progress",
  ok: "done",
  fault: "failed",
  active: "current step",
  later: "later",
};

export function Trace({
  title,
  status,
  tone,
  steps,
  running = false,
}: {
  title: ReactNode;
  status: ReactNode;
  /** LED classes for the status, e.g. "is-lamp is-live". Empty for idle. */
  tone: string;
  steps: TraceStep[];
  /** Run the lit signal down the rail (a request is in flight). */
  running?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4 border-b border-rule pb-2.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-3">
        <span className="truncate">{title}</span>
        <span className="flex shrink-0 items-center gap-2 text-ink-2">
          <span aria-hidden className={`led ${tone} !size-[6px]`} />
          {status}
        </span>
      </div>
      <ol className="relative">
        <span aria-hidden className="absolute bottom-6 left-[0.28rem] top-6 w-px overflow-hidden bg-rule-2">
          {running ? <span className="auth-signal absolute inset-x-0 top-0 h-1/4" /> : null}
        </span>
        {steps.map((step, i) => (
          <li
            key={step.key}
            className={`relative grid grid-cols-[0.5625rem_minmax(0,1fr)] gap-x-4 py-3 transition-opacity duration-300 ${
              step.state === "later" ? "opacity-70" : ""
            }`}
          >
            <Node state={step.state} index={i} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <span className="flex items-baseline gap-2.5 text-[0.875rem] font-medium tracking-[-0.005em] text-ink">
                  <span className="font-mono text-[0.625rem] tracking-[0.08em] text-ink-3">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step.label}
                  <span className="sr-only">({STATE_WORD[step.state]})</span>
                </span>
                <code className="font-mono text-[0.6875rem] tracking-[0.01em] text-ink-3">{step.code}</code>
              </div>
              <p className="mt-1 text-[0.8125rem] leading-5 text-ink-2">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

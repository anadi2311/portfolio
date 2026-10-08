import * as Sentry from "@sentry/nextjs";

let initialized = false;

/** Init Sentry once when SENTRY_DSN is set. Safe no-op otherwise. */
export function initSentry(): void {
  if (initialized) return;
  const dsn = process.env.SENTRY_DSN?.trim();
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT?.trim() || process.env.NODE_ENV,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? "0"),
  });
  initialized = true;
}

export function captureException(err: unknown): void {
  initSentry();
  if (!process.env.SENTRY_DSN?.trim()) return;
  Sentry.captureException(err);
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LessonFigure } from "./LessonFigure";

// Hand-drawn notebook theme tokens from .cursor/skills/diagram-theme/references/tokens.md
// Source: lesson framework diagrams adapted for observability desks, pull vs push metrics, and 4-layer triage.
const PAPER = "#FCFAF2";
const INK = "#2E2B29";
const HIGHLIGHT = "#FAED8C";
const DIAGRAM_FONT = "var(--font-caveat), 'Caveat', cursive";

function PaperFigure({
  title,
  alt,
  caption,
  children,
  viewBox = "0 0 920 420",
}: {
  title: string;
  alt: string;
  caption: ReactNode;
  children: ReactNode;
  viewBox?: string;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const svg = (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={alt}
      className="w-full rounded-md"
      style={{ background: PAPER }}
    >
      <title>{title}</title>
      {children}
    </svg>
  );

  return (
    <>
      <figure className="my-8 not-prose">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative mx-auto block w-full max-w-3xl cursor-zoom-in rounded-md border border-zinc-200 bg-white text-left transition hover:border-zinc-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          aria-label={`Expand diagram: ${alt}`}
        >
          {svg}
          <span
            className="pointer-events-none absolute right-2 bottom-2 rounded bg-zinc-900/75 px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100"
            aria-hidden
          >
            Click to expand
          </span>
        </button>
        <figcaption className="mt-2 text-center text-sm text-zinc-500">
          {caption}
        </figcaption>
      </figure>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="fixed top-1/2 left-1/2 z-[150] m-0 max-h-[100dvh] w-[min(100%,72rem)] max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border-0 bg-transparent p-0 shadow-none backdrop:bg-black/70 open:flex open:flex-col open:items-center open:justify-center"
      >
        <div className="relative flex max-h-[92dvh] w-full flex-col items-center gap-3 rounded-xl bg-white p-3 sm:p-4">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-2 right-2 z-10 rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white"
          >
            Close
          </button>
          <div className="max-h-[85dvh] w-full overflow-auto">{svg}</div>
          <p className="text-center text-sm text-zinc-600">{caption}</p>
        </div>
      </dialog>
    </>
  );
}

function Box({
  x,
  y,
  w,
  h,
  label,
  sub,
  highlight = false,
  dashed = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  highlight?: boolean;
  dashed?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={highlight ? HIGHLIGHT : PAPER}
        stroke={INK}
        strokeWidth={2}
        strokeDasharray={dashed ? "6 4" : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 5 : y + h / 2 + 5}
        textAnchor="middle"
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        {label}
      </text>
      {sub ? (
        <text
          x={x + w / 2}
          y={y + h / 2 + 15}
          textAnchor="middle"
          fill={INK}
          fontSize={13}
          fontFamily={DIAGRAM_FONT}
          opacity={0.78}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function ArrowDefs({ id = "obs-arrow" }: { id?: string }) {
  return (
    <defs>
      <marker
        id={id}
        markerWidth="8"
        markerHeight="8"
        refX="6"
        refY="3"
        orient="auto"
      >
        <path d="M0,0 L6,3 L0,6 Z" fill={INK} />
      </marker>
    </defs>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  dashed = false,
  markerId = "obs-arrow",
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dashed?: boolean;
  markerId?: string;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={INK}
      strokeWidth={2}
      strokeDasharray={dashed ? "5 4" : undefined}
      markerEnd={`url(#${markerId})`}
    />
  );
}

/** One clap POST feeding four separate signal stores: Postgres, Loki, Prometheus, and Sentry. */
export function ObservabilityFourDesksDiagram() {
  return (
    <PaperFigure
      title="One clap POST feeding four signal stores"
      alt="Diagram showing a browser sending POST /api/.../reactions to Next.js, which writes a product row to Postgres, pushes a JSON log line to Loki, updates counters and latency histograms in Prometheus, and sends exceptions to Sentry, while Grafana queries Loki and Prometheus for charts and alerts."
      caption="Lesson framework: one user click feeds four separate stores so product analytics, request debugging, latency charts, and stack traces never collide."
      viewBox="0 0 920 430"
    >
      <rect width="920" height="430" fill={PAPER} />
      <ArrowDefs id="desks-arrow" />
      <text
        x={460}
        y={36}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        One clap POST feeds four separate stores
      </text>

      <Box x={30} y={168} w={150} h={74} label="Jordan's browser" sub="POST .../reactions" />
      <Arrow x1={180} y1={205} x2={224} y2={205} markerId="desks-arrow" />

      <Box
        x={228}
        y={156}
        w={166}
        h={98}
        label="Next.js Pod"
        sub="route.ts + logApiRequest"
        highlight
      />

      {/* Four branches */}
      <Arrow x1={394} y1={174} x2={456} y2={92} markerId="desks-arrow" />
      <Arrow x1={394} y1={194} x2={456} y2={176} markerId="desks-arrow" />
      <Arrow x1={394} y1={216} x2={456} y2={260} markerId="desks-arrow" />
      <Arrow x1={394} y1={236} x2={456} y2={344} dashed markerId="desks-arrow" />

      <Box
        x={460}
        y={60}
        w={210}
        h={64}
        label="1. Postgres (Product)"
        sub="lesson_reaction / finish rows"
      />
      <Box
        x={460}
        y={144}
        w={210}
        h={64}
        label="2. Loki (Logs)"
        sub="JSON line by request_id"
        highlight
      />
      <Box
        x={460}
        y={228}
        w={210}
        h={64}
        label="3. Prometheus (Metrics)"
        sub="rate, error %, p95 latency"
        highlight
      />
      <Box
        x={460}
        y={312}
        w={210}
        h={64}
        label="4. Sentry (Errors)"
        sub="stack trace + commit SHA"
        dashed
      />

      {/* Grafana querying Loki + Prometheus */}
      <Arrow x1={670} y1={176} x2={722} y2={202} markerId="desks-arrow" />
      <Arrow x1={670} y1={260} x2={722} y2={232} markerId="desks-arrow" />
      <Box
        x={726}
        y={166}
        w={168}
        h={102}
        label="Grafana UI"
        sub="dashboards + alert rules"
        highlight
      />

      <text
        x={460}
        y={408}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Product finish rate stays in Postgres/ClickHouse; Grafana and Sentry watch operations health.
      </text>
    </PaperFigure>
  );
}

/** Pull scrape (/api/metrics) vs push remote-write to Grafana Cloud. */
export function PullScrapeVsPushDiagram() {
  return (
    <PaperFigure
      title="Pull scrape versus push remote write"
      alt="Diagram comparing two ways Prometheus metrics leave Next.js: Pull scrape where an in-cluster Grafana Alloy or Prometheus agent calls GET /api/metrics every 15 to 60 seconds, versus Push remote write where Next.js sends a debounced outbound POST to Grafana Cloud."
      caption="Lesson framework: pull scraping fits an agent sitting inside Kubernetes; outbound push remote write works from any Pod or laptop without opening inbound ports."
      viewBox="0 0 920 380"
    >
      <rect width="920" height="380" fill={PAPER} />
      <ArrowDefs id="pullpush-arrow" />
      <text
        x={460}
        y={36}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        Two ways metrics leave your Next.js Pod
      </text>

      {/* Top lane: Pull */}
      <rect
        x={30}
        y={64}
        width={860}
        height={118}
        rx={14}
        fill={PAPER}
        stroke={INK}
        strokeWidth={1.8}
        strokeDasharray="6 4"
      />
      <text x={52} y={92} fill={INK} fontSize={17} fontFamily={DIAGRAM_FONT}>
        Option A: Pull (Scrape)
      </text>
      <Box x={52} y={104} w={210} h={60} label="Next.js Pod" sub="GET /api/metrics (bearer token)" />
      <Arrow x1={470} y1={134} x2={266} y2={134} markerId="pullpush-arrow" />
      <text x={368} y={122} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        polls every 15-60s
      </text>
      <Box x={474} y={104} w={180} h={60} label="Grafana Alloy" sub="in-cluster collector" />
      <Arrow x1={654} y1={134} x2={702} y2={134} markerId="pullpush-arrow" />
      <Box x={706} y={104} w={162} h={60} label="Prometheus" sub="stores time series" />

      {/* Bottom lane: Push */}
      <rect
        x={30}
        y={204}
        width={860}
        height={118}
        rx={14}
        fill={HIGHLIGHT}
        fillOpacity={0.35}
        stroke={INK}
        strokeWidth={2}
      />
      <text x={52} y={232} fill={INK} fontSize={17} fontFamily={DIAGRAM_FONT}>
        Option B: Push (Remote Write, specimen default)
      </text>
      <Box
        x={52}
        y={244}
        w={240}
        h={60}
        label="Next.js Pod (or laptop)"
        sub="remote-write.ts (debounced)"
        highlight
      />
      <Arrow x1={292} y1={274} x2={522} y2={274} markerId="pullpush-arrow" />
      <text x={407} y={262} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        outbound HTTPS POST + write token
      </text>
      <Box
        x={526}
        y={244}
        w={342}
        h={60}
        label="Grafana Cloud Prometheus & Loki"
        sub="no inbound scrape port needed"
        highlight
      />

      <text
        x={460}
        y={356}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Both paths send the exact same metrics: portfolio_http_requests_total and portfolio_http_request_duration_seconds.
      </text>
    </PaperFigure>
  );
}

/** Outside-in 4-layer incident triage map. */
export function IncidentTriageLayersDiagram() {
  return (
    <PaperFigure
      title="Four-layer outside-in incident triage"
      alt="Diagram showing four layers from outside in: Layer 1 Browser and Cloudflare Edge (Synthetic uptime, TLS 525, WAF 429), Layer 2 App and API (5xx rate, p95 latency, Loki request_id, Sentry stack), Layer 3 GKE Cluster and Pods (CPU 500m, RAM 512Mi OOMKilled, restarts), and Layer 4 Product (Postgres lesson starts and finishes)."
      caption="Lesson framework: when an alert fires or Jordan reports a bug, check outside-in across the four layers to isolate the broken layer in minutes."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <ArrowDefs id="triage-arrow" />
      <text
        x={460}
        y={36}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        Walk outside-in when something breaks
      </text>

      <Box
        x={24}
        y={84}
        w={194}
        h={220}
        label="1. Browser & Edge"
        sub="Cloudflare + Synthetics"
        highlight
      />
      <text x={121} y={230} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        DNS / TLS 525 / 526
      </text>
      <text x={121} y={252} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        WAF 429 blocks
      </text>
      <text x={121} y={274} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Frontend RUM errors
      </text>

      <Arrow x1={218} y1={194} x2={244} y2={194} markerId="triage-arrow" />

      <Box
        x={248}
        y={84}
        w={194}
        h={220}
        label="2. App & API"
        sub="Grafana + Loki + Sentry"
        highlight
      />
      <text x={345} y={230} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        5xx spike after deploy
      </text>
      <text x={345} y={252} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        p95 latency jump
      </text>
      <text x={345} y={274} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        X-Request-Id trace
      </text>

      <Arrow x1={442} y1={194} x2={468} y2={194} markerId="triage-arrow" />

      <Box
        x={472}
        y={84}
        w={194}
        h={220}
        label="3. GKE & Infra"
        sub="kubectl top & describe"
      />
      <text x={569} y={230} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        CPU throttling (500m)
      </text>
      <text x={569} y={252} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        OOMKilled (512Mi)
      </text>
      <text x={569} y={274} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Pod restarts / ESO sync
      </text>

      <Arrow x1={666} y1={194} x2={692} y2={194} markerId="triage-arrow" />

      <Box
        x={696}
        y={84}
        w={198}
        h={220}
        label="4. Product"
        sub="Postgres & ClickHouse"
        dashed
      />
      <text x={795} y={230} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        lesson_start drops
      </text>
      <text x={795} y={252} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        finish rate flat
      </text>
      <text x={795} y={274} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        broken UI / copy bug
      </text>

      <text
        x={460}
        y={354}
        textAnchor="middle"
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        If 5xx spikes right after a release: run helm rollback first, then inspect Loki and Sentry.
      </text>
      <text
        x={460}
        y={384}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
        opacity={0.78}
      >
        Layers 1-3 answer &quot;is the system healthy?&quot; · Layer 4 answers &quot;is the product working for readers?&quot;
      </text>
    </PaperFigure>
  );
}

/** Real Grafana Cloud 6-panel production dashboard for anadi.space on GKE. */
export function GrafanaProdDashboardScreenshot() {
  return (
    <LessonFigure
      src="/learn/diagrams/observability/grafana-prod-dashboard.jpg"
      alt="Live Grafana Cloud dashboard for anadi.space showing 100% external uptime, Calgary and Paris global probe latency, API request rate by route, HTTP 401 errors, p50 versus p95 API latency, and live JSON logs from Loki."
      caption="Live Grafana Cloud dashboard for anadi.space on GKE: external synthetic uptime (100%), global probe latency (Calgary and Paris), API request rate, 4xx errors, p50 vs p95 latency, and live structured JSON logs from Loki."
      width={1024}
      height={740}
    />
  );
}

/** Real Sentry issue detail screen triggered from live GKE learn-prod Pod. */
export function SentryIssueDetailScreenshot() {
  return (
    <LessonFigure
      src="/learn/diagrams/observability/sentry-issue-detail.jpg"
      alt="Live Sentry issue screen for ObservabilityLabTestError showing event count, affected users, first and last seen in release 7f7cb7c, production and learn-prod tags, stack trace panel, and trace preview."
      caption="Live Sentry issue view from the GKE learn-prod Pod: event and user blast radius, release SHA (7f7cb7c), environment and namespace tags, stack trace panel, and trace timeline."
      width={1024}
      height={680}
    />
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const PAPER = "#FCFAF2";
const INK = "#2E2B29";
const HIGHLIGHT = "#FAED8C";
const DIAGRAM_FONT = "var(--font-caveat), 'Caveat', cursive";

type FigureProps = {
  title: string;
  alt: string;
  caption: ReactNode;
  children: ReactNode;
  viewBox?: string;
};

function PaperFigure({
  title,
  alt,
  caption,
  children,
  viewBox = "0 0 920 420",
}: FigureProps) {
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
            className="absolute top-2 right-2 z-10 rounded-md bg-white/90 px-2.5 py-1 text-sm text-zinc-600 ring-1 ring-zinc-200"
            aria-label="Close expanded diagram"
          >
            Close
          </button>
          <div className="max-h-[calc(92dvh-3rem)] w-full overflow-auto">
            {svg}
          </div>
          <p className="max-w-2xl px-2 text-center text-sm text-zinc-500">
            {caption}
          </p>
        </div>
      </dialog>
    </>
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="airflow-arrow"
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
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={INK}
      strokeWidth={2}
      markerEnd="url(#airflow-arrow)"
    />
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
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={highlight ? HIGHLIGHT : "#fff"}
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 6 : y + h / 2 + 5}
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
          y={y + h / 2 + 14}
          textAnchor="middle"
          fill={INK}
          fontSize={13}
          fontFamily={DIAGRAM_FONT}
          opacity={0.75}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

/** Airflow DAG task graph for portfolio_dbt_hourly (what the UI grid shows). */
export function DataAirflowDagDiagram() {
  return (
    <PaperFigure
      title="Airflow DAG portfolio_dbt_hourly"
      alt="Four Airflow tasks in order: ping ClickHouse, check Debezium connector, dbt run, dbt test"
      caption="What you monitor in the Airflow UI at localhost:8088. Green means each ops step succeeded. dbt still orders SQL models inside dbt run via ref()."
      viewBox="0 0 920 280"
    >
      <rect width="920" height="280" fill={PAPER} />
      <ArrowDefs />
      <Box x={20} y={90} w={190} h={70} label="ping_clickhouse" sub="CH :8123" />
      <Arrow x1={220} y1={125} x2={250} y2={125} />
      <Box x={250} y={90} w={210} h={70} label="check_debezium" sub="connector RUNNING" />
      <Arrow x1={470} y1={125} x2={500} y2={125} />
      <Box x={500} y={90} w={170} h={70} label="dbt_run" sub="builds marts" highlight />
      <Arrow x1={680} y1={125} x2={710} y2={125} />
      <Box x={710} y={90} w={170} h={70} label="dbt_test" sub="tests green" highlight />
      <text x={460} y={220} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Paused by default. Unpause, Trigger, four greens, then Pause again.
      </text>
    </PaperFigure>
  );
}

/** Compose pieces that make lab Airflow reach ClickHouse + dbt files. */
export function DataAirflowComposeDiagram() {
  return (
    <PaperFigure
      title="Airflow on the Compose lab network"
      alt="Mac folders dags and dbt mount into Airflow containers on the same Docker network as ClickHouse"
      caption="Image installs Airflow plus dbt. Mounts share your Mac dags and dbt folders. Network name clickhouse reaches the warehouse. Secrets come from .env into container environment."
      viewBox="0 0 920 400"
    >
      <rect width="920" height="400" fill={PAPER} />
      <ArrowDefs />
      <Box x={40} y={40} w={200} h={70} label="Mac: airflow/dags" sub="portfolio_dbt_hourly.py" />
      <Box x={40} y={140} w={200} h={70} label="Mac: dbt/" sub="models + profiles" />
      <text x={280} y={100} fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        mount
      </text>
      <Arrow x1={250} y1={75} x2={340} y2={120} />
      <Arrow x1={250} y1={175} x2={340} y2={160} />
      <Box x={360} y={80} w={240} h={120} label="Airflow containers" sub="web :8088 + scheduler" highlight />
      <Arrow x1={610} y1={140} x2={680} y2={140} />
      <Box x={690} y={50} w={190} h={70} label="clickhouse:8123" sub="Compose DNS" />
      <Box x={690} y={150} w={190} h={70} label="connect:8083" sub="connector status" />
      <Box x={360} y={260} w={240} h={70} label=".env to env vars" sub="CLICKHOUSE_PASSWORD" />
      <text x={460} y={370} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Lab mount. Prod later: bake dags+dbt into a GHCR image; inject secrets at deploy.
      </text>
    </PaperFigure>
  );
}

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
        <div className="relative max-h-[100dvh] w-full overflow-auto rounded-xl bg-white p-2 shadow-2xl">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-3 right-3 z-10 rounded-md bg-zinc-900/80 px-3 py-1.5 text-sm text-white hover:bg-zinc-900"
          >
            Close
          </button>
          <div className="mx-auto w-full max-w-5xl">{svg}</div>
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
  highlight,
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
        strokeWidth={1.5}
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
          fontSize={12}
          fontFamily={DIAGRAM_FONT}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="superset-arrow"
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
      strokeWidth={1.5}
      markerEnd="url(#superset-arrow)"
    />
  );
}

/** How Superset plugs into the lab: own metadata DB, driver, CH marts. */
export function DataSupersetPlugDiagram() {
  return (
    <PaperFigure
      title="Superset plugged into ClickHouse marts"
      alt="Superset UI uses clickhouse-connect to query marts; metadata stays in its own Postgres"
      caption="Superset is a reader. Charts run SQL against ClickHouse marts over Compose DNS. Chart definitions live in Superset’s own Postgres — not in Neon and not in ClickHouse."
      viewBox="0 0 920 360"
    >
      <rect width="920" height="360" fill={PAPER} />
      <ArrowDefs />
      <Box x={30} y={40} w={200} h={80} label="You in browser" sub="localhost:8089" />
      <Arrow x1={240} y1={80} x2={300} y2={80} />
      <Box
        x={310}
        y={30}
        w={240}
        h={100}
        label="Superset app"
        sub="charts + SQL Lab"
        highlight
      />
      <Arrow x1={430} y1={140} x2={430} y2={190} />
      <Box x={310} y={200} w={240} h={80} label="superset-db" sub="chart metadata" />
      <Arrow x1={560} y1={80} x2={640} y2={80} />
      <Box x={650} y={30} w={240} h={100} label="clickhouse:8123" sub="marts.fct_*" highlight />
      <text x={460} y={320} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Driver: clickhouse-connect · URI host is clickhouse, not localhost · Prefer marts over raw
      </text>
    </PaperFigure>
  );
}

/** Fact at a grain with optional dimensions around it. */
export function DataFactDimDiagram() {
  return (
    <PaperFigure
      title="Facts, grain, and dimensions"
      alt="Fact table at center with measures; dimensions provide labels to group and filter"
      caption="Grain = what one fact row is. Measures = numbers. Dimensions = labels to slice by. BI tools rename them; the idea stays."
      viewBox="0 0 920 360"
    >
      <rect width="920" height="360" fill={PAPER} />
      <ArrowDefs />
      <Box
        x={330}
        y={110}
        w={260}
        h={120}
        label="fct_lesson_engagement"
        sub="grain: lesson_slug"
        highlight
      />
      <Box x={40} y={40} w={200} h={70} label="dim_lesson (later)" sub="title, track" />
      <Box x={40} y={230} w={200} h={70} label="dim_date (later)" sub="week, cohort" />
      <Box x={680} y={130} w={200} h={80} label="measures" sub="starts, finish_rate…" />
      <Arrow x1={250} y1={75} x2={330} y2={140} />
      <Arrow x1={250} y1={260} x2={330} y2={200} />
      <Arrow x1={600} y1={170} x2={670} y2={170} />
      <text x={460} y={320} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Today lesson_slug lives on the fact. Dim tables join when charts need richer labels.
      </text>
    </PaperFigure>
  );
}

/** Query craft differs by engine: OLTP index vs OLAP columns + marts. */
export function DataQueryCraftDiagram() {
  return (
    <PaperFigure
      title="Good queries depend on the engine"
      alt="Postgres product path uses indexes; ClickHouse analytics path uses columns and pre-aggregated marts"
      caption="Same English question, different SQL craft. Product path: few rows via indexes. Analytics path: scan columns on a mart shaped for the chart."
      viewBox="0 0 920 340"
    >
      <rect width="920" height="340" fill={PAPER} />
      <Box x={40} y={50} w={380} h={200} label="Postgres / Neon (OLTP)" sub="WHERE id = … + index" />
      <Box
        x={500}
        y={50}
        w={380}
        h={200}
        label="ClickHouse (OLAP)"
        sub="columns + ORDER BY + marts"
        highlight
      />
      <text x={230} y={280} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        clap /account path
      </text>
      <text x={690} y={280} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        author finish-rate chart
      </text>
    </PaperFigure>
  );
}

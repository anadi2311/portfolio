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
        rx={10}
        fill={highlight ? HIGHLIGHT : PAPER}
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 6 : y + h / 2 + 5}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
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
          opacity={0.75}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  label,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
}) {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={INK}
        strokeWidth={2}
        markerEnd="url(#dataArrow)"
      />
      {label ? (
        <text
          x={midX}
          y={midY - 8}
          textAnchor="middle"
          fill={INK}
          fontSize={12}
          fontFamily={DIAGRAM_FONT}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="dataArrow"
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

/** Map of store kinds a PM meets in reviews. */
export function DataStoreKindsDiagram() {
  return (
    <PaperFigure
      title="Kinds of data stores"
      alt="Six store kinds: relational, document, key-value, warehouse, search, and wide-column"
      caption="Pick the store for the job. The product database is rarely the warehouse, and Redis is rarely the system of record."
      viewBox="0 0 920 380"
    >
      <rect width="920" height="380" fill={PAPER} />
      <ArrowDefs />
      <Box x={40} y={40} w={260} h={70} label="Relational (Postgres)" sub="Accounts, joins, transactions" highlight />
      <Box x={330} y={40} w={260} h={70} label="Document (MongoDB)" sub="Flexible JSON-shaped docs" />
      <Box x={620} y={40} w={260} h={70} label="Key-value (Redis)" sub="Caches, rate limits" highlight />
      <Box x={40} y={160} w={260} h={70} label="Warehouse (OLAP)" sub="Scans, dashboards, history" />
      <Box x={330} y={160} w={260} h={70} label="Search (OpenSearch)" sub="Text find, not the ledger" />
      <Box x={620} y={160} w={260} h={70} label="Wide-column" sub="Huge write fan-out at scale" />
      <text
        x={460}
        y={300}
        textAnchor="middle"
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        This site: Postgres ledger + Redis cache. ClickHouse is the analytics copy.
      </text>
      <text
        x={460}
        y={330}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
        opacity={0.7}
      >
        Warehouse path: Neon CDC → Kafka → ClickHouse (separate analytics repo).
      </text>
    </PaperFigure>
  );
}

/** Neon WAL → Debezium → Kafka → ClickHouse → dbt → Superset */
export function DataCdcPipelineDiagram() {
  return (
    <PaperFigure
      title="Author analytics CDC path"
      alt="Flow from browser insert into Neon through WAL, Debezium, Kafka, ClickHouse, dbt, and Superset"
      caption="One write on the click path. Analytics follows the change log. Superset reads transformed tables; Grafana stays on ops metrics."
      viewBox="0 0 920 520"
    >
      <rect width="920" height="520" fill={PAPER} />
      <ArrowDefs />
      <Box x={40} y={30} w={140} h={56} label="Browser" sub="clap / finish" />
      <Arrow x1={190} y1={58} x2={230} y2={58} />
      <Box x={230} y={30} w={140} h={56} label="Next API" />
      <Arrow x1={380} y1={58} x2={420} y2={58} />
      <Box x={420} y={20} w={200} h={76} label="Neon Postgres" sub="ledger INSERT" highlight />

      <Arrow x1={520} y1={96} x2={520} y2={130} label="WAL" />
      <Box x={420} y={130} w={200} h={56} label="Debezium" sub="CDC reader" />
      <Arrow x1={520} y1={186} x2={520} y2={220} />
      <Box x={420} y={220} w={200} h={56} label="Kafka" sub="topics / lag" highlight />
      <Arrow x1={520} y1={276} x2={520} y2={310} />
      <Box x={420} y={310} w={200} h={56} label="ClickHouse" sub="raw + marts" highlight />
      <Arrow x1={520} y1={366} x2={520} y2={400} />
      <Box x={350} y={400} w={160} h={56} label="dbt" sub="models" />
      <Arrow x1={520} y1={428} x2={560} y2={428} />
      <Box x={560} y={400} w={180} h={56} label="Superset" sub="author charts" />

      <text
        x={140}
        y={280}
        fill={INK}
        fontSize={13}
        fontFamily={DIAGRAM_FONT}
        opacity={0.8}
      >
        No Kafka call
      </text>
      <text
        x={140}
        y={300}
        fill={INK}
        fontSize={13}
        fontFamily={DIAGRAM_FONT}
        opacity={0.8}
      >
        in the clap handler
      </text>
      <text
        x={460}
        y={495}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        portfolio-data repo owns the hops after Neon. This Next app owns the INSERT.
      </text>
    </PaperFigure>
  );
}

/** Kafka topic as a numbered log with producer and consumers */
export function DataKafkaConceptsDiagram() {
  return (
    <PaperFigure
      title="Kafka topic as a log"
      alt="Producer writes to a Kafka topic partitioned log; two consumers read at different offsets"
      caption="A topic is an ordered log. Producers append. Consumers track an offset. Lag is how far behind the tip a consumer sits."
      viewBox="0 0 920 400"
    >
      <rect width="920" height="400" fill={PAPER} />
      <ArrowDefs />
      <Box x={40} y={150} w={160} h={70} label="Producer" sub="Debezium" highlight />
      <Arrow x1={210} y1={185} x2={270} y2={185} />
      <Box x={270} y={80} w={380} h={220} label="" />
      <text x={460} y={110} textAnchor="middle" fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Topic: lesson_finish changes
      </text>
      <text x={320} y={160} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        [0] insert finish APIs
      </text>
      <text x={320} y={190} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        [1] insert finish auth
      </text>
      <text x={320} y={220} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        [2] insert finish data…  ← tip
      </text>
      <text x={320} y={260} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.7}>
        offset = position in the log
      </text>
      <Arrow x1={660} y1={160} x2={720} y2={120} />
      <Box x={720} y={80} w={160} h={70} label="Consumer A" sub="ClickHouse sink" />
      <Arrow x1={660} y1={220} x2={720} y2={260} />
      <Box x={720} y={250} w={160} h={70} label="Consumer B" sub="optional search" />
      <text x={460} y={360} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Same log, many readers. Retention decides how long old offsets stay.
      </text>
    </PaperFigure>
  );
}

/** Row store vs column store for the same finish events */
export function DataPostgresVsClickHouseDiagram() {
  return (
    <PaperFigure
      title="Postgres rows vs ClickHouse columns"
      alt="Same three finish events stored as full rows in Postgres versus column strips in ClickHouse"
      caption="Postgres fetches whole rows for one person. ClickHouse reads only the columns a chart needs, across many rows."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <text x={40} y={40} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Postgres (row store) — one Jordan finish
      </text>
      <Box x={40} y={60} w={400} h={100} label="row: visitor | lesson | time" sub="lookup by key" highlight />
      <text x={40} y={200} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        ClickHouse (column store) — count finishes by lesson
      </text>
      <Box x={40} y={220} w={120} h={90} label="lesson" sub="apis, auth…" highlight />
      <Box x={180} y={220} w={120} h={90} label="visitor" />
      <Box x={320} y={220} w={120} h={90} label="time" />
      <text x={480} y={270} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Chart reads lesson (+ maybe time).
      </text>
      <text x={480} y={295} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Skips visitor unless asked.
      </text>
      <text x={460} y={370} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Same facts. Different layout. Different job.
      </text>
    </PaperFigure>
  );
}

/** dbt: raw → staging → mart */
export function DataDbtLayersDiagram() {
  return (
    <PaperFigure
      title="dbt model layers"
      alt="Raw ClickHouse tables flow through staging models into mart models that Superset reads"
      caption="Raw holds what CDC landed. Staging cleans names and types. Marts answer product questions like finish rate by lesson. Superset charts marts.fct_lesson_engagement, not raw.*"
      viewBox="0 0 920 320"
    >
      <rect width="920" height="320" fill={PAPER} />
      <ArrowDefs />
      <Box x={40} y={100} w={180} h={80} label="raw.*" sub="CDC landing" />
      <Arrow x1={230} y1={140} x2={280} y2={140} />
      <Box x={280} y={100} w={180} h={80} label="stg_*" sub="staging views" highlight />
      <Arrow x1={470} y1={140} x2={520} y2={140} />
      <Box x={520} y={100} w={200} h={80} label="fct_*" sub="marts tables" highlight />
      <Arrow x1={730} y1={140} x2={780} y2={140} />
      <Box x={780} y={100} w={100} h={80} label="Superset" />
      <text x={460} y={250} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        One git-reviewed definition of finish rate beats three desktop SQL pastes.
      </text>
    </PaperFigure>
  );
}

/** ETL vs ELT vs reverse ETL on one strip. */
export function DataPipelineShapesDiagram() {
  return (
    <PaperFigure
      title="Pipeline shapes"
      alt="Three pipeline shapes: ETL transform before load, ELT load then transform, reverse ETL from warehouse back to tools"
      caption="Same facts, different order. ETL cleans before the warehouse. ELT loads raw then shapes with SQL or dbt. Reverse ETL pushes curated facts back into HubSpot or the product."
      viewBox="0 0 920 460"
    >
      <rect width="920" height="460" fill={PAPER} />
      <ArrowDefs />

      <text x={40} y={36} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        ETL — extract → transform → load
      </text>
      <Box x={40} y={50} w={140} h={54} label="Source" />
      <Arrow x1={190} y1={77} x2={230} y2={77} />
      <Box x={230} y={50} w={160} h={54} label="Transform" sub="clean / redact" highlight />
      <Arrow x1={400} y1={77} x2={440} y2={77} />
      <Box x={440} y={50} w={160} h={54} label="Warehouse" />

      <text x={40} y={160} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        ELT — extract → load → transform
      </text>
      <Box x={40} y={174} w={140} h={54} label="Source" />
      <Arrow x1={190} y1={201} x2={230} y2={201} />
      <Box x={230} y={174} w={160} h={54} label="Warehouse" sub="raw first" />
      <Arrow x1={400} y1={201} x2={440} y2={201} />
      <Box x={440} y={174} w={160} h={54} label="dbt / SQL" sub="models" highlight />

      <text x={40} y={284} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Reverse ETL — warehouse → tools
      </text>
      <Box x={40} y={298} w={160} h={54} label="Warehouse" sub="curated table" />
      <Arrow x1={210} y1={325} x2={260} y2={325} />
      <Box x={260} y={298} w={180} h={54} label="Sync job" highlight />
      <Arrow x1={450} y1={325} x2={500} y2={325} />
      <Box x={500} y={298} w={200} h={54} label="CRM / product flag" />

      <text
        x={460}
        y={410}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
        opacity={0.75}
      >
        Ask: who may see raw rows, and how late may the dashboard be?
      </text>
    </PaperFigure>
  );
}

/** This site: highlight + clap ledger → Postgres; Redis caches clap count + rate limits. */
export function DataSpecimenPathDiagram() {
  return (
    <PaperFigure
      title="Specimen data paths"
      alt="Highlight and clap both write Postgres; Redis caches clap count and holds rate-limit windows"
      caption="Postgres keeps highlights and claps. Redis speeds the clap count GET and enforces rate limits. A Redis flush does not wipe the clap ledger."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <ArrowDefs />

      <Box x={40} y={50} w={160} h={60} label="Jordan" sub="signed in" />
      <Arrow x1={210} y1={80} x2={270} y2={80} label="POST /api/highlights" />
      <Box x={270} y={50} w={160} h={60} label="Next app" />
      <Arrow x1={440} y1={80} x2={510} y2={80} />
      <Box x={510} y={40} w={200} h={80} label="Postgres" sub="Neon or PGlite" highlight />
      <text x={720} y={85} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        user + highlight
      </text>

      <Box x={40} y={200} w={160} h={60} label="Reader" sub="ap_vid cookie" />
      <Arrow x1={210} y1={230} x2={270} y2={230} label="POST …/reactions" />
      <Box x={270} y={200} w={160} h={60} label="Next app" />
      <Arrow x1={440} y1={230} x2={510} y2={230} />
      <Box x={510} y={190} w={200} h={80} label="Postgres" sub="lesson_reaction" highlight />
      <text x={720} y={220} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        clap ledger
      </text>
      <Arrow x1={610} y1={270} x2={610} y2={310} label="cache count" />
      <Box x={510} y={310} w={200} h={60} label="Redis" sub="count cache + rate limit" />

      <text
        x={460}
        y={400}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Miss on Redis → read Postgres → refill cache.
      </text>
    </PaperFigure>
  );
}

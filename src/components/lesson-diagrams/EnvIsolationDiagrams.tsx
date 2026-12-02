"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const PAPER = "#FCFAF2";
const INK = "#2E2B29";
const HIGHLIGHT = "#FAED8C";
const DIAGRAM_FONT = "var(--font-caveat), 'Caveat', cursive";

function PaperFigure({
  title,
  alt,
  caption,
  children,
  viewBox = "0 0 920 400",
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
        fontSize={14}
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
          fontSize={11}
          fontFamily={DIAGRAM_FONT}
          opacity={0.75}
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
        id="env-arrow"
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

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={INK}
      strokeWidth={2}
      markerEnd="url(#env-arrow)"
    />
  );
}

/**
 * Soft wall (Portfolio) vs hard wall (companies). Lesson: platform-cloud.
 */
export function EnvIsolationShapesDiagram() {
  return (
    <PaperFigure
      title="Soft wall vs hard wall"
      alt="Left, highlighted: one GCP project, one VPC, one GKE, two namespaces learn-dev and learn-prod with separate databases. Right: two GCP projects each with VPC, GKE, and database."
      caption="Left (yellow): Portfolio classroom soft wall, one project and cluster, two app installs. Right: hard wall companies often use, a second project (and usually a second GKE bill)."
      viewBox="0 0 920 560"
    >
      <rect width="920" height="560" fill={PAPER} />

      <text x={460} y={36} textAnchor="middle" fill={INK} fontSize={22} fontFamily={DIAGRAM_FONT}>
        Same product labels, different walls
      </text>
      <text x={460} y={62} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Soft wall shares the cluster · hard wall splits the bill and IAM
      </text>

      {/* Soft wall */}
      <text x={240} y={100} textAnchor="middle" fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Soft wall (Portfolio)
      </text>
      <text x={240} y={122} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.75}>
        app installs on one cluster
      </text>
      <rect
        x={40}
        y={140}
        width={400}
        height={340}
        rx={14}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2.5}
      />
      <text x={60} y={168} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        1 GCP project · 1 VPC · 1 GKE
      </text>
      <text x={60} y={192} fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Terraform: envs/platform (shared cloud)
      </text>
      <Box x={70} y={210} w={150} h={70} label="ns/learn-dev" sub="practice" highlight />
      <Box x={250} y={210} w={150} h={70} label="ns/learn-prod" sub="readers" />
      <text x={240} y={310} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Still split data and secrets ↓
      </text>
      <Box x={70} y={330} w={150} h={55} label="DB / Neon dev" />
      <Box x={250} y={330} w={150} h={55} label="DB / Neon prod" />
      <text x={240} y={420} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT}>
        Helm values-dev + values-prod
      </text>
      <text x={240} y={450} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        One GKE invoice · promote = new image tag
      </text>

      {/* Hard wall */}
      <text x={700} y={100} textAnchor="middle" fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Hard wall (companies)
      </text>
      <text x={700} y={122} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.75}>
        separate projects · teach, not this lab
      </text>
      <rect x={480} y={140} width={400} height={340} rx={14} fill="none" stroke={INK} strokeWidth={2} />

      <rect x={500} y={165} width={170} height={250} rx={10} fill="none" stroke={INK} strokeWidth={2} />
      <text x={585} y={190} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        nonprod project
      </text>
      <Box x={520} y={210} w={130} h={45} label="VPC" />
      <Box x={520} y={270} w={130} h={45} label="GKE" />
      <Box x={520} y={330} w={130} h={45} label="DB" />

      <rect x={690} y={165} width={170} height={250} rx={10} fill="none" stroke={INK} strokeWidth={2} />
      <text x={775} y={190} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        prod project
      </text>
      <Box x={710} y={210} w={130} h={45} label="VPC" />
      <Box x={710} y={270} w={130} h={45} label="GKE" />
      <Box x={710} y={330} w={130} h={45} label="DB" />

      <text x={700} y={450} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT}>
        Near 2× cluster spend if both GKEs stay up
      </text>

      <text x={460} y={520} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Portfolio stays on the soft wall for credits. Hard wall is the regulated / large-team option.
      </text>
    </PaperFigure>
  );
}

/**
 * Platform Terraform vs Helm app installs. Lesson: platform-cloud.
 */
export function EnvToolsConnectDiagram() {
  return (
    <PaperFigure
      title="Platform Terraform vs app installs"
      alt="Left: Terraform envs/platform creates VPC, runner SA, and secret slots, and later one GKE. Right: Helm values-dev and values-prod create namespaces learn-dev and learn-prod on that cluster, each with its own database URL."
      caption="Left: one Terraform root for shared cloud objects. Right: two Helm installs on that cluster. Dev and prod for the site live on the right."
      viewBox="0 0 920 480"
    >
      <rect width="920" height="480" fill={PAPER} />

      <text x={220} y={36} textAnchor="middle" fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Terraform (shared platform)
      </text>
      <text x={700} y={36} textAnchor="middle" fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Helm / Argo (app installs)
      </text>

      <ArrowDefs />

      <Box x={50} y={70} w={220} h={70} label="envs/platform" sub="one GCS state" highlight />
      <Arrow x1={270} y1={105} x2={320} y2={105} />
      <Box x={320} y={55} w={150} h={50} label="VPC + subnet" />
      <Box x={320} y={115} w={150} h={50} label="runner SA" />
      <Box x={320} y={175} w={150} h={50} label="secret slots" />
      <Box x={320} y={235} w={150} h={50} label="1 GKE (later)" />

      <text x={500} y={160} textAnchor="middle" fill={INK} fontSize={28} fontFamily={DIAGRAM_FONT}>
        →
      </text>

      <rect x={540} y={55} width={340} height={250} rx={14} fill="none" stroke={INK} strokeWidth={2} />
      <text x={560} y={82} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        One cluster (inside the VPC)
      </text>
      <Box x={560} y={100} w={140} h={60} label="learn-dev" sub="values-dev" highlight />
      <Box x={720} y={100} w={140} h={60} label="learn-prod" sub="values-prod" />
      <text x={710} y={200} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Each install → own Neon URL + secrets
      </text>
      <text x={710} y={230} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Promote: same image tag, new install
      </text>
      <text x={710} y={270} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Hostnames: dev.anadi.space + anadi.space
      </text>

      <text x={460} y={350} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Terraform does not invent learn-dev and learn-prod.
      </text>
      <text x={460} y={380} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Charts and CI own those namespaces. Platform TF owns the cluster underneath.
      </text>
      <text x={460} y={420} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        charts/portfolio-web deploys isolated dev and prod releases through Helm and GitHub Actions.
      </text>
      <text x={460} y={450} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Hard wall (second GCP project) stays a teach topic until credits and need justify it.
      </text>
    </PaperFigure>
  );
}

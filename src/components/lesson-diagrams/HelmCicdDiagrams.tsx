"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LessonFigure } from "./LessonFigure";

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
        fontSize={13}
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
        id="helm-arrow"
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
      markerEnd="url(#helm-arrow)"
    />
  );
}

/** Branch → PR → merge on main. */
export function GitPrPathDiagram() {
  return (
    <PaperFigure
      title="Branch, pull request, merge"
      alt="Timeline: main line of commits, a feature branch with three commits, a pull request joining back to main."
      caption="Work leaves main on a branch, comes back through a pull request with review and CI, then main moves forward."
      viewBox="0 0 920 280"
    >
      <rect width="920" height="280" fill={PAPER} />
      <ArrowDefs />
      <text x={460} y={36} textAnchor="middle" fill={INK} fontSize={20} fontFamily={DIAGRAM_FONT}>
        One change from idea to main
      </text>

      <line x1={60} y1={120} x2={860} y2={120} stroke={INK} strokeWidth={3} />
      <text x={60} y={100} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        main
      </text>
      <circle cx={120} cy={120} r={8} fill={INK} />
      <circle cx={220} cy={120} r={8} fill={INK} />
      <circle cx={780} cy={120} r={8} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />

      <path
        d="M220 120 Q 320 200 420 200 Q 520 200 620 140"
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
      />
      <circle cx={360} cy={200} r={7} fill={PAPER} stroke={INK} strokeWidth={2} />
      <circle cx={460} cy={200} r={7} fill={PAPER} stroke={INK} strokeWidth={2} />
      <circle cx={560} cy={188} r={7} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />

      <text x={460} y={240} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        branch fix/highlight-401 · commits · PR · CI · merge
      </text>
    </PaperFigure>
  );
}

/** Soft-wall promote path. */
export function PromotePathDiagram() {
  return (
    <PaperFigure
      title="Promote the same image tag"
      alt="Six steps: pull request, CI green, image in GHCR with git SHA tag, deploy learn-dev, acceptance, promote same SHA to learn-prod."
      caption="CI gates the merge. CD puts one image tag on practice first, then the same tag on readers after a human check."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <ArrowDefs />
      <text x={460} y={36} textAnchor="middle" fill={INK} fontSize={20} fontFamily={DIAGRAM_FONT}>
        Soft wall promote (one cluster)
      </text>

      <Box x={30} y={70} w={120} h={60} label="1. PR" sub="branch" />
      <Arrow x1={150} y1={100} x2={175} y2={100} />
      <Box x={175} y={70} w={120} h={60} label="2. CI" sub="lint · tsc" highlight />
      <Arrow x1={295} y1={100} x2={320} y2={100} />
      <Box x={320} y={70} w={140} h={60} label="3. Merge" sub="main moves" />
      <Arrow x1={460} y1={100} x2={485} y2={100} />
      <Box x={485} y={70} w={160} h={60} label="4. Image" sub="GHCR · tag=SHA" highlight />
      <Arrow x1={645} y1={100} x2={670} y2={100} />
      <Box x={670} y={70} w={210} h={60} label="5. learn-dev" sub="Helm values-dev" />

      <Arrow x1={775} y1={130} x2={775} y2={175} />
      <Box x={640} y={180} w={240} h={60} label="6. Acceptance" sub="PM on practice URL" highlight />
      <Arrow x1={760} y1={240} x2={760} y2={285} />
      <Box x={640} y={290} w={240} h={60} label="7. learn-prod" sub="same SHA · values-prod" />

      <text x={300} y={220} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Same SHA on both installs
      </text>
      <text x={300} y={250} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        after a human check on practice
      </text>
      <text x={300} y={320} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Shared: one GKE · Split: namespace, Neon URL, secrets, hostname
      </text>
      <text x={460} y={390} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Verify on dev.anadi.space (or a test Load Balancer IP) before promoting to anadi.space.
      </text>
    </PaperFigure>
  );
}

/** Chart + two values files → two namespaces. */
export function HelmChartValuesDiagram() {
  return (
    <PaperFigure
      title="One chart, two values files"
      alt="Left: Helm chart templates. Middle: values-dev and values-prod. Right: namespaces learn-dev and learn-prod on one cluster."
      caption="The chart is the recipe. Each values file fills the blanks for one install. Same templates, different namespace and image tag settings."
      viewBox="0 0 920 400"
    >
      <rect width="920" height="400" fill={PAPER} />
      <ArrowDefs />
      <text x={460} y={36} textAnchor="middle" fill={INK} fontSize={20} fontFamily={DIAGRAM_FONT}>
        Helm chart vs values
      </text>

      <Box x={40} y={80} w={200} h={200} label="Chart" sub="templates/*.yaml" highlight />
      <text x={140} y={320} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT}>
        Deployment, Service…
      </text>

      <Arrow x1={240} y1={150} x2={300} y2={120} />
      <Arrow x1={240} y1={210} x2={300} y2={240} />

      <Box x={300} y={80} w={180} h={70} label="values-dev" sub="ns learn-dev" highlight />
      <Box x={300} y={200} w={180} h={70} label="values-prod" sub="ns learn-prod" />

      <Arrow x1={480} y1={115} x2={540} y2={115} />
      <Arrow x1={480} y1={235} x2={540} y2={235} />

      <rect x={540} y={70} width={340} height={230} rx={14} fill="none" stroke={INK} strokeWidth={2} />
      <text x={560} y={98} fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        One GKE (soft wall)
      </text>
      <Box x={560} y={120} w={140} h={60} label="learn-dev" highlight />
      <Box x={720} y={120} w={140} h={60} label="learn-prod" />
      <text x={710} y={230} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Each install → own secret ids
      </text>
      <text x={710} y={260} textAnchor="middle" fill={INK} fontSize={12} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        portfolio-infra/charts/portfolio-web
      </text>

      <text x={460} y={370} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Terraform builds the cluster. Helm deploys each environment.
      </text>
    </PaperFigure>
  );
}

/** Real GitHub PR #1 screenshot showing red commits followed by green Vitest + Playwright CI checks. */
export function PrCiChecksGreenScreenshot() {
  return (
    <LessonFigure
      src="/learn/diagrams/cicd/pr-ci-checks-green.png"
      alt="GitHub pull request #1 showing two red commits followed by a green commit passing both Lint, typecheck, and Vitest and End-to-end browser test (Playwright)"
      caption="Portfolio PR #1 on GitHub: two red commits caught before merge, followed by a green commit passing both Vitest and Playwright jobs."
      width={2000}
      height={1100}
    />
  );
}

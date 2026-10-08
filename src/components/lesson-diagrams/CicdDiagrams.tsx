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
            className="absolute top-2 right-2 z-10 rounded-md bg-white/90 px-2.5 py-1 text-sm text-zinc-600 ring-1 ring-zinc-200"
            aria-label="Close expanded diagram"
          >
            Close
          </button>
          <div className="max-h-[calc(92dvh-3rem)] w-full overflow-auto">{svg}</div>
          <p className="max-w-2xl px-2 text-center text-sm text-zinc-500">{caption}</p>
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

/** PR branch → checks → main → deploy. */
export function CicdReleasePathDiagram() {
  return (
    <PaperFigure
      title="Ticket to checks to live"
      alt="Flow from feature branch and pull request through CI checks to main and a preview or production deploy"
      caption="Git holds the history. CI judges the pull request. CD (or a host preview) puts a URL in front of the PM."
      viewBox="0 0 920 280"
    >
      <rect width="920" height="280" fill={PAPER} />
      <Box x={30} y={90} w={140} h={70} label="Branch" sub="feature work" />
      <text x={190} y={130} fill={INK} fontSize={20} fontFamily={DIAGRAM_FONT}>
        →
      </text>
      <Box x={220} y={90} w={140} h={70} label="Pull request" sub="review + CI" highlight />
      <text x={380} y={130} fill={INK} fontSize={20} fontFamily={DIAGRAM_FONT}>
        →
      </text>
      <Box x={410} y={90} w={140} h={70} label="main" sub="protected" />
      <text x={570} y={130} fill={INK} fontSize={20} fontFamily={DIAGRAM_FONT}>
        →
      </text>
      <Box x={600} y={90} w={140} h={70} label="Preview / prod" sub="URL to click" highlight />
      <text
        x={460}
        y={220}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Acceptance: PM clicks the preview. CI green is necessary, not sufficient.
      </text>
    </PaperFigure>
  );
}

/** Commit graph intuition: main + feature branch. */
export function GitBranchDiagram() {
  return (
    <PaperFigure
      title="Branch as a line of commits"
      alt="main line of commits with a feature branch splitting off and merging back"
      caption="A branch is a movable label on a commit. A pull request asks to bring that line of work into main."
      viewBox="0 0 920 320"
    >
      <rect width="920" height="320" fill={PAPER} />
      <line x1={80} y1={100} x2={700} y2={100} stroke={INK} strokeWidth={3} />
      <circle cx={120} cy={100} r={10} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />
      <circle cx={240} cy={100} r={10} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />
      <circle cx={360} cy={100} r={10} fill={PAPER} stroke={INK} strokeWidth={2} />
      <circle cx={560} cy={100} r={10} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />
      <text x={80} y={70} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        main
      </text>
      <path
        d="M 240 100 Q 300 100 320 180"
        fill="none"
        stroke={INK}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <line x1={320} y1={180} x2={480} y2={180} stroke={INK} strokeWidth={2} />
      <circle cx={360} cy={180} r={10} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />
      <circle cx={440} cy={180} r={10} fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />
      <path
        d="M 480 180 Q 520 180 560 100"
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <text x={320} y={230} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        feature/highlight-note
      </text>
      <text
        x={460}
        y={290}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Split to work safely. Merge (via PR) when CI and review say the job is done.
      </text>
    </PaperFigure>
  );
}

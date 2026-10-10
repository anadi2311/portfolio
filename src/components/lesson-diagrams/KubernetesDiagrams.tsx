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

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={INK}
      strokeWidth={2}
      markerEnd="url(#k8s-arrow)"
    />
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="k8s-arrow"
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

/** Practice cluster on a laptop vs GKE / on-prem nodes. */
export function KindVsGkeKitchenDiagram() {
  return (
    <PaperFigure
      title="Practice kitchen and real kitchen"
      alt="Side by side: kind or k3s cluster on a laptop versus GKE or on-prem nodes running the same Portfolio image"
      caption="Lesson framework: same Deployment labels on a laptop practice cluster and on GKE or company servers. Bigger machines, same cockpit."
      viewBox="0 0 920 360"
    >
      <ArrowDefs />
      <rect width="920" height="360" fill={PAPER} />
      <text x={230} y={40} textAnchor="middle" fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Practice (laptop)
      </text>
      <text x={690} y={40} textAnchor="middle" fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Scale deploy
      </text>
      <rect x={40} y={60} width={380} height={240} rx={14} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="6 4" />
      <rect x={500} y={60} width={380} height={240} rx={14} fill="none" stroke={INK} strokeWidth={2} />
      <Box x={100} y={100} w={260} h={60} label="kind / k3s" sub="one machine cluster" highlight />
      <Box x={100} y={190} w={260} h={70} label="Portfolio Pod" sub="same Docker image" />
      <Box x={560} y={100} w={260} h={60} label="GKE or on-prem" sub="many nodes (VMs)" highlight />
      <Box x={560} y={190} w={260} h={70} label="Portfolio Pods" sub="same Docker image" />
      <text x={460} y={330} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Flight simulator on the left. Real aircraft on the right. Same instrument names.
      </text>
    </PaperFigure>
  );
}

/** Browser to Neon on a cluster. */
export function ClusterRequestPathDiagram() {
  return (
    <PaperFigure
      title="Request path on a cluster"
      alt="Browser to Ingress load balancer to Service to Portfolio Pods to the database on a private path"
      caption="Lesson framework: public front door, stable Service name, Pods running the image, database off the public internet."
      viewBox="0 0 920 320"
    >
      <ArrowDefs />
      <rect width="920" height="320" fill={PAPER} />
      <Box x={20} y={120} w={100} h={60} label="Browser" />
      <Arrow x1={125} y1={150} x2={155} y2={150} />
      <Box x={160} y={110} w={130} h={80} label="Ingress" sub="public LB" highlight />
      <Arrow x1={295} y1={150} x2={325} y2={150} />
      <Box x={330} y={110} w={130} h={80} label="Service" sub="stable name" />
      <Arrow x1={465} y1={150} x2={495} y2={150} />
      <Box x={500} y={80} w={150} h={60} label="Pod A" sub="Portfolio" highlight />
      <Box x={500} y={160} w={150} h={60} label="Pod B" sub="Portfolio" highlight />
      <Arrow x1={655} y1={150} x2={700} y2={150} />
      <Box x={705} y={110} w={180} h={80} label="Database" sub="private path" />
      <text x={460} y={280} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Readers hit Ingress. Pods come and go. Service keeps one internal address.
      </text>
    </PaperFigure>
  );
}

/** Deployment keeps desired replica count. */
export function DeploymentWatchDiagram() {
  return (
    <PaperFigure
      title="Deployment watches replica count"
      alt="Deployment declaration of two replicas creating and replacing Portfolio Pods on cluster nodes"
      caption="Lesson framework: you set image and replica count; the control plane keeps that count true when a Pod dies."
      viewBox="0 0 920 340"
    >
      <ArrowDefs />
      <rect width="920" height="340" fill={PAPER} />
      <Box x={60} y={120} w={220} h={90} label="Deployment" sub="image + replicas: 2" highlight />
      <Arrow x1={290} y1={165} x2={360} y2={165} />
      <text x={325} y={150} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        watch
      </text>
      <Box x={370} y={70} w={160} h={70} label="Pod 1" sub="node A" />
      <Box x={370} y={180} w={160} h={70} label="Pod 2" sub="node B" />
      <path
        d="M 550 215 Q 620 215 620 280 Q 620 310 700 310"
        fill="none"
        stroke={INK}
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <Box x={700} y={270} w={160} h={50} label="New Pod" sub="replaces exit" highlight />
      <text x={460} y={40} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Desired count stays true across nodes
      </text>
    </PaperFigure>
  );
}

/** VPC public vs private. */
export function VpcPublicPrivateDiagram() {
  return (
    <PaperFigure
      title="Public front door, private neighborhood"
      alt="Internet reaching a load balancer while Portfolio Pods and the database stay inside a VPC private neighborhood"
      caption="Lesson framework: VPC is the private neighborhood. Only the load balancer needs a public face for the website."
      viewBox="0 0 920 360"
    >
      <ArrowDefs />
      <rect width="920" height="360" fill={PAPER} />
      <Box x={40} y={150} w={120} h={60} label="Internet" />
      <Arrow x1={165} y1={180} x2={220} y2={180} />
      <rect x={230} y={50} width={640} height={260} rx={16} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="7 5" />
      <text x={250} y={80} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        VPC (private neighborhood)
      </text>
      <Box x={280} y={120} w={160} h={70} label="Load balancer" sub="public face" highlight />
      <Arrow x1={450} y1={155} x2={500} y2={155} />
      <Box x={510} y={110} w={140} h={60} label="Pods" sub="Portfolio" />
      <Box x={510} y={200} w={140} h={60} label="Database" sub="not public" />
      <text x={550} y={330} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Strangers open the website. They do not get a direct socket to the database.
      </text>
    </PaperFigure>
  );
}

/** Dev and prod namespaces. */
export function DevProdNamespaceDiagram() {
  return (
    <PaperFigure
      title="Dev and prod as separate drawers"
      alt="One cluster with dev and prod namespaces each holding Portfolio Deployment secrets and hostname"
      caption="Lesson framework: same image SHA can roll to dev first; prod keeps its own secrets and hostname."
      viewBox="0 0 920 340"
    >
      <rect width="920" height="340" fill={PAPER} />
      <rect x={40} y={50} width={840} height={250} rx={14} fill="none" stroke={INK} strokeWidth={2} />
      <text x={60} y={80} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Cluster
      </text>
      <Box x={80} y={110} w={340} h={150} label="namespace: dev" sub="dev.portfolio.app · dev secrets" highlight />
      <Box x={500} y={110} w={340} h={150} label="namespace: prod" sub="portfolio.app · prod secrets" />
      <text x={460} y={320} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Blast radius stays in one drawer. Promote the image tag after acceptance.
      </text>
    </PaperFigure>
  );
}

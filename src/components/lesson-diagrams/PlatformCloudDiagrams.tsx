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
        id="pc-arrow"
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
      markerEnd="url(#pc-arrow)"
    />
  );
}

/** Account → project → secrets → cluster → public name. */
export function CloudPathToUrlDiagram() {
  return (
    <PaperFigure
      title="From Google account to a public URL"
      alt="Flow from Google account through GCP project and billing, Secret Manager, Portfolio on a cluster, then load balancer IP or nip.io or a real domain"
      caption="A public Learn URL needs a billable project, secrets outside git, a running image, and a hostname plan. CI/CD promotes the image; Cloudflare fronts the public domain."
      viewBox="0 0 920 420"
    >
      <ArrowDefs />
      <rect width="920" height="420" fill={PAPER} />
      <Box x={40} y={40} w={160} h={70} label="Google account" sub="classroom login" highlight />
      <Arrow x1={200} y1={75} x2={230} y2={75} />
      <Box x={230} y={40} w={180} h={70} label="GCP project" sub="+ billing + budget" highlight />
      <Arrow x1={410} y1={75} x2={440} y2={75} />
      <Box x={440} y={40} w={200} h={70} label="Secret Manager" sub="values, not git" />
      <Arrow x1={640} y1={75} x2={670} y2={75} />
      <Box x={670} y={40} w={210} h={70} label="Portfolio on cluster" sub="same Docker image" />

      <Arrow x1={775} y1={110} x2={775} y2={150} />
      <Box x={320} y={160} w={280} h={70} label="Ingress + Cloudflare" sub="dev.anadi.space / anadi.space" highlight />
      <Arrow x1={600} y1={195} x2={650} y2={195} />
      <Box x={650} y={160} w={230} h={70} label="Reader opens URL" sub="Learn in the browser" />

      <text x={460} y={290} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Between project and cluster: carve a VPC, prove a VM, then GKE on that network.
      </text>
      <text x={460} y={320} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Terraform declares the same path after you can build it once by hand.
      </text>
      <text x={460} y={370} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Edge DNS and TLS sit in CDN, DNS, and the edge.
      </text>
    </PaperFigure>
  );
}

/** Org → folder → project → resource. */
export function GcpHierarchyDiagram() {
  return (
    <PaperFigure
      title="GCP resource hierarchy"
      alt="Nested boxes: optional Organization, optional Folder, Project as the billing and IAM boundary, then resources like secrets and clusters inside the project"
      caption="Almost every resource lives in a project. Set gcloud to the project ID, not the friendly name."
      viewBox="0 0 920 400"
    >
      <ArrowDefs />
      <rect width="920" height="400" fill={PAPER} />
      <rect x={60} y={40} width={800} height={320} rx={16} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="7 5" />
      <text x={80} y={70} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Organization (optional)
      </text>
      <rect x={100} y={90} width={720} height={250} rx={14} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="5 4" />
      <text x={120} y={120} fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Folder (optional)
      </text>
      <Box x={160} y={150} w={600} h={160} label="Project" sub="APIs · IAM · billing boundary" highlight />
      <Box x={200} y={220} w={160} h={55} label="Secret" />
      <Box x={390} y={220} w={160} h={55} label="GKE / LB" />
      <Box x={580} y={220} w={140} h={55} label="VPC bits" />
      <text x={460} y={385} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Freelancers often skip org and folder. The project is still required.
      </text>
    </PaperFigure>
  );
}

/** App → VPC/subnet → VM proof → GKE nodes/Pods → load balancer. */
export function AppToNetworkDiagram() {
  return (
    <PaperFigure
      title="One app on a network you sized"
      alt="Five steps: Portfolio app image, custom VPC with CIDRs, practice VM on the subnet, GKE nodes and Pods on the same VPC, then load balancer to readers"
      caption="Size a VPC for this app, prove a VM on that subnet, then put GKE on the same network."
      viewBox="0 0 920 400"
    >
      <ArrowDefs />
      <rect width="920" height="400" fill={PAPER} />
      <Box x={20} y={60} w={150} h={90} label="App image" sub="Portfolio Docker" highlight />
      <Arrow x1={170} y1={105} x2={200} y2={105} />
      <Box x={200} y={60} w={160} h={90} label="Custom VPC" sub="CIDRs you chose" highlight />
      <Arrow x1={360} y1={105} x2={390} y2={105} />
      <Box x={390} y={60} w={150} h={90} label="Practice VM" sub="private IP proof" />
      <Arrow x1={540} y1={105} x2={570} y2={105} />
      <Box x={570} y={60} w={150} h={90} label="GKE nodes" sub="Pods on same VPC" />
      <Arrow x1={720} y1={105} x2={750} y2={105} />
      <Box x={750} y={60} w={150} h={90} label="Load balancer" sub="public URL" highlight />
      <text x={460} y={220} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Same subnet story: VM first (cheap proof), then cluster nodes (same idea, watched).
      </text>
      <text x={460} y={270} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Lab stages build this path with gcloud. Terraform comes after the hands-on pass.
      </text>
      <text x={460} y={320} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        Secrets and DNS attach once something is running on the network.
      </text>
    </PaperFigure>
  );
}

/** Three non-overlapping CIDR ranges for a VPC-native GKE cluster. */
export function GkeAddressRangesDiagram() {
  return (
    <PaperFigure
      title="Three address ranges for GKE"
      alt="Three stacked boxes labeled node subnet CIDR, Pod secondary range, and Service secondary range, with a note that the ranges must not overlap"
      caption="Nodes take the subnet primary; Pods and Services take secondary ranges. Overlap breaks routing."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <Box
        x={80}
        y={50}
        w={760}
        h={80}
        label="Subnet primary CIDR (nodes / VMs)"
        sub="example 10.0.0.0/20"
        highlight
      />
      <Box
        x={80}
        y={160}
        w={760}
        h={80}
        label="Secondary range: Pod IPs"
        sub="example 10.4.0.0/14, sized larger than nodes"
      />
      <Box
        x={80}
        y={270}
        w={760}
        h={80}
        label="Secondary range: Service ClusterIPs"
        sub="example 10.8.0.0/20"
      />
      <text x={460} y={390} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        VPC-native cluster: three blocks, no overlap, chosen at create time.
      </text>
    </PaperFigure>
  );
}

/** Secret Manager → External Secrets → Kubernetes Secret → Pod env. */
export function SecretManagerToPodDiagram() {
  return (
    <PaperFigure
      title="Secrets from Google into the Pod"
      alt="Four boxes in a row: Secret Manager, External Secrets Operator, Kubernetes Secret, then Pod process.env"
      caption="Secret Manager holds the value; the cluster syncs a copy; Next reads process.env. Do not bake Neon into the image."
      viewBox="0 0 920 360"
    >
      <ArrowDefs />
      <rect width="920" height="360" fill={PAPER} />
      <Box x={30} y={80} w={190} h={90} label="Secret Manager" sub="source of truth" highlight />
      <Arrow x1={220} y1={125} x2={250} y2={125} />
      <Box x={250} y={80} w={190} h={90} label="External Secrets" sub="sync in cluster" />
      <Arrow x1={440} y1={125} x2={470} y2={125} />
      <Box x={470} y={80} w={190} h={90} label="K8s Secret" sub="envFrom mount" />
      <Arrow x1={660} y1={125} x2={690} y2={125} />
      <Box x={690} y={80} w={200} h={90} label="Pod env" sub="process.env" highlight />
      <text x={460} y={230} textAnchor="middle" fill={INK} fontSize={15} fontFamily={DIAGRAM_FONT}>
        Same names as the app: DATABASE_URL, AUTH_SECRET
      </text>
      <text x={460} y={270} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        Practice lab: create and read a test secret in Secret Manager with gcloud.
      </text>
      <text x={460} y={310} textAnchor="middle" fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.8}>
        ExternalSecret YAML in portfolio-infra syncs keys into learn-dev and learn-prod.
      </text>
    </PaperFigure>
  );
}

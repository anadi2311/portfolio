"use client";

// Hand-drawn notebook theme tokens from .cursor/skills/diagram-theme/references/tokens.md
// Source: lesson framework diagrams for moving this specimen from GKE to Vercel.
import {
  Arrow,
  ArrowDefs,
  Box,
  DIAGRAM_FONT,
  INK,
  PAPER,
  PaperFigure,
} from "@/components/lesson-diagrams/CdnEdgeDiagrams";

function RowLabel({ y, text }: { y: number; text: string }) {
  return (
    <text
      x={24}
      y={y}
      fill={INK}
      fontSize={20}
      fontFamily={DIAGRAM_FONT}
    >
      {text}
    </text>
  );
}

/** Request path on GKE behind the Cloudflare proxy versus on Vercel with DNS only. */
export function GkeToVercelPathDiagram() {
  return (
    <PaperFigure
      title="Request path before and after the move to Vercel"
      alt="Two rows. Before: Jordan's browser goes to the Cloudflare proxy for TLS, cache, firewall, and redirect, then to a Google Cloud load balancer, then to a Next.js Pod on a GKE node, then to Neon Postgres. After: Cloudflare DNS only answers the address lookup, and Jordan's browser connects to the Vercel edge for TLS, CDN, firewall, and redirect, then to a Vercel Function running Next.js, then to the same Neon Postgres."
      caption="Lesson framework: the domain name, the code, and the database stay the same. The hops in between change owner."
      viewBox="0 0 920 440"
    >
      <rect width="920" height="440" fill={PAPER} />
      <ArrowDefs id="move-path-arrow" />

      <RowLabel y={44} text="Before: GKE behind the Cloudflare proxy" />
      <Box x={24} y={64} w={140} h={76} label="Jordan's browser" sub="https://anadi.space" />
      <Arrow x1={164} y1={102} x2={196} y2={102} markerId="move-path-arrow" />
      <Box
        x={200}
        y={58}
        w={200}
        h={88}
        label="Cloudflare proxy"
        sub="TLS · cache · firewall · redirect"
      />
      <Arrow x1={400} y1={102} x2={432} y2={102} markerId="move-path-arrow" />
      <Box x={436} y={64} w={150} h={76} label="GCP load balancer" sub="Origin CA cert" />
      <Arrow x1={586} y1={102} x2={618} y2={102} markerId="move-path-arrow" />
      <Box x={622} y={64} w={140} h={76} label="Next.js Pod" sub="GKE node, always on" />
      <Arrow x1={762} y1={102} x2={790} y2={102} markerId="move-path-arrow" />
      <Box x={794} y={64} w={104} h={76} label="Neon" sub="Postgres" dashed />

      <line
        x1={24}
        y1={196}
        x2={896}
        y2={196}
        stroke={INK}
        strokeWidth={1.5}
        strokeDasharray="4 6"
        opacity={0.5}
      />

      <RowLabel y={240} text="After: Vercel, Cloudflare answers DNS only" />
      <Box
        x={200}
        y={340}
        w={200}
        h={70}
        label="Cloudflare DNS"
        sub="gray cloud: answers the address"
        dashed
      />
      <Arrow x1={110} y1={336} x2={196} y2={372} dashed markerId="move-path-arrow" />
      <Box x={24} y={260} w={140} h={76} label="Jordan's browser" sub="https://anadi.space" />
      <Arrow x1={164} y1={298} x2={432} y2={298} markerId="move-path-arrow" />
      <Box
        x={436}
        y={254}
        w={200}
        h={88}
        label="Vercel edge"
        sub="TLS · CDN · firewall · redirect"
        highlight
      />
      <Arrow x1={636} y1={298} x2={662} y2={298} markerId="move-path-arrow" />
      <Box x={666} y={260} w={110} h={76} label="Function" sub="runs per request" highlight />
      <Arrow x1={776} y1={298} x2={790} y2={298} markerId="move-path-arrow" />
      <Box x={794} y={260} w={104} h={76} label="Neon" sub="same database" dashed />
    </PaperFigure>
  );
}

/** Cutover order with the rollback available after each step. */
export function CutoverOrderDiagram() {
  const steps = [
    { label: "1. Build on Vercel", sub: "env vars, first deploy", undo: "delete project" },
    { label: "2. Test vercel.app", sub: "4 routes return 200", undo: "nothing to undo" },
    { label: "3. Switch DNS", sub: "2 records, gray cloud", undo: "restore 2 records" },
    { label: "4. Uninstall Helm", sub: "0 forwarding rules", undo: "helm install" },
    { label: "5. Terraform off", sub: "enable_gke = false", undo: "flip true, apply" },
  ];
  const w = 160;
  const gap = 20;
  return (
    <PaperFigure
      title="Cutover order with a way back after each step"
      alt="Five boxes left to right: build on Vercel, test the vercel.app address, switch DNS, uninstall Helm until zero forwarding rules remain, and turn GKE off in Terraform. Under each box, the way to undo that step."
      caption="Lesson framework: each step leaves the previous one working, so a failure at any step has a short way back."
      viewBox="0 0 920 260"
    >
      <rect width="920" height="260" fill={PAPER} />
      <ArrowDefs id="cutover-arrow" />
      {steps.map((s, i) => {
        const x = 20 + i * (w + gap);
        return (
          <g key={s.label}>
            <Box x={x} y={50} w={w} h={84} label={s.label} sub={s.sub} highlight={i === 2} />
            {i < steps.length - 1 ? (
              <Arrow x1={x + w} y1={92} x2={x + w + gap - 2} y2={92} markerId="cutover-arrow" />
            ) : null}
            <text
              x={x + w / 2}
              y={176}
              textAnchor="middle"
              fill={INK}
              fontSize={14}
              fontFamily={DIAGRAM_FONT}
              opacity={0.7}
            >
              way back:
            </text>
            <text
              x={x + w / 2}
              y={198}
              textAnchor="middle"
              fill={INK}
              fontSize={16}
              fontFamily={DIAGRAM_FONT}
            >
              {s.undo}
            </text>
          </g>
        );
      })}
    </PaperFigure>
  );
}

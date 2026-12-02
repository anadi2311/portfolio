"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Hand-drawn notebook theme tokens from .cursor/skills/diagram-theme/references/tokens.md
// Source: lesson framework diagrams adapted for CDN, DNS, TLS, and edge caching on this specimen.
export const PAPER = "#FCFAF2";
export const INK = "#2E2B29";
export const HIGHLIGHT = "#FAED8C";
export const DIAGRAM_FONT = "var(--font-caveat), 'Caveat', cursive";

export function PaperFigure({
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

export function Box({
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

export function ArrowDefs({ id = "edge-arrow" }: { id?: string }) {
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

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  dashed = false,
  markerId = "edge-arrow",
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

/** Full request path from browser through Cloudflare edge to GKE origin. */
export function EdgeRequestPathDiagram() {
  return (
    <PaperFigure
      title="Request path from browser through edge to origin"
      alt="Diagram showing a browser requesting https://anadi.space, hitting Cloudflare Edge for DNS, TLS, CDN cache, and WAF, with a fast return path for cache hits and a forward path to Google Cloud HTTP Load Balancer, Next.js standalone Pod, and Neon Postgres plus Upstash Redis."
      caption="Lesson framework: public bytes return from the nearest Cloudflare edge node; cache misses and API writes continue to your GKE Load Balancer and Node origin."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <ArrowDefs id="edge-path-arrow" />
      <text
        x={460}
        y={38}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        From browser bar to Node origin
      </text>

      <Box x={24} y={100} w={132} h={76} label="Jordan's browser" sub="https://anadi.space" />
      <Arrow x1={156} y1={138} x2={194} y2={138} markerId="edge-path-arrow" />

      <Box
        x={198}
        y={84}
        w={226}
        h={108}
        label="Cloudflare Edge"
        sub="DNS · TLS · CDN cache · WAF"
        highlight
      />
      <Arrow x1={424} y1={138} x2={468} y2={138} markerId="edge-path-arrow" />

      <Box
        x={472}
        y={100}
        w={188}
        h={76}
        label="GKE HTTP(S) LB"
        sub="Ingress + NEG"
      />
      <Arrow x1={660} y1={138} x2={702} y2={138} markerId="edge-path-arrow" />

      <Box
        x={706}
        y={100}
        w={188}
        h={76}
        label="Next.js Pod"
        sub="standalone · port 3000"
      />

      <Arrow x1={800} y1={176} x2={800} y2={236} markerId="edge-path-arrow" />
      <Box
        x={686}
        y={240}
        w={210}
        h={66}
        label="Neon Postgres + Redis"
        sub="ledgers, auth, rate limits"
        dashed
      />

      {/* Fast return arc for cache hit */}
      <path
        d="M 310 194 Q 200 284 92 182"
        fill="none"
        stroke={INK}
        strokeWidth={2}
        strokeDasharray="6 4"
        markerEnd="url(#edge-path-arrow)"
      />
      <rect
        x={96}
        y={254}
        width={254}
        height={44}
        rx={10}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={1.5}
      />
      <text
        x={223}
        y={281}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Cache HIT: static files & public GETs return here
      </text>

      <text
        x={460}
        y={360}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Cache MISS, login cookies, and POST writes travel all the way to the Next.js Pod.
      </text>
      <text
        x={460}
        y={388}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
        opacity={0.78}
      >
        Swap the origin IP in DNS later and the browser URL stays https://anadi.space.
      </text>
    </PaperFigure>
  );
}

/** Registrar vs authoritative DNS host and recursive lookup chain. */
export function DnsLookupChainDiagram() {
  return (
    <PaperFigure
      title="Registrar delegation and DNS lookup chain"
      alt="Diagram separating the domain registrar Hostinger, which holds NS delegation pointers, from Cloudflare authoritative DNS, which stores A and CNAME records, and showing how a browser queries a recursive resolver to get an IP address."
      caption="Lesson framework: Hostinger holds domain ownership and NS pointers; Cloudflare holds the live A and CNAME records that resolvers read."
      viewBox="0 0 920 410"
    >
      <rect width="920" height="410" fill={PAPER} />
      <ArrowDefs id="dns-chain-arrow" />
      <text
        x={460}
        y={38}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        How anadi.space becomes an IP address
      </text>

      {/* Top row: runtime lookup */}
      <Box x={30} y={84} w={166} h={72} label="1. Browser" sub="types anadi.space" />
      <Arrow x1={196} y1={120} x2={242} y2={120} markerId="dns-chain-arrow" />

      <Box
        x={246}
        y={84}
        w={210}
        h={72}
        label="2. Recursive Resolver"
        sub="ISP or 1.1.1.1 (caches by TTL)"
      />
      <Arrow x1={456} y1={120} x2={504} y2={120} markerId="dns-chain-arrow" />

      <Box
        x={508}
        y={74}
        w={382}
        h={92}
        label="3. Cloudflare Authoritative DNS"
        sub="A anadi.space -> LB IP (proxied) · A dev -> dev IP"
        highlight
      />

      {/* Bottom row: ownership / NS delegation */}
      <Box
        x={30}
        y={240}
        w={310}
        h={84}
        label="Domain Registrar (Hostinger)"
        sub="Leases anadi.space · sets NS records only"
      />
      <Arrow x1={340} y1={282} x2={504} y2={282} dashed markerId="dns-chain-arrow" />

      <Box
        x={508}
        y={240}
        w={382}
        h={84}
        label="Delegated Zone at Cloudflare"
        sub="NS points .space registry here -> Cloudflare answers"
      />
      <Arrow x1={699} y1={240} x2={699} y2={170} dashed markerId="dns-chain-arrow" />

      <text
        x={460}
        y={368}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Orange cloud (proxied): resolver receives a Cloudflare edge IP, hiding your GKE IP.
      </text>
      <text
        x={460}
        y={392}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
        opacity={0.78}
      >
        Grey cloud (DNS-only): resolver receives your raw origin IP straight away.
      </text>
    </PaperFigure>
  );
}

/** Comparing Cloudflare TLS encryption modes across the two network hops. */
export function CloudflareTlsModesDiagram() {
  return (
    <PaperFigure
      title="Cloudflare TLS modes across two connections"
      alt="Comparison of Flexible, Full, and Full (Strict) TLS modes across two connections: Browser to Cloudflare Edge, and Cloudflare Edge to GKE Origin Load Balancer."
      caption="Lesson framework: Flexible leaves the origin connection unencrypted and triggers redirect loops; Full (Strict) encrypts and verifies both connections."
      viewBox="0 0 920 430"
    >
      <rect width="920" height="430" fill={PAPER} />
      <ArrowDefs id="tls-mode-arrow" />
      <text
        x={460}
        y={38}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        Two connections for HTTPS: edge and origin
      </text>

      {/* Column headers */}
      <text x={240} y={76} textAnchor="middle" fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Browser
      </text>
      <text x={520} y={76} textAnchor="middle" fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        Cloudflare Edge
      </text>
      <text x={800} y={76} textAnchor="middle" fill={INK} fontSize={16} fontFamily={DIAGRAM_FONT}>
        GKE Origin LB
      </text>

      {/* Row 1: Flexible */}
      <text x={32} y={136} fill={INK} fontSize={17} fontFamily={DIAGRAM_FONT}>
        Flexible
      </text>
      <text x={32} y={156} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.75}>
        Avoid in prod
      </text>
      <Box x={180} y={106} w={120} h={56} label="HTTPS" sub="encrypted" />
      <Arrow x1={300} y1={134} x2={456} y2={134} markerId="tls-mode-arrow" />
      <Box x={460} y={106} w={120} h={56} label="Edge Cert" sub="Universal SSL" />
      <Arrow x1={580} y1={134} x2={736} y2={134} dashed markerId="tls-mode-arrow" />
      <text x={658} y={122} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        HTTP port 80 (plain)
      </text>
      <Box x={740} y={106} w={132} h={56} label="No Origin Cert" sub="redirect loop risk" dashed />

      {/* Row 2: Full */}
      <text x={32} y={228} fill={INK} fontSize={17} fontFamily={DIAGRAM_FONT}>
        Full
      </text>
      <text x={32} y={248} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT} opacity={0.75}>
        Temp bridge
      </text>
      <Box x={180} y={198} w={120} h={56} label="HTTPS" sub="encrypted" />
      <Arrow x1={300} y1={226} x2={456} y2={226} markerId="tls-mode-arrow" />
      <Box x={460} y={198} w={120} h={56} label="Edge Cert" sub="Universal SSL" />
      <Arrow x1={580} y1={226} x2={736} y2={226} markerId="tls-mode-arrow" />
      <text x={658} y={214} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        HTTPS (unverified)
      </text>
      <Box x={740} y={198} w={132} h={56} label="Any Cert" sub="self-signed ok" />

      {/* Row 3: Full (Strict) */}
      <rect
        x={20}
        y={284}
        width={880}
        height={84}
        rx={14}
        fill={HIGHLIGHT}
        fillOpacity={0.42}
        stroke={INK}
        strokeWidth={1.5}
      />
      <text x={32} y={322} fill={INK} fontSize={18} fontFamily={DIAGRAM_FONT}>
        Full (Strict)
      </text>
      <text x={32} y={344} fill={INK} fontSize={13} fontFamily={DIAGRAM_FONT}>
        Production bar
      </text>
      <Box x={180} y={298} w={120} h={56} label="HTTPS" sub="verified CA" highlight />
      <Arrow x1={300} y1={326} x2={456} y2={326} markerId="tls-mode-arrow" />
      <Box x={460} y={298} w={120} h={56} label="Edge Cert" sub="Universal SSL" highlight />
      <Arrow x1={580} y1={326} x2={736} y2={326} markerId="tls-mode-arrow" />
      <text x={658} y={314} textAnchor="middle" fill={INK} fontSize={14} fontFamily={DIAGRAM_FONT}>
        HTTPS (verified)
      </text>
      <Box x={740} y={298} w={132} h={56} label="Origin Cert" sub="CA or CF Origin" highlight />

      <text
        x={460}
        y={404}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        AUTH_TRUST_HOST=true lets Auth.js read X-Forwarded-Proto: https from the proxy chain.
      </text>
    </PaperFigure>
  );
}

/** Shared edge cache boundary: what Cloudflare caches vs what bypasses to origin. */
export function EdgeCacheBoundaryDiagram() {
  return (
    <PaperFigure
      title="Shared CDN cache boundary on Portfolio"
      alt="Two lanes separating public cacheable bytes (Next.js static chunks, diagram PNGs, and public GET reaction counts) from private or write routes that must bypass shared edge caching (GET highlights, GET reactions/me, GET comments, POST writes, and auth callbacks)."
      caption="Lesson framework: cache public bytes that look identical for every reader; keep cookie-scoped reads and writes off the shared edge cache."
      viewBox="0 0 920 420"
    >
      <rect width="920" height="420" fill={PAPER} />
      <text
        x={460}
        y={38}
        textAnchor="middle"
        fill={INK}
        fontSize={24}
        fontFamily={DIAGRAM_FONT}
      >
        What the shared edge may store vs skip
      </text>

      {/* Left lane: Cacheable */}
      <rect
        x={30}
        y={64}
        width={415}
        height={304}
        rx={14}
        fill={HIGHLIGHT}
        fillOpacity={0.35}
        stroke={INK}
        strokeWidth={2}
      />
      <text x={238} y={96} textAnchor="middle" fill={INK} fontSize={19} fontFamily={DIAGRAM_FONT}>
        Safe on shared CDN edge
      </text>
      <Box
        x={52}
        y={114}
        w={370}
        h={62}
        label="/_next/static/*  &  /learn/diagrams/*"
        sub="Content-hashed JS/CSS & PNGs · immutable long TTL"
        highlight
      />
      <Box
        x={52}
        y={192}
        w={370}
        h={62}
        label="GET /api/lessons/.../reactions (and views/starts)"
        sub="Cache-Control: public, max-age=30, stale-while-revalidate=60"
        highlight
      />
      <Box
        x={52}
        y={270}
        w={370}
        h={62}
        label="Public marketing & lesson assets"
        sub="Identical bytes for every visitor worldwide"
        highlight
      />

      {/* Right lane: Bypass */}
      <rect
        x={475}
        y={64}
        width={415}
        height={304}
        rx={14}
        fill={PAPER}
        stroke={INK}
        strokeWidth={2}
        strokeDasharray="6 4"
      />
      <text x={682} y={96} textAnchor="middle" fill={INK} fontSize={19} fontFamily={DIAGRAM_FONT}>
        Must bypass shared CDN edge
      </text>
      <Box
        x={497}
        y={114}
        w={370}
        h={62}
        label="GET /api/highlights  &  GET .../reactions/me"
        sub="Cache-Control: private, no-store (visitor or user specific)"
      />
      <Box
        x={497}
        y={192}
        w={370}
        h={62}
        label="GET /api/comments"
        sub="Cache-Control: private, max-age=10 (browser only, not CDN)"
      />
      <Box
        x={497}
        y={270}
        w={370}
        h={62}
        label="POST writes, /api/auth/*, /api/metrics"
        sub="Cache-Control: no-store · session cookies & live mutations"
      />

      <text
        x={460}
        y={398}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        A single wildcard Cache Everything rule over /api/highlights would leak one reader&apos;s notes to the next.
      </text>
    </PaperFigure>
  );
}

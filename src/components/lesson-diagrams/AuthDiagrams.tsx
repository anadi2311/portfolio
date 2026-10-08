"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const PAPER = "#FCFAF2";
const INK = "#2E2B29";
const HIGHLIGHT = "#FAED8C";
/** Same handwritten family as product lesson Figma diagrams (Caveat). */
const DIAGRAM_FONT = "var(--font-caveat), 'Caveat', cursive";

type SwimlaneFigureProps = {
  title: string;
  alt: string;
  caption: ReactNode;
  children: ReactNode;
  viewBox?: string;
};

/** Expandable SVG figure — same click-to-zoom pattern as LessonFigure. */
function SwimlaneFigure({
  title,
  alt,
  caption,
  children,
  viewBox = "0 0 920 520",
}: SwimlaneFigureProps) {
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

function ActorHeader({
  x,
  label,
  width = 160,
}: {
  x: number;
  label: string;
  width?: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={24}
        width={width}
        height={36}
        rx={8}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
        strokeDasharray="0"
      />
      <text
        x={x + width / 2}
        y={47}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        {label}
      </text>
      <line
        x1={x + width / 2}
        y1={60}
        x2={x + width / 2}
        y2={500}
        stroke={INK}
        strokeWidth={1.5}
        strokeDasharray="5 4"
        opacity={0.45}
      />
    </g>
  );
}

function Message({
  y,
  fromX,
  toX,
  label,
  dashed = false,
}: {
  y: number;
  fromX: number;
  toX: number;
  label: string;
  dashed?: boolean;
}) {
  const left = Math.min(fromX, toX);
  const right = Math.max(fromX, toX);
  const dir = toX >= fromX ? 1 : -1;
  return (
    <g>
      <line
        x1={fromX}
        y1={y}
        x2={toX - dir * 8}
        y2={y}
        stroke={INK}
        strokeWidth={2}
        strokeDasharray={dashed ? "6 4" : undefined}
      />
      <polygon
        points={
          dir > 0
            ? `${toX},${y} ${toX - 10},${y - 5} ${toX - 10},${y + 5}`
            : `${toX},${y} ${toX + 10},${y - 5} ${toX + 10},${y + 5}`
        }
        fill={INK}
      />
      <text
        x={(left + right) / 2}
        y={y - 8}
        textAnchor="middle"
        fill={INK}
        fontSize={13}
        fontFamily={DIAGRAM_FONT}
      >
        {label}
      </text>
    </g>
  );
}

/** Password login swimlane: Browser, App, DB. */
export function AuthPasswordSwimlaneDiagram() {
  const b = 100;
  const a = 400;
  const d = 720;
  return (
    <SwimlaneFigure
      title="Password login swimlane"
      alt="Swimlane: Browser posts credentials to App; App queries DB and bcrypt-compares; App sets JWT cookie back to Browser"
      caption="Lesson framework: password AuthN swimlane. Hash stays in the DB; only the comparison result crosses the trust boundary."
    >
      <rect width="920" height="520" fill={PAPER} />
      <ActorHeader x={b - 80} label="Browser" />
      <ActorHeader x={a - 80} label="Next / Auth.js" />
      <ActorHeader x={d - 80} label="DB" />
      <Message y={110} fromX={b} toX={a} label="1. POST email + password (TLS)" />
      <Message y={170} fromX={a} toX={d} label="2. SELECT user by email" />
      <Message y={230} fromX={d} toX={a} label="3. row + passwordHash" dashed />
      <text
        x={a}
        y={280}
        textAnchor="middle"
        fill={INK}
        fontSize={13}
        fontFamily={DIAGRAM_FONT}
      >
        4. bcrypt.compare (CPU-bound)
      </text>
      <rect
        x={a - 110}
        y={262}
        width={220}
        height={28}
        rx={6}
        fill={HIGHLIGHT}
        opacity={0.55}
      />
      <Message y={340} fromX={a} toX={b} label="5. Set-Cookie session JWT (HttpOnly)" dashed />
      <Message y={400} fromX={b} toX={a} label="6. GET /account (Cookie: session)" />
      <Message y={460} fromX={a} toX={b} label="7. 200 HTML (authenticated)" dashed />
    </SwimlaneFigure>
  );
}

/** Magic link swimlane: Browser, App, Mail, User inbox. */
export function AuthMagicLinkSwimlaneDiagram() {
  const b = 80;
  const a = 300;
  const m = 520;
  const u = 760;
  return (
    <SwimlaneFigure
      title="Magic link swimlane"
      alt="Swimlane: Browser submits email; App stores verification token and calls Resend; user clicks link; App consumes token and sets session"
      caption="Lesson framework: magic-link swimlane. Inbox possession is the proof; the token is single-use."
      viewBox="0 0 920 560"
    >
      <rect width="920" height="560" fill={PAPER} />
      <ActorHeader x={b - 70} label="Browser" width={140} />
      <ActorHeader x={a - 70} label="App" width={140} />
      <ActorHeader x={m - 70} label="Resend" width={140} />
      <ActorHeader x={u - 70} label="Inbox" width={140} />
      <Message y={110} fromX={b} toX={a} label="1. POST email" />
      <text
        x={a}
        y={165}
        textAnchor="middle"
        fill={INK}
        fontSize={12}
        fontFamily={DIAGRAM_FONT}
      >
        2. INSERT verificationToken
      </text>
      <Message y={220} fromX={a} toX={m} label="3. Send mail + URL" />
      <Message y={280} fromX={m} toX={u} label="4. Deliver email" dashed />
      <Message y={340} fromX={u} toX={b} label="5. User clicks link" dashed />
      <Message y={400} fromX={b} toX={a} label="6. GET callback?token=" />
      <text
        x={a}
        y={450}
        textAnchor="middle"
        fill={INK}
        fontSize={12}
        fontFamily={DIAGRAM_FONT}
      >
        7. Consume token (once) → create/find user
      </text>
      <Message y={500} fromX={a} toX={b} label="8. Set-Cookie JWT" dashed />
    </SwimlaneFigure>
  );
}

/** OAuth authorization-code swimlane. */
export function AuthOauthSwimlaneDiagram() {
  const b = 90;
  const a = 340;
  const i = 680;
  return (
    <SwimlaneFigure
      title="OAuth authorization code swimlane"
      alt="Swimlane: Browser redirected to IdP; user consents; IdP returns code to App callback; App exchanges code for tokens with client secret"
      caption="Lesson framework: OAuth 2.0 authorization code. The browser never holds the client secret; the server exchanges the code."
      viewBox="0 0 920 580"
    >
      <rect width="920" height="580" fill={PAPER} />
      <ActorHeader x={b - 70} label="Browser" width={140} />
      <ActorHeader x={a - 80} label="Your app" width={160} />
      <ActorHeader x={i - 90} label="IdP (Google…)" width={180} />
      <Message y={110} fromX={b} toX={a} label="1. Click Continue with Google" />
      <Message y={170} fromX={a} toX={b} label="2. 302 → IdP /authorize" dashed />
      <Message y={230} fromX={b} toX={i} label="3. GET /authorize?client_id&redirect_uri&scope" />
      <text
        x={i}
        y={285}
        textAnchor="middle"
        fill={INK}
        fontSize={12}
        fontFamily={DIAGRAM_FONT}
      >
        4. User consents (password stays at IdP)
      </text>
      <rect
        x={i - 120}
        y={268}
        width={240}
        height={28}
        rx={6}
        fill={HIGHLIGHT}
        opacity={0.5}
      />
      <Message y={340} fromX={i} toX={b} label="5. 302 → /api/auth/callback?code=" dashed />
      <Message y={400} fromX={b} toX={a} label="6. Browser hits callback with code" />
      <Message y={460} fromX={a} toX={i} label="7. POST token (code + client_secret)" />
      <Message y={520} fromX={i} toX={a} label="8. access_token + id_token" dashed />
      <text
        x={a}
        y={560}
        textAnchor="middle"
        fill={INK}
        fontSize={12}
        fontFamily={DIAGRAM_FONT}
      >
        9. Upsert user/account → Set-Cookie JWT → redirect
      </text>
    </SwimlaneFigure>
  );
}

/** TLS layers vs app auth. */
export function AuthTlsVsAppDiagram() {
  return (
    <SwimlaneFigure
      title="TLS vs application auth"
      alt="Two stacked boxes: TLS encrypts the wire; application AuthN and AuthZ decide who may act"
      caption="Lesson framework: TLS seals the envelope; AuthN/AuthZ decide who opens which drawer."
      viewBox="0 0 920 360"
    >
      <rect width="920" height="360" fill={PAPER} />
      <rect
        x={60}
        y={40}
        width={800}
        height={120}
        rx={12}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
        opacity={0.7}
      />
      <text
        x={460}
        y={90}
        textAnchor="middle"
        fill={INK}
        fontSize={20}
        fontFamily={DIAGRAM_FONT}
      >
        TLS / HTTPS — encrypts bytes in transit
      </text>
      <text
        x={460}
        y={120}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Café Wi-Fi cannot read password or cookie on the wire
      </text>
      <rect
        x={120}
        y={190}
        width={680}
        height={120}
        rx={12}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={460}
        y={240}
        textAnchor="middle"
        fill={INK}
        fontSize={20}
        fontFamily={DIAGRAM_FONT}
      >
        App AuthN + AuthZ — who, and may they?
      </text>
      <text
        x={460}
        y={275}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Session JWT, roles, highlight save → 401 / 403
      </text>
    </SwimlaneFigure>
  );
}

/**
 * Specimen TLS certificate viewer — fields a PM/eng reads when checking the lock.
 * Invented classroom values for yoursite.com; not a real live cert.
 */
export function AuthCertificateSpecimenDiagram() {
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";
  const rows: { label: string; value: string; note?: string }[] = [
    { label: "Issued to", value: "yoursite.com" },
    {
      label: "Also covers (SAN)",
      value: "yoursite.com, www.yoursite.com",
    },
    {
      label: "Issued by",
      value: "Let's Encrypt Authority X3",
      note: "CA the browser already trusts",
    },
    {
      label: "Valid from",
      value: "2026-09-01 12:00:00 UTC",
    },
    {
      label: "Valid to",
      value: "2026-11-30 12:00:00 UTC",
      note: "~90 days — renew before this",
    },
    {
      label: "Public key",
      value: "RSA 2048-bit (or ECDSA P-256)",
    },
    {
      label: "Serial",
      value: "03:a1:7f:…:9c (unique per cert)",
    },
  ];

  return (
    <SwimlaneFigure
      title="Example TLS certificate"
      alt="Specimen certificate viewer for yoursite.com issued by Let's Encrypt with validity dates and SAN names"
      caption="Lesson specimen: what the browser lock → Certificate shows. Name must match the URL; dates must cover today."
      viewBox="0 0 920 640"
    >
      <rect width="920" height="640" fill={PAPER} />

      {/* Certificate card */}
      <rect
        x={70}
        y={36}
        width={780}
        height={560}
        rx={14}
        fill="#FFFDF8"
        stroke={INK}
        strokeWidth={2}
      />
      <rect
        x={70}
        y={36}
        width={780}
        height={72}
        rx={14}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
      />
      {/* Squash bottom corners of header highlight */}
      <rect x={70} y={72} width={780} height={36} fill={HIGHLIGHT} />
      <line
        x1={70}
        y1={108}
        x2={850}
        y2={108}
        stroke={INK}
        strokeWidth={1.5}
      />

      <text
        x={100}
        y={78}
        fill={INK}
        fontSize={26}
        fontFamily={DIAGRAM_FONT}
        fontWeight={700}
      >
        Certificate
      </text>
      <text
        x={280}
        y={78}
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        (browser → lock icon → Connection is secure → Certificate)
      </text>

      {rows.map((row, i) => {
        const y = 150 + i * 58;
        return (
          <g key={row.label}>
            <text
              x={100}
              y={y}
              fill={INK}
              fontSize={15}
              fontFamily={DIAGRAM_FONT}
            >
              {row.label}
            </text>
            <text x={100} y={y + 24} fill={INK} fontSize={14} fontFamily={mono}>
              {row.value}
            </text>
            {row.note ? (
              <text
                x={520}
                y={y + 24}
                fill={INK}
                fontSize={14}
                fontFamily={DIAGRAM_FONT}
                opacity={0.85}
              >
                ← {row.note}
              </text>
            ) : null}
            {i < rows.length - 1 ? (
              <line
                x1={100}
                y1={y + 38}
                x2={820}
                y2={y + 38}
                stroke={INK}
                strokeWidth={1}
                strokeDasharray="4 5"
                opacity={0.35}
              />
            ) : null}
          </g>
        );
      })}

      <rect
        x={100}
        y={548}
        width={720}
        height={28}
        rx={6}
        fill={HIGHLIGHT}
        opacity={0.55}
      />
      <text
        x={460}
        y={568}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Mismatch or past Valid to → browser interstitial (checkout is down)
      </text>
    </SwimlaneFigure>
  );
}

/** AuthN vs AuthZ with highlight scene. */
export function AuthnAuthzDiagram() {
  return (
    <SwimlaneFigure
      title="AuthN versus AuthZ"
      alt="Two columns: Authentication proves identity; Authorization checks permission to save highlight"
      caption="Lesson framework: AuthN answers who; AuthZ answers may they save this highlight."
      viewBox="0 0 920 400"
    >
      <rect width="920" height="400" fill={PAPER} />
      <rect
        x={50}
        y={50}
        width={380}
        height={280}
        rx={12}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
        opacity={0.55}
      />
      <text
        x={240}
        y={100}
        textAnchor="middle"
        fill={INK}
        fontSize={22}
        fontFamily={DIAGRAM_FONT}
      >
        Authentication
      </text>
      <text
        x={240}
        y={140}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Prove who you are
      </text>
      <text
        x={240}
        y={190}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        password · magic link · Google
      </text>
      <text
        x={240}
        y={230}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Missing → 401
      </text>
      <rect
        x={490}
        y={50}
        width={380}
        height={280}
        rx={12}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={680}
        y={100}
        textAnchor="middle"
        fill={INK}
        fontSize={22}
        fontFamily={DIAGRAM_FONT}
      >
        Authorization
      </text>
      <text
        x={680}
        y={140}
        textAnchor="middle"
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        May this identity do that?
      </text>
      <text
        x={680}
        y={190}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        save highlight · delete comment
      </text>
      <text
        x={680}
        y={230}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Forbidden → 403
      </text>
    </SwimlaneFigure>
  );
}

/** TLS hop chain for café login POST. */
export function AuthTlsHandshakeDiagram() {
  const hops = [
    { x: 70, label: "Browser" },
    { x: 260, label: "TLS tunnel" },
    { x: 470, label: "Edge / LB" },
    { x: 680, label: "App" },
  ];
  return (
    <SwimlaneFigure
      title="TLS on a login POST"
      alt="Four hops: browser, TLS tunnel, edge load balancer, app — password encrypted on the public hop"
      caption="Lesson framework: café Wi-Fi sees ciphertext. The edge often terminates TLS; the app still must AuthN and AuthZ."
      viewBox="0 0 920 280"
    >
      <rect width="920" height="280" fill={PAPER} />
      {hops.map((h, i) => (
        <g key={h.label}>
          <rect
            x={h.x}
            y={90}
            width={140}
            height={70}
            rx={10}
            fill={i === 1 ? HIGHLIGHT : "none"}
            stroke={INK}
            strokeWidth={2}
            opacity={i === 1 ? 0.85 : 1}
          />
          <text
            x={h.x + 70}
            y={132}
            textAnchor="middle"
            fill={INK}
            fontSize={16}
            fontFamily={DIAGRAM_FONT}
          >
            {h.label}
          </text>
          {i < hops.length - 1 ? (
            <path
              d={`M ${h.x + 145} 125 L ${hops[i + 1].x - 5} 125`}
              stroke={INK}
              strokeWidth={2}
              fill="none"
              markerEnd="url(#auth-arrow)"
            />
          ) : null}
        </g>
      ))}
      <defs>
        <marker
          id="auth-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L6,3 L0,6 Z" fill={INK} />
        </marker>
      </defs>
      <text
        x={460}
        y={220}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Password + cookie ride encrypted on the public hop
      </text>
    </SwimlaneFigure>
  );
}

/** Session revoke via sessionVersion bump. */
export function AuthSessionRevokeDiagram() {
  return (
    <SwimlaneFigure
      title="JWT revoke with sessionVersion"
      alt="Two JWTs: old sessionVersion rejected after Sign out everywhere bumps the user row"
      caption="Lesson framework: opaque DB sessions delete a row; JWT sessions here bump sessionVersion so old cookies fail."
      viewBox="0 0 920 340"
    >
      <rect width="920" height="340" fill={PAPER} />
      <rect
        x={60}
        y={50}
        width={360}
        height={120}
        rx={12}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={240}
        y={95}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        JWT cookie · sessionVersion=3
      </text>
      <text
        x={240}
        y={130}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Laptop still logged in
      </text>
      <rect
        x={500}
        y={50}
        width={360}
        height={120}
        rx={12}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
        opacity={0.75}
      />
      <text
        x={680}
        y={95}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        user.sessionVersion → 4
      </text>
      <text
        x={680}
        y={130}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Sign out everywhere
      </text>
      <text
        x={460}
        y={240}
        textAnchor="middle"
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        Next request: token v3 ≠ row v4 → session invalidated
      </text>
      <text
        x={460}
        y={280}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Phone and stolen cookie both lose access
      </text>
    </SwimlaneFigure>
  );
}

/**
 * Bearer key + JWT three pieces with specimen Jordan claims.
 * Prefer scene + anatomy over dictionary definitions.
 */
export function AuthBearerJwtDiagram() {
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";
  return (
    <SwimlaneFigure
      title="Bearer token and JWT anatomy"
      alt="Phone sends Authorization Bearer header; JWT splits into header, payload with Jordan claims, and signature"
      caption="Lesson framework: the Bearer string is the key. A JWT is one common shape of that key, with readable claims plus a signature."
      viewBox="0 0 920 620"
    >
      <rect width="920" height="620" fill={PAPER} />

      {/* Scene: phone → API */}
      <rect
        x={50}
        y={36}
        width={200}
        height={100}
        rx={12}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
        opacity={0.8}
      />
      <text
        x={150}
        y={80}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        Jordan's phone app
      </text>
      <text
        x={150}
        y={108}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        wants to save a highlight
      </text>

      <path
        d="M 260 86 L 380 86"
        stroke={INK}
        strokeWidth={2}
        fill="none"
        markerEnd="url(#jwt-arrow)"
      />

      <rect
        x={390}
        y={28}
        width={480}
        height={116}
        rx={12}
        fill="#FFFDF8"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={410}
        y={58}
        fill={INK}
        fontSize={15}
        fontFamily={DIAGRAM_FONT}
      >
        Each API call carries the key in a header
      </text>
      <text x={410} y={92} fill={INK} fontSize={13} fontFamily={mono}>
        Authorization: Bearer eyJhbGciOi…sig
      </text>
      <text
        x={410}
        y={120}
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Whoever holds this string acts as Jordan until it expires
      </text>

      {/* JWT three pieces */}
      <text
        x={460}
        y={190}
        textAnchor="middle"
        fill={INK}
        fontSize={20}
        fontFamily={DIAGRAM_FONT}
      >
        When that Bearer string is a JWT, it is three pieces joined by dots
      </text>

      <rect
        x={50}
        y={220}
        width={260}
        height={200}
        rx={12}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={180}
        y={255}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        1. Header
      </text>
      <text
        x={180}
        y={290}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        How it was signed
      </text>
      <text x={70} y={330} fill={INK} fontSize={12} fontFamily={mono}>
        {"{ alg: HS256,"}
      </text>
      <text x={70} y={352} fill={INK} fontSize={12} fontFamily={mono}>
        {"  typ: JWT }"}
      </text>
      <text
        x={180}
        y={395}
        textAnchor="middle"
        fill={INK}
        fontSize={13}
        fontFamily={DIAGRAM_FONT}
      >
        eyJhbGciOi…
      </text>

      <text
        x={325}
        y={320}
        textAnchor="middle"
        fill={INK}
        fontSize={28}
        fontFamily={DIAGRAM_FONT}
      >
        .
      </text>

      <rect
        x={350}
        y={220}
        width={260}
        height={200}
        rx={12}
        fill={HIGHLIGHT}
        stroke={INK}
        strokeWidth={2}
        opacity={0.75}
      />
      <text
        x={480}
        y={255}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        2. Payload (claims)
      </text>
      <text x={370} y={295} fill={INK} fontSize={12} fontFamily={mono}>
        sub: e53096c4-…
      </text>
      <text x={370} y={318} fill={INK} fontSize={12} fontFamily={mono}>
        role: user
      </text>
      <text x={370} y={341} fill={INK} fontSize={12} fontFamily={mono}>
        exp: 2026-10-15
      </text>
      <text
        x={480}
        y={380}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Readable (not secret)
      </text>

      <text
        x={625}
        y={320}
        textAnchor="middle"
        fill={INK}
        fontSize={28}
        fontFamily={DIAGRAM_FONT}
      >
        .
      </text>

      <rect
        x={650}
        y={220}
        width={220}
        height={200}
        rx={12}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={760}
        y={255}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        3. Signature
      </text>
      <text
        x={760}
        y={300}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        Server checks this
      </text>
      <text
        x={760}
        y={330}
        textAnchor="middle"
        fill={INK}
        fontSize={14}
        fontFamily={DIAGRAM_FONT}
      >
        with AUTH_SECRET
      </text>
      <text
        x={760}
        y={380}
        textAnchor="middle"
        fill={INK}
        fontSize={13}
        fontFamily={DIAGRAM_FONT}
      >
        Tamper → reject
      </text>

      {/* Contrast strip */}
      <rect
        x={50}
        y={460}
        width={820}
        height={120}
        rx={12}
        fill="#FFFDF8"
        stroke={INK}
        strokeWidth={2}
      />
      <text
        x={70}
        y={500}
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        Coat-check cookie (this website): browser sends an opaque id; server looks up a row.
      </text>
      <text
        x={70}
        y={535}
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        Bearer JWT (many APIs / this site's Auth.js cookie contents): server verifies the signature
      </text>
      <text
        x={70}
        y={560}
        fill={INK}
        fontSize={16}
        fontFamily={DIAGRAM_FONT}
      >
        without a session row. To revoke early, bump sessionVersion (or use a blocklist).
      </text>

      <defs>
        <marker
          id="jwt-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L6,3 L0,6 Z" fill={INK} />
        </marker>
      </defs>
    </SwimlaneFigure>
  );
}

/**
 * Where bearer/session tokens live and common theft paths.
 */
export function AuthTokenStorageDiagram() {
  const boxes = [
    {
      x: 40,
      title: "This website",
      line1: "HttpOnly cookie",
      line2: "JS cannot read it",
      threat: "Stolen laptop still works",
    },
    {
      x: 250,
      title: "Mobile app",
      line1: "Keychain / Keystore",
      line2: "OS-locked vault",
      threat: "Root / bad storage leaks",
    },
    {
      x: 460,
      title: "SPA localStorage",
      line1: "JS can read it",
      line2: "Easy for XSS",
      threat: "Script steals Bearer",
    },
    {
      x: 670,
      title: "On the wire",
      line1: "HTTPS → encrypted",
      line2: "HTTP → visible",
      threat: "Café sniff only if clear",
    },
  ];

  return (
    <SwimlaneFigure
      title="Where the bearer string lives"
      alt="Four boxes: HttpOnly cookie, mobile secure storage, localStorage XSS risk, and HTTPS vs café sniff"
      caption="Lesson framework: TLS hides the hop. Storage choice decides whether JS, malware, or a laptop thief can reuse Jordan's proof."
      viewBox="0 0 920 360"
    >
      <rect width="920" height="360" fill={PAPER} />
      <text
        x={460}
        y={40}
        textAnchor="middle"
        fill={INK}
        fontSize={18}
        fontFamily={DIAGRAM_FONT}
      >
        Same Bearer idea — different shelves
      </text>
      {boxes.map((b) => (
        <g key={b.title}>
          <rect
            x={b.x}
            y={70}
            width={190}
            height={220}
            rx={12}
            fill={b.title === "SPA localStorage" ? HIGHLIGHT : "#FFFDF8"}
            stroke={INK}
            strokeWidth={2}
            opacity={b.title === "SPA localStorage" ? 0.85 : 1}
          />
          <text
            x={b.x + 95}
            y={110}
            textAnchor="middle"
            fill={INK}
            fontSize={16}
            fontFamily={DIAGRAM_FONT}
          >
            {b.title}
          </text>
          <text
            x={b.x + 95}
            y={155}
            textAnchor="middle"
            fill={INK}
            fontSize={14}
            fontFamily={DIAGRAM_FONT}
          >
            {b.line1}
          </text>
          <text
            x={b.x + 95}
            y={185}
            textAnchor="middle"
            fill={INK}
            fontSize={14}
            fontFamily={DIAGRAM_FONT}
          >
            {b.line2}
          </text>
          <text
            x={b.x + 95}
            y={240}
            textAnchor="middle"
            fill={INK}
            fontSize={13}
            fontFamily={DIAGRAM_FONT}
          >
            {b.threat}
          </text>
        </g>
      ))}
    </SwimlaneFigure>
  );
}

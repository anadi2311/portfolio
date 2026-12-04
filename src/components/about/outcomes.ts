import { roles, type Role } from "@/data/about";

/**
 * Headline outcomes, each lifted from a role bullet in @/data/about (figures verbatim).
 * The scale strips draw the same numbers, so nothing here is decoration.
 */

export type Strip =
  /** Rows on one linear scale. `lit` is the outcome; the rest is the baseline. */
  | { kind: "bars"; max: number; rows: { label: string; value: number; lit?: boolean }[] }
  /** Months from zero to the outcome. All rulers share one months-per-pixel scale. */
  | { kind: "ruler"; months: number; from?: string; to: string }
  /** One tick per unit, grouped in tens, with an open end for "+". */
  | { kind: "ticks"; count: number; open?: boolean };

export type Readout = {
  key: string;
  /** Short channel name on the readout, e.g. "TVS". */
  channel: string;
  value: string;
  unit?: string;
  label: string;
  detail: string;
  /** The whole readout as one plain sentence for screen readers. */
  sr: string;
  role: Role;
  strip: Strip;
  wide?: boolean;
};

export type Status = {
  value: string;
  label: string;
  detail: string;
  role: Role;
};

function role(title: string, org: string) {
  return roles.find((r) => r.title === title && r.org === org);
}

const head = role("Head of Staking Products", "Obol Labs");
const senior = role("Senior Product Manager", "Obol Labs");
const covalent = role("Product Manager", "Covalent");

const all: (Omit<Readout, "role"> & { role?: Role })[] = [
  {
    key: "tvs",
    channel: "TVS",
    value: "~100×",
    label: "TVS, by hardening shared primitives",
    detail: "7k → 800k ETH · ~$3B peak",
    sr: "TVS grew about 100 times, from 7k to 800k ETH, about $3B at peak, by hardening shared primitives instead of one-off partner builds.",
    role: head,
    wide: true,
    strip: {
      kind: "bars",
      max: 800,
      rows: [
        { label: "7k ETH", value: 7 },
        { label: "800k ETH", value: 800, lit: true },
      ],
    },
  },
  {
    key: "arr",
    channel: "ARR",
    value: "$3M",
    unit: "ARR",
    label: "From a zero-revenue API stream",
    detail: "In 15 months",
    sr: "Took a zero-revenue API stream to $3M ARR in 15 months, after pricing the API SKUs (Stripe) with sales and marketing.",
    role: covalent,
    strip: { kind: "ruler", months: 15, from: "$0", to: "$3M" },
  },
  {
    key: "increment",
    channel: "ARR",
    value: "~$1M",
    unit: "ARR",
    label: "Increment, owned end to end",
    detail: "Within 6 months",
    sr: "Increment, owned end to end, reached about $1M ARR within 6 months.",
    role: covalent,
    strip: { kind: "ruler", months: 6, to: "~$1M" },
  },
  {
    key: "chains",
    channel: "Coverage",
    value: "150+",
    unit: "chains",
    label: "Custom APIs and DeFi/NFT dashboards",
    detail: "Built in ~10 minutes",
    sr: "Increment covered 150+ chains with custom APIs and DeFi/NFT dashboards built in about 10 minutes.",
    role: covalent,
    strip: { kind: "ticks", count: 150, open: true },
  },
  {
    key: "infra",
    channel: "Infra cost",
    value: "~50%",
    unit: "lower",
    label: "AI in product and workflow",
    detail: "Institutional node errors down ~10%",
    sr: "Infra cost down about 50% and institutional node errors down about 10%, with AI in product and workflow, including a RAG agent over Loki for node debugging.",
    role: senior,
    strip: {
      kind: "bars",
      max: 100,
      rows: [
        { label: "Before", value: 100 },
        { label: "After", value: 50, lit: true },
      ],
    },
  },
];

/** Readouts whose source role still exists in the data (a renamed role drops out, never misattributes). */
export const READOUTS: Readout[] = all.filter((r): r is Readout => Boolean(r.role));

export const STATUS: Status | null = head
  ? {
      value: "0",
      label: "security exploits on institutional-grade contracts",
      detail: "Mainnet gated with Legal/Compliance: audits, bug bounties.",
      role: head,
    }
  : null;

/** Longest ruler, so every ruler is drawn on the same months-per-pixel scale. */
export const RULER_MONTHS = Math.max(
  1,
  ...READOUTS.map((r) => (r.strip.kind === "ruler" ? r.strip.months : 0)),
);

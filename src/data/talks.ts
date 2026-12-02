export type Talk = {
  title: string;
  /** YouTube video id (the part after v=) */
  youtubeId: string;
  /** YouTube upload date as YYYY-MM-DD */
  uploaded: string;
  /** Optional start time in seconds (deep link into a longer recording) */
  startSeconds?: number;
  note?: string;
};

export const talks: Talk[] = [
  {
    title: "Querying blockchain data through one unified API",
    youtubeId: "qVCxoCJC4pU",
    uploaded: "2021-12-16",
    note: "Blockchain@UBC talk from Anadi’s time as a product manager at Covalent. How one unified API pulls normalized, granular data across chains — and how wallets, exchanges, and other products use it.",
  },
  {
    title: "Decentralizing Ethereum Consensus Layer",
    youtubeId: "KaWflzt4yhc",
    uploaded: "2025-07-04",
    note: "DCTRL talk on why Ethereum’s consensus layer needs more operators, not fewer, and how distributed validators push that goal. Companion to the staking and infra work on Obol.",
  },
  {
    title: "Leverage infra for real-world assets",
    youtubeId: "t2vSMW_lNLQ",
    uploaded: "2026-11-20",
    note: "DCTRL talk on the infrastructure behind real-world assets (RWA): property, bonds, and other assets represented on a blockchain, and how operators put that rail to work.",
  },
];

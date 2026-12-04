/**
 * The gap map: every lesson is a piece that fills one gap between a vibe-coded demo and a
 * production product. The home board, the Learn catalog and each lesson page read from here.
 * Every line is grounded in its lesson; keep it that way when lessons change.
 *
 * symptom: the gap in plain words (≤ 32 chars, no jargon).
 * piece:   what is engraved on the block (≤ 14 chars).
 * fix:     what the lesson gives you (≤ 90 chars, starts with a verb).
 * nudge:   the lesson's opinion in one line (≤ 70 chars).
 */
export type Gap = {
  symptom: string;
  piece: string;
  fix: string;
  nudge: string;
};

export const GAPS: Record<string, Gap> = {
  "product/how-pm-begins": {
    symptom: "Shipping fast. Toward what?",
    piece: "Scoreboard",
    fix: "Agree on one primary metric before arguing features, then judge each release by it.",
    nudge: "Shipping isn't the job. Moving the scoreboard is.",
  },
  "product/business-objective": {
    symptom: "Who is this even for?",
    piece: "Business case",
    fix: "Write a one-page case: who uses it, who pays, which niche you win first, and why now.",
    nudge: "OKRs are formatting. They won't tell you who to serve first.",
  },
  "product/product-strategy": {
    symptom: "Said yes to every request",
    piece: "Strategy",
    fix: "Choose where you play first and how you win, then write down what you'll refuse for now.",
    nudge: "Your roadmap starts behaving once you write the no list.",
  },
  "product/experiments": {
    symptom: "Built it. Nobody cared.",
    piece: "Experiments",
    fix: "Write a hypothesis with a stop rule, then run the cheapest test before you build.",
    nudge: "No stop rule? You're not ready to ask engineering for time.",
  },
  "product/mvp-weekly-scope": {
    symptom: "One more feature, then launch",
    piece: "MVP scope",
    fix: "Cut the MVP to 3-7 bullets, write a one-page spec, and plan one week the team can finish.",
    nudge: "If your MVP needs more than seven bullets, you wrote v1.",
  },
  "product/product-leadership": {
    symptom: "Every meeting reopens the plan",
    piece: "Leadership",
    fix: "Set a vision the team can repeat, give each decision one forum, and defend the roadmap.",
    nudge: "Strategy has its own room. Stop reopening it every Tuesday.",
  },
  "product/product-led-growth": {
    symptom: "Signups, then silence",
    piece: "Activation",
    fix: "Name the moment a new user first gets value, then shorten the path from signup to it.",
    nudge: "Signup is preparation, not success.",
  },
  "product/product-analytics-gtm": {
    symptom: "Counting views, learning nothing",
    piece: "Analytics",
    fix: "Measure what could kill your hypothesis, set guardrails, and write a tracking plan.",
    nudge: "When a measure becomes a target, it stops measuring.",
  },
  "product/pricing-business-case": {
    symptom: "No idea what to charge",
    piece: "Pricing",
    fix: "Price on value, test what people will pay, and count the buyers you need to break even.",
    nudge: "Buyers never see your hosting bill. Price the outcome.",
  },
  "product/product-sense-and-ai": {
    symptom: "Why this? The AI said so.",
    piece: "Product sense",
    fix: "Form a view before you prompt, let AI attack it, and validate it with real users.",
    nudge: "One user conversation beats ten elegant AI summaries.",
  },
  "product/design-vision-branding": {
    symptom: "Asked for modern. Got generic.",
    piece: "Brand system",
    fix: "Write a one-page brief with refusals, then prompt AI with your tokens, not vibes.",
    nudge: "Brand is a system of refusals. Name what you won't look like.",
  },
  "product/specimen-workbook": {
    symptom: "Never seen it done for real",
    piece: "Workbook",
    fix: "Build the same workbook for your product, modeled on this live site's real answers.",
    nudge: "A blank beats a made-up answer. It names your next lesson.",
  },
  "engineering/engineering-with-ai": {
    symptom: "AI wrote it. Nobody read it.",
    piece: "Specs & evals",
    fix: "Write the spec and checks the agent must pass, then review every change before it ships.",
    nudge: "\"Looks good\" in the chat is not an eval.",
  },
  "engineering/cs-fundamentals": {
    symptom: "Fast until the data got real",
    piece: "Algorithms",
    fix: "Spot what breaks at 10x the data, then pick the structure or index that keeps it fast.",
    nudge: "Fine at 50 items, dead at 5,000. Agents won't warn you.",
  },
  "engineering/system-design": {
    symptom: "Went viral. Went down.",
    piece: "System design",
    fix: "Size the peak with five minutes of math, and add a box only when the load forces it.",
    nudge: "Microservices for a five-person team? That's a distributed monolith.",
  },
  "engineering/why-this-stack": {
    symptom: "Picked the tech from a tweet",
    piece: "Stack choice",
    fix: "Match the stack to the job, the team, and what must be correct, not to what's trending.",
    nudge: "\"Rewrite this in Rust\"? First ask which job broke.",
  },
  "engineering/frontend": {
    symptom: "Slow and broken on phones",
    piece: "Frontend",
    fix: "Show text before scripts load, pass a one-hand phone test, and set a motion budget.",
    nudge: "\"Works on mobile\" is not a test. Name the screen width.",
  },
  "engineering/apis": {
    symptom: "Our update broke their app",
    piece: "API contracts",
    fix: "Version the contract, add fields instead of renaming, and put a date on every sunset.",
    nudge: "No sunset date? You just postponed the outage.",
  },
  "engineering/auth-identity": {
    symptom: "Anyone can read anyone's data",
    piece: "Auth",
    fix: "Prove who is calling, then check on the server what they may read, change, or delete.",
    nudge: "A hidden button is not a lock.",
  },
  "engineering/data-and-databases": {
    symptom: "Saved yesterday, gone today",
    piece: "Databases",
    fix: "Put what users must keep in a durable ledger, and treat caches as copies you can rebuild.",
    nudge: "Never keep the only copy in a cache.",
  },
  "engineering/data-orchestration-and-bi": {
    symptom: "Monday's chart shows Friday",
    piece: "Orchestration",
    fix: "Refresh charts on a schedule and define each metric once, so every dashboard agrees.",
    nudge: "Write the freshness promise first, then pick the cheapest runner.",
  },
  "engineering/docker": {
    symptom: "Works on my machine",
    piece: "Docker",
    fix: "Package the app as one image that runs the same on a laptop, CI, and the cloud.",
    nudge: "Production can't depend on what one person happened to install.",
  },
  "engineering/kubernetes-networking": {
    symptom: "Server dies, site dies",
    piece: "Kubernetes",
    fix: "Run two copies of the app. If one dies, the cluster starts another on a healthy machine.",
    nudge: "Kubernetes is wasted until one machine can't keep the site alive.",
  },
  "engineering/platform-cloud": {
    symptom: "Passwords pasted into the code",
    piece: "Secrets",
    fix: "Move passwords out of the code into Secret Manager, readable only by your app.",
    nudge: "If it's in git, every clone is a leak.",
  },
  "engineering/helm-git-cicd": {
    symptom: "Every deploy is a gamble",
    piece: "CI/CD",
    fix: "Test every change before it merges, then ship the exact build you tested to production.",
    nudge: "Merged isn't done. Done is a person checking the live URL.",
  },
  "engineering/cdn-edge": {
    symptom: "Slow for everyone far away",
    piece: "CDN & edge",
    fix: "Cache public files near every reader, behind your own domain, HTTPS, and a firewall.",
    nudge: "Cache everything, and the next reader signs in as you.",
  },
  "engineering/observability": {
    symptom: "Users tell you it's down",
    piece: "Observability",
    fix: "Get alerted before users notice, then trace any failure to its request or line of code.",
    nudge: "All-green charts can still hide a broken product.",
  },
  "engineering/move-to-vercel": {
    symptom: "Paying for idle servers",
    piece: "Hosting cost",
    fix: "Move a quiet site to a free host in steps you can undo, then shut off what still bills.",
    nudge: "Free hosting fits a quiet site. At scale, the math flips.",
  },
};

/** The twelve gaps on the home board, in the order they are filled: what to build, then how. */
export const BOARD: readonly string[] = [
  "product/business-objective",
  "product/experiments",
  "product/product-led-growth",
  "product/pricing-business-case",
  "engineering/engineering-with-ai",
  "engineering/system-design",
  "engineering/auth-identity",
  "engineering/data-and-databases",
  "engineering/docker",
  "engineering/platform-cloud",
  "engineering/helm-git-cicd",
  "engineering/observability",
];

export function gapFor(slug: string): Gap | undefined {
  return GAPS[slug];
}

/** "P03" / "E10": track letter plus two-digit lesson order. */
export function lessonCode(slug: string, order: number): string {
  return `${slug.startsWith("engineering/") ? "E" : "P"}${String(order).padStart(2, "0")}`;
}

import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { AppDb } from "@/db/types";
import * as schema from "@/db/schema";

export type { AppDb } from "@/db/types";

declare global {
  // eslint-disable-next-line no-var
  var __portfolio_db: AppDb | undefined;
  // eslint-disable-next-line no-var
  var __portfolio_db_mode: "postgres" | "pglite" | undefined;
}

function createDb(): AppDb {
  const url = process.env.DATABASE_URL?.trim();

  if (url && !url.startsWith("pglite")) {
    globalThis.__portfolio_db_mode = "postgres";
    const client = postgres(url, {
      max: 5,
      prepare: false,
      // IF NOT EXISTS notices are normal; logging them every boot floods the terminal.
      onnotice: () => {},
    });
    return drizzlePg(client, { schema });
  }

  // Optional local fallback — require keeps PGlite out of the Neon/Turbopack graph.
  globalThis.__portfolio_db_mode = "pglite";
  return loadPglite().createEmbeddedDb();
}

type PgliteApi = typeof import("@/db/pglite");

/** Turbopack/CJS interop sometimes nests named exports under `default`. */
function loadPglite(): PgliteApi {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require("@/db/pglite") as PgliteApi | { default: PgliteApi };
  const api =
    typeof (mod as PgliteApi).createEmbeddedDb === "function"
      ? (mod as PgliteApi)
      : "default" in mod &&
          typeof mod.default?.createEmbeddedDb === "function"
        ? mod.default
        : null;
  if (!api) {
    throw new Error(
      "Embedded PGlite failed to load (createEmbeddedDb missing). Set DATABASE_URL to a Postgres URL for Docker/production builds.",
    );
  }
  return api;
}

/** Sync DB handle for Auth.js adapter + route handlers. */
export function requireDb(): AppDb {
  if (!globalThis.__portfolio_db) {
    globalThis.__portfolio_db = createDb();
  }
  return globalThis.__portfolio_db;
}

export function getPglite() {
  requireDb();
  if (globalThis.__portfolio_db_mode !== "pglite") return null;
  return loadPglite().getEmbeddedClient();
}

export function usingEmbeddedDb(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return !url || url.startsWith("pglite");
}

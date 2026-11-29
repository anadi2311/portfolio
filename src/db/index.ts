import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { createEmbeddedDb, getEmbeddedClient } from "@/db/pglite";
import type { AppDb } from "@/db/types";
import * as schema from "@/db/schema";

export type { AppDb } from "@/db/types";

declare global {
  var __portfolio_db: AppDb | undefined;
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

  // Optional local/test fallback using embedded PGlite.
  globalThis.__portfolio_db_mode = "pglite";
  return createEmbeddedDb();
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
  return getEmbeddedClient();
}

export function usingEmbeddedDb(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return !url || url.startsWith("pglite");
}

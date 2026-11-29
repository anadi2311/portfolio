import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import path from "node:path";
import type { AppDb } from "@/db/types";
import * as schema from "@/db/schema";

declare global {
  var __portfolio_pglite: PGlite | undefined;
}

/**
 * Local embedded DB only. Loaded via require() so Turbopack/dev does not
 * pull PGlite into every compile when DATABASE_URL points at Postgres/Neon.
 */
export function createEmbeddedDb(): AppDb {
  if (!globalThis.__portfolio_pglite) {
    const url = process.env.DATABASE_URL?.trim();
    if (url === "pglite://memory") {
      globalThis.__portfolio_pglite = new PGlite();
    } else {
      const dataDir = path.join(process.cwd(), ".data", "pglite");
      fs.mkdirSync(dataDir, { recursive: true });
      globalThis.__portfolio_pglite = new PGlite(dataDir);
    }
  }
  return drizzlePglite(globalThis.__portfolio_pglite, { schema }) as unknown as AppDb;
}

export function getEmbeddedClient(): PGlite | null {
  return globalThis.__portfolio_pglite ?? null;
}

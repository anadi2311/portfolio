import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type * as schema from "@/db/schema";

/** Neon/Postgres shape; PGlite path is query-compatible for our calls. */
export type AppDb = PostgresJsDatabase<typeof schema>;

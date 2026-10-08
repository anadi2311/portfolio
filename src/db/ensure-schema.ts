import { sql } from "drizzle-orm";
import { getPglite, requireDb, usingEmbeddedDb } from "@/db";

declare global {
  // eslint-disable-next-line no-var
  var __portfolio_schema_version: number | undefined;
  // eslint-disable-next-line no-var
  var __portfolio_schema_migrating: Promise<void> | undefined;
}

/** Bump when DDL gains tables/columns so warm processes re-run IF NOT EXISTS. */
const SCHEMA_VERSION = 4;

const DDL = `
CREATE TABLE IF NOT EXISTS "user" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text,
  "email" text UNIQUE,
  "emailVerified" timestamp,
  "image" text,
  "passwordHash" text,
  "role" text DEFAULT 'user' NOT NULL,
  "sessionVersion" integer DEFAULT 0 NOT NULL
);

CREATE TABLE IF NOT EXISTS "account" (
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "type" text NOT NULL,
  "provider" text NOT NULL,
  "providerAccountId" text NOT NULL,
  "refresh_token" text,
  "access_token" text,
  "expires_at" integer,
  "token_type" text,
  "scope" text,
  "id_token" text,
  "session_state" text,
  PRIMARY KEY ("provider", "providerAccountId")
);

CREATE TABLE IF NOT EXISTS "session" (
  "sessionToken" text PRIMARY KEY NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "expires" timestamp NOT NULL
);

CREATE TABLE IF NOT EXISTS "verificationToken" (
  "identifier" text NOT NULL,
  "token" text NOT NULL,
  "expires" timestamp NOT NULL,
  PRIMARY KEY ("identifier", "token")
);

CREATE TABLE IF NOT EXISTS "highlight" (
  "id" text PRIMARY KEY NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "lessonSlug" text NOT NULL,
  "headingId" text,
  "quote" text NOT NULL,
  "note" text,
  "startOffset" integer,
  "endOffset" integer,
  "createdAt" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "highlight_user_idx" ON "highlight" ("userId");
CREATE INDEX IF NOT EXISTS "highlight_lesson_idx" ON "highlight" ("lessonSlug");

CREATE TABLE IF NOT EXISTS "comment" (
  "id" text PRIMARY KEY NOT NULL,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "lessonSlug" text NOT NULL,
  "body" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  "updatedAt" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "comment_lesson_idx" ON "comment" ("lessonSlug");
CREATE INDEX IF NOT EXISTS "comment_user_idx" ON "comment" ("userId");

CREATE TABLE IF NOT EXISTS "lesson_reaction" (
  "lessonSlug" text NOT NULL,
  "visitorId" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  PRIMARY KEY ("lessonSlug", "visitorId")
);

CREATE INDEX IF NOT EXISTS "lesson_reaction_slug_idx" ON "lesson_reaction" ("lessonSlug");

CREATE TABLE IF NOT EXISTS "lesson_visit" (
  "lessonSlug" text NOT NULL,
  "visitorId" text NOT NULL,
  "day" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  PRIMARY KEY ("lessonSlug", "visitorId", "day")
);

CREATE INDEX IF NOT EXISTS "lesson_visit_slug_idx" ON "lesson_visit" ("lessonSlug");

CREATE TABLE IF NOT EXISTS "lesson_start" (
  "lessonSlug" text NOT NULL,
  "visitorId" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  PRIMARY KEY ("lessonSlug", "visitorId")
);

CREATE INDEX IF NOT EXISTS "lesson_start_slug_idx" ON "lesson_start" ("lessonSlug");

CREATE TABLE IF NOT EXISTS "lesson_finish" (
  "lessonSlug" text NOT NULL,
  "visitorId" text NOT NULL,
  "createdAt" timestamp DEFAULT now() NOT NULL,
  PRIMARY KEY ("lessonSlug", "visitorId")
);

CREATE INDEX IF NOT EXISTS "lesson_finish_slug_idx" ON "lesson_finish" ("lessonSlug");
`;

/** Idempotent schema bootstrap (PGlite local or first Postgres deploy). */
export async function ensureSchema(): Promise<void> {
  // globalThis survives Turbopack HMR module re-evals (module-local lets do not).
  if (globalThis.__portfolio_schema_version === SCHEMA_VERSION) return;
  if (globalThis.__portfolio_schema_migrating) {
    return globalThis.__portfolio_schema_migrating;
  }

  globalThis.__portfolio_schema_migrating = (async () => {
    const pglite = getPglite();
    if (pglite) {
      await pglite.waitReady;
      await pglite.exec(DDL);
      globalThis.__portfolio_schema_version = SCHEMA_VERSION;
      if (process.env.NODE_ENV !== "production") {
        console.info("[db] Embedded PGlite schema ready");
      }
      return;
    }

    const db = requireDb();
    for (const statement of DDL.split(";")
      .map((s) => s.trim())
      .filter(Boolean)) {
      await db.execute(sql.raw(statement));
    }

    globalThis.__portfolio_schema_version = SCHEMA_VERSION;
    if (!usingEmbeddedDb() && process.env.NODE_ENV !== "production") {
      console.info("[db] Postgres schema ensured");
    }
  })();

  try {
    await globalThis.__portfolio_schema_migrating;
  } finally {
    globalThis.__portfolio_schema_migrating = undefined;
  }
}

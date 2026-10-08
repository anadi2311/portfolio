import {
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "@auth/core/adapters";

/** Auth.js user + app fields (role, password hash, session revoke). */
export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  /** bcrypt hash; null when the user only uses OAuth / magic link */
  passwordHash: text("passwordHash"),
  role: text("role").$type<"user" | "admin">().notNull().default("user"),
  /** Bump to invalidate all JWTs for this user (sign out everywhere). */
  sessionVersion: integer("sessionVersion").notNull().default(0),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ],
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

/** Saved lesson passages (login required to persist). */
export const highlights = pgTable(
  "highlight",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonSlug: text("lessonSlug").notNull(),
    headingId: text("headingId"),
    quote: text("quote").notNull(),
    note: text("note"),
    /** Start offset in lesson body text for stable-ish jump (best-effort). */
    startOffset: integer("startOffset"),
    endOffset: integer("endOffset"),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    index("highlight_user_idx").on(t.userId),
    index("highlight_lesson_idx").on(t.lessonSlug),
  ],
);

/** Lesson comments (phase 2). */
export const comments = pgTable(
  "comment",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonSlug: text("lessonSlug").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    index("comment_lesson_idx").on(t.lessonSlug),
    index("comment_user_idx").on(t.userId),
  ],
);

/**
 * One anonymous clap per visitor per lesson (ledger).
 * Redis may cache the count; this table is the source of truth.
 */
export const lessonReactions = pgTable(
  "lesson_reaction",
  {
    lessonSlug: text("lessonSlug").notNull(),
    visitorId: text("visitorId").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.lessonSlug, t.visitorId] }),
    index("lesson_reaction_slug_idx").on(t.lessonSlug),
  ],
);

/**
 * One counted view per visitor per lesson per UTC day (ledger).
 * Redis may cache the total; this table is the source of truth.
 */
export const lessonVisits = pgTable(
  "lesson_visit",
  {
    lessonSlug: text("lessonSlug").notNull(),
    visitorId: text("visitorId").notNull(),
    /** UTC calendar day `YYYY-MM-DD`. */
    day: text("day").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.lessonSlug, t.visitorId, t.day] }),
    index("lesson_visit_slug_idx").on(t.lessonSlug),
  ],
);

/**
 * First time a visitor opens a lesson (activation input).
 * Distinct from daily views (`lesson_visit`).
 */
export const lessonStarts = pgTable(
  "lesson_start",
  {
    lessonSlug: text("lessonSlug").notNull(),
    visitorId: text("visitorId").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.lessonSlug, t.visitorId] }),
    index("lesson_start_slug_idx").on(t.lessonSlug),
  ],
);

/**
 * First correct Check / quiz for a visitor on a lesson (finish / activation).
 */
export const lessonFinishes = pgTable(
  "lesson_finish",
  {
    lessonSlug: text("lessonSlug").notNull(),
    visitorId: text("visitorId").notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.lessonSlug, t.visitorId] }),
    index("lesson_finish_slug_idx").on(t.lessonSlug),
  ],
);

export type User = typeof users.$inferSelect;
export type Highlight = typeof highlights.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type LessonReaction = typeof lessonReactions.$inferSelect;
export type LessonVisit = typeof lessonVisits.$inferSelect;
export type LessonStart = typeof lessonStarts.$inferSelect;
export type LessonFinish = typeof lessonFinishes.$inferSelect;

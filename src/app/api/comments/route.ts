import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { comments, users } from "@/db/schema";
import { withApiRequestLog } from "@/lib/api/request-log";
import { newRequestId } from "@/lib/api/request-id";
import { allowAll, clientIpFromRequest } from "@/lib/api/rate-limit";
import { LIMITS } from "@/lib/api/abuse-limits";

const postSchema = z.object({
  lessonSlug: z.string().min(3).max(200),
  body: z.string().min(1).max(4000),
});

export async function GET(req: Request) {
  const requestId = newRequestId();
  const lessonSlug = new URL(req.url).searchParams.get("lesson");

  return withApiRequestLog(
    {
      requestId,
      route: "GET /api/comments",
      method: "GET",
      lessonSlug: lessonSlug ?? undefined,
    },
    async () => {
      await ensureSchema();
      if (!lessonSlug) {
        return NextResponse.json(
          {
            error: {
              code: "missing_lesson",
              message: "Pass ?lesson=track/slug",
            },
            request_id: requestId,
          },
          { status: 400, headers: { "X-Request-Id": requestId } },
        );
      }

      const db = requireDb();
      const rows = await db
        .select({
          id: comments.id,
          body: comments.body,
          createdAt: comments.createdAt,
          userId: comments.userId,
          authorName: users.name,
          authorEmail: users.email,
        })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.id))
        .where(eq(comments.lessonSlug, lessonSlug))
        .orderBy(asc(comments.createdAt));

      return NextResponse.json(
        {
          comments: rows.map((r) => ({
            id: r.id,
            body: r.body,
            createdAt: r.createdAt,
            authorLabel:
              r.authorName || r.authorEmail?.split("@")[0] || "Reader",
            userId: r.userId,
          })),
          request_id: requestId,
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "private, max-age=10",
            "X-Request-Id": requestId,
          },
        },
      );
    },
  );
}

export async function POST(req: Request) {
  const requestId = newRequestId();
  let lessonSlug: string | undefined;

  return withApiRequestLog(
    {
      requestId,
      route: "POST /api/comments",
      method: "POST",
      resolveLessonSlug: () => lessonSlug,
    },
    async () => {
      await ensureSchema();
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json(
          {
            error: {
              code: "unauthenticated",
              message: "Sign in to comment.",
            },
            request_id: requestId,
          },
          { status: 401, headers: { "X-Request-Id": requestId } },
        );
      }

      const limit = await allowAll([
        { key: `comment:user:${session.user.id}`, ...LIMITS.commentUser },
        { key: `comment:ip:${clientIpFromRequest(req)}`, ...LIMITS.commentIp },
      ]);
      if (!limit.ok) {
        return NextResponse.json(
          {
            error: { code: "rate_limited", message: "Too many comments in a short time. Wait a few minutes and try again." },
            request_id: requestId,
          },
          {
            status: 429,
            headers: { "Retry-After": String(limit.retryAfterSec), "X-Request-Id": requestId },
          },
        );
      }

      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return NextResponse.json(
          {
            error: { code: "invalid_json", message: "Body must be JSON." },
            request_id: requestId,
          },
          { status: 400, headers: { "X-Request-Id": requestId } },
        );
      }

      const parsed = postSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: {
              code: "invalid_body",
              message: "Need lessonSlug and body.",
            },
            request_id: requestId,
          },
          { status: 400, headers: { "X-Request-Id": requestId } },
        );
      }

      lessonSlug = parsed.data.lessonSlug;
      const db = requireDb();
      const id = crypto.randomUUID();
      const now = new Date();
      const [row] = await db
        .insert(comments)
        .values({
          id,
          userId: session.user.id,
          lessonSlug: parsed.data.lessonSlug,
          body: parsed.data.body.trim(),
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      return NextResponse.json(
        { comment: row, request_id: requestId },
        {
          status: 201,
          headers: {
            "Cache-Control": "no-store",
            "X-Request-Id": requestId,
          },
        },
      );
    },
  );
}

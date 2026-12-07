import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { highlights } from "@/db/schema";
import { withApiRequestLog } from "@/lib/api/request-log";
import { newRequestId } from "@/lib/api/request-id";
import { allowAll } from "@/lib/api/rate-limit";
import { LIMITS } from "@/lib/api/abuse-limits";

const createSchema = z.object({
  lessonSlug: z.string().min(3).max(200),
  quote: z.string().min(1).max(4000),
  note: z.string().max(2000).optional().nullable(),
  headingId: z.string().max(200).optional().nullable(),
  startOffset: z.number().int().nonnegative().optional().nullable(),
  endOffset: z.number().int().nonnegative().optional().nullable(),
});

export async function GET(req: Request) {
  const requestId = newRequestId();
  const lessonSlug = new URL(req.url).searchParams.get("lesson") ?? undefined;

  return withApiRequestLog(
    {
      requestId,
      route: "GET /api/highlights",
      method: "GET",
      lessonSlug,
    },
    async () => {
      await ensureSchema();
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json(
          {
            error: {
              code: "unauthenticated",
              message: "Sign in to list highlights.",
            },
            request_id: requestId,
          },
          {
            status: 401,
            headers: {
              "Cache-Control": "no-store",
              "X-Request-Id": requestId,
            },
          },
        );
      }

      const db = requireDb();
      const rows = lessonSlug
        ? await db
            .select()
            .from(highlights)
            .where(
              and(
                eq(highlights.userId, session.user.id),
                eq(highlights.lessonSlug, lessonSlug),
              ),
            )
            .orderBy(asc(highlights.createdAt))
        : await db
            .select()
            .from(highlights)
            .where(eq(highlights.userId, session.user.id))
            .orderBy(asc(highlights.lessonSlug), asc(highlights.createdAt));

      return NextResponse.json(
        { highlights: rows, request_id: requestId },
        {
          status: 200,
          headers: {
            "Cache-Control": "private, no-store",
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
      route: "POST /api/highlights",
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
              message: "Sign in to save a highlight.",
            },
            request_id: requestId,
          },
          {
            status: 401,
            headers: {
              "Cache-Control": "no-store",
              "X-Request-Id": requestId,
            },
          },
        );
      }

      const limit = await allowAll([{ key: `highlight:user:${session.user.id}`, ...LIMITS.highlightUser }]);
      if (!limit.ok) {
        return NextResponse.json(
          {
            error: { code: "rate_limited", message: "Too many highlights in a short time. Wait a few minutes and try again." },
            request_id: requestId,
          },
          {
            status: 429,
            headers: { "Cache-Control": "no-store", "Retry-After": String(limit.retryAfterSec), "X-Request-Id": requestId },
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

      const parsed = createSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: {
              code: "invalid_body",
              message: "Check lessonSlug and quote.",
            },
            request_id: requestId,
          },
          { status: 400, headers: { "X-Request-Id": requestId } },
        );
      }

      lessonSlug = parsed.data.lessonSlug;
      const db = requireDb();
      const id = crypto.randomUUID();
      const [row] = await db
        .insert(highlights)
        .values({
          id,
          userId: session.user.id,
          lessonSlug: parsed.data.lessonSlug,
          quote: parsed.data.quote,
          note: parsed.data.note ?? null,
          headingId: parsed.data.headingId ?? null,
          startOffset: parsed.data.startOffset ?? null,
          endOffset: parsed.data.endOffset ?? null,
        })
        .returning();

      return NextResponse.json(
        { highlight: row, request_id: requestId },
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

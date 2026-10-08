import { NextResponse } from "next/server";
import {
  allowFixedWindow,
  clientIpFromRequest,
} from "@/lib/api/rate-limit";
import { logApiRequest } from "@/lib/api/request-log";
import { getOrCreateVisitorId } from "@/lib/api/visitor";
import {
  jsonError,
  newRequestId,
  resolvePublishedSlug,
} from "@/lib/reactions/http";
import { getVisitCount, recordVisitOncePerDay } from "@/lib/views/store";

const VIEW_LIMIT = 60;
const VIEW_WINDOW_SEC = 60;

type RouteContext = {
  params: Promise<{ track: string; lesson: string }>;
};

export async function GET(req: Request, context: RouteContext) {
  const requestId = newRequestId();
  const started = Date.now();
  const { track, lesson } = await context.params;
  const resolved = resolvePublishedSlug(track, lesson, requestId);
  if ("error" in resolved) {
    await logApiRequest({
      requestId,
      route: `GET /api/lessons/${track}/${lesson}/views`,
      method: "GET",
      status: 400,
      latencyMs: Date.now() - started,
    });
    return resolved.error;
  }

  try {
    const count = await getVisitCount(resolved.slug);
    const etag = `"v${count}"`;
    const inm = req.headers.get("if-none-match");
    if (inm === etag) {
      await logApiRequest({
        requestId,
        route: `GET /api/lessons/${resolved.slug}/views`,
        method: "GET",
        status: 304,
        latencyMs: Date.now() - started,
        lessonSlug: resolved.slug,
      });
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
          "X-Request-Id": requestId,
        },
      });
    }

    await logApiRequest({
      requestId,
      route: `GET /api/lessons/${resolved.slug}/views`,
      method: "GET",
      status: 200,
      latencyMs: Date.now() - started,
      lessonSlug: resolved.slug,
    });
    return NextResponse.json(
      { slug: resolved.slug, count, request_id: requestId },
      {
        status: 200,
        headers: {
          ETag: etag,
          "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
          "X-Request-Id": requestId,
        },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Visit store unavailable.";
    await logApiRequest({
      requestId,
      route: `GET /api/lessons/${resolved.slug}/views`,
      method: "GET",
      status: 500,
      latencyMs: Date.now() - started,
      lessonSlug: resolved.slug,
    });
    return jsonError(500, "store_unavailable", message, requestId);
  }
}

export async function POST(req: Request, context: RouteContext) {
  const requestId = newRequestId();
  const started = Date.now();
  const { track, lesson } = await context.params;
  const resolved = resolvePublishedSlug(track, lesson, requestId);
  if ("error" in resolved) {
    await logApiRequest({
      requestId,
      route: `POST /api/lessons/${track}/${lesson}/views`,
      method: "POST",
      status: 400,
      latencyMs: Date.now() - started,
    });
    return resolved.error;
  }
  const slug = resolved.slug;

  try {
    const ip = clientIpFromRequest(req);
    const limit = await allowFixedWindow(
      `views:${ip}`,
      VIEW_LIMIT,
      VIEW_WINDOW_SEC,
    );
    if (!limit.ok) {
      await logApiRequest({
        requestId,
        route: `POST /api/lessons/${slug}/views`,
        method: "POST",
        status: 429,
        latencyMs: Date.now() - started,
        lessonSlug: slug,
      });
      return jsonError(
        429,
        "rate_limited",
        "Too many view pings from this network. Wait and try again.",
        requestId,
        {
          "Retry-After": String(limit.retryAfterSec),
          "X-RateLimit-Limit": String(limit.limit),
          "X-RateLimit-Remaining": "0",
        },
      );
    }

    const visitorId = await getOrCreateVisitorId();
    const { counted, count } = await recordVisitOncePerDay(slug, visitorId);
    const status = counted ? 201 : 200;
    await logApiRequest({
      requestId,
      route: `POST /api/lessons/${slug}/views`,
      method: "POST",
      status,
      latencyMs: Date.now() - started,
      lessonSlug: slug,
    });

    return NextResponse.json(
      { slug, count, counted, request_id: requestId },
      {
        status,
        headers: {
          "X-Request-Id": requestId,
          "Cache-Control": "no-store",
          "X-RateLimit-Limit": String(limit.limit),
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Visit store unavailable.";
    await logApiRequest({
      requestId,
      route: `POST /api/lessons/${slug}/views`,
      method: "POST",
      status: 500,
      latencyMs: Date.now() - started,
      lessonSlug: slug,
    });
    return jsonError(500, "store_unavailable", message, requestId);
  }
}

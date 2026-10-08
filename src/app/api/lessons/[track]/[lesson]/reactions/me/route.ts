import { NextResponse } from "next/server";
import { logApiRequest } from "@/lib/api/request-log";
import { getOrCreateVisitorId } from "@/lib/api/visitor";
import {
  jsonError,
  newRequestId,
  resolvePublishedSlug,
} from "@/lib/reactions/http";
import { hasReacted } from "@/lib/reactions/store";

type RouteContext = {
  params: Promise<{ track: string; lesson: string }>;
};

/**
 * GET whether this browser already clapped for the lesson.
 * Private: depends on ap_vid cookie — never put on a shared CDN cache.
 */
export async function GET(_req: Request, context: RouteContext) {
  const requestId = newRequestId();
  const started = Date.now();
  const { track, lesson } = await context.params;
  const resolved = resolvePublishedSlug(track, lesson, requestId);
  if ("error" in resolved) {
    await logApiRequest({
      requestId,
      route: `GET /api/lessons/${track}/${lesson}/reactions/me`,
      method: "GET",
      status: 400,
      latencyMs: Date.now() - started,
    });
    return resolved.error;
  }

  try {
    const visitorId = await getOrCreateVisitorId();
    const reacted = await hasReacted(resolved.slug, visitorId);

    await logApiRequest({
      requestId,
      route: `GET /api/lessons/${resolved.slug}/reactions/me`,
      method: "GET",
      status: 200,
      latencyMs: Date.now() - started,
      lessonSlug: resolved.slug,
    });
    return NextResponse.json(
      {
        slug: resolved.slug,
        reacted,
        request_id: requestId,
      },
      {
        status: 200,
        headers: {
          "X-Request-Id": requestId,
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Reaction store unavailable.";
    await logApiRequest({
      requestId,
      route: `GET /api/lessons/${resolved.slug}/reactions/me`,
      method: "GET",
      status: 500,
      latencyMs: Date.now() - started,
      lessonSlug: resolved.slug,
    });
    return jsonError(500, "store_unavailable", message, requestId);
  }
}

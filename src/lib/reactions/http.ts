import { NextResponse } from "next/server";
import { newRequestId } from "@/lib/api/request-id";
import { source } from "@/lib/source";

export type LessonParams = { track: string; lesson: string };

export function jsonError(
  status: number,
  code: string,
  message: string,
  requestId: string,
  extraHeaders?: Record<string, string>,
) {
  return NextResponse.json(
    { error: { code, message }, request_id: requestId },
    {
      status,
      headers: {
        "X-Request-Id": requestId,
        "Cache-Control": "no-store",
        ...extraHeaders,
      },
    },
  );
}

/** Resolve published lesson slug or return a 400 response. */
export function resolvePublishedSlug(
  track: string,
  lesson: string,
  requestId: string,
): { slug: string } | { error: NextResponse } {
  const page = source.getPage([track, lesson]);
  if (!page || page.data.status !== "published") {
    return {
      error: jsonError(
        400,
        "unknown_lesson",
        "That lesson slug is not a published lesson on this site.",
        requestId,
      ),
    };
  }
  return { slug: `${track}/${lesson}` };
}

export { newRequestId };

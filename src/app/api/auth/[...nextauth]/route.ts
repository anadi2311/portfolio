import { handlers } from "@/auth";
import { ensureSchema } from "@/db/ensure-schema";
import type { NextRequest } from "next/server";

/**
 * Session/csrf GETs must return JSON even if DB bootstrap is slow.
 * Schema is ensured on mutating auth (POST) and app writes.
 */
export async function GET(req: NextRequest) {
  try {
    return await handlers.GET(req);
  } catch (err) {
    console.error("[auth GET]", err);
    const url = new URL(req.url);
    if (url.pathname.endsWith("/session")) {
      return Response.json(null);
    }
    return Response.json(
      { error: "Auth temporarily unavailable" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSchema();
  } catch (err) {
    console.error("[auth ensureSchema]", err);
  }
  return handlers.POST(req);
}

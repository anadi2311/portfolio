import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { highlights } from "@/db/schema";
import { withApiRequestLog } from "@/lib/api/request-log";
import { newRequestId } from "@/lib/api/request-id";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Params) {
  const requestId = newRequestId();
  const { id } = await params;

  return withApiRequestLog(
    {
      requestId,
      route: `DELETE /api/highlights/${id}`,
      method: "DELETE",
    },
    async () => {
      await ensureSchema();
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json(
          {
            error: { code: "unauthenticated", message: "Sign in required." },
            request_id: requestId,
          },
          { status: 401, headers: { "X-Request-Id": requestId } },
        );
      }

      const db = requireDb();
      const deleted = await db
        .delete(highlights)
        .where(
          and(eq(highlights.id, id), eq(highlights.userId, session.user.id)),
        )
        .returning({ id: highlights.id });

      if (!deleted[0]) {
        return NextResponse.json(
          {
            error: { code: "not_found", message: "Highlight not found." },
            request_id: requestId,
          },
          { status: 404, headers: { "X-Request-Id": requestId } },
        );
      }

      return NextResponse.json(
        { deleted: true, request_id: requestId },
        {
          status: 200,
          headers: { "Cache-Control": "no-store", "X-Request-Id": requestId },
        },
      );
    },
  );
}

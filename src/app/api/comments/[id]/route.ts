import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { comments } from "@/db/schema";
import { withApiRequestLog } from "@/lib/api/request-log";
import { newRequestId } from "@/lib/api/request-id";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Params) {
  const requestId = newRequestId();
  const { id } = await params;

  return withApiRequestLog(
    {
      requestId,
      route: `DELETE /api/comments/${id}`,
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
      const rows = await db
        .select()
        .from(comments)
        .where(eq(comments.id, id))
        .limit(1);
      const row = rows[0];
      if (!row) {
        return NextResponse.json(
          {
            error: { code: "not_found", message: "Comment not found." },
            request_id: requestId,
          },
          { status: 404, headers: { "X-Request-Id": requestId } },
        );
      }

      const isOwner = row.userId === session.user.id;
      const isAdmin = session.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return NextResponse.json(
          {
            error: {
              code: "forbidden",
              message: "Only the author or an admin can delete this comment.",
            },
            request_id: requestId,
          },
          { status: 403, headers: { "X-Request-Id": requestId } },
        );
      }

      await db.delete(comments).where(and(eq(comments.id, id)));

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

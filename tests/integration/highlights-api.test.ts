import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";

// Force an isolated in-memory Postgres (PGlite) database before importing DB modules.
process.env.DATABASE_URL = "pglite://memory";

const mockAuth = vi.fn();
vi.mock("@/auth", () => ({
  auth: () => mockAuth(),
}));

import { GET, POST } from "@/app/api/highlights/route";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { highlights, users } from "@/db/schema";

const TEST_USER_ID = "user-jordan-test";

describe("POST & GET /api/highlights (Integration Test 2)", () => {
  beforeAll(async () => {
    await ensureSchema();
    const db = requireDb();
    await db
      .insert(users)
      .values({
        id: TEST_USER_ID,
        email: "jordan.test@example.com",
        name: "Jordan",
        role: "user",
      })
      .onConflictDoNothing();
  });

  beforeEach(async () => {
    mockAuth.mockReset();
    const db = requireDb();
    await db.delete(highlights).where(eq(highlights.userId, TEST_USER_ID));
  });

  it("returns 401 and writes no row when Jordan is signed out", async () => {
    // Arrange: no active session
    mockAuth.mockResolvedValue(null);
    const req = new Request("http://localhost/api/highlights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonSlug: "engineering/helm-git-cicd",
        quote: "Continuous integration checks a pull request before merge.",
      }),
    });

    // Act
    const res = await POST(req);
    const body = (await res.json()) as { error?: { code?: string } };

    // Assert: rejected with 401 and database remains untouched
    expect(res.status).toBe(401);
    expect(body.error?.code).toBe("unauthenticated");

    const rows = await requireDb()
      .select()
      .from(highlights)
      .where(eq(highlights.userId, TEST_USER_ID));
    expect(rows).toHaveLength(0);
  });

  it("returns 400 when a signed-in user sends an empty quote", async () => {
    // Arrange: signed-in session, invalid payload
    mockAuth.mockResolvedValue({ user: { id: TEST_USER_ID, role: "user" } });
    const req = new Request("http://localhost/api/highlights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonSlug: "engineering/helm-git-cicd",
        quote: "",
      }),
    });

    // Act
    const res = await POST(req);
    const body = (await res.json()) as { error?: { code?: string } };

    // Assert
    expect(res.status).toBe(400);
    expect(body.error?.code).toBe("invalid_body");
  });

  it("returns 201 and persists the highlight when Jordan is signed in", async () => {
    // Arrange: signed-in session and valid highlight
    mockAuth.mockResolvedValue({ user: { id: TEST_USER_ID, role: "user" } });
    const quote = "Promotion deploys one tested image tag to practice first.";
    const postReq = new Request("http://localhost/api/highlights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonSlug: "engineering/helm-git-cicd",
        quote,
      }),
    });

    // Act: save the highlight, then read it back via GET
    const postRes = await POST(postReq);
    const postBody = (await postRes.json()) as {
      highlight?: { id: string; quote: string };
    };

    const getRes = await GET(
      new Request(
        "http://localhost/api/highlights?lesson=engineering/helm-git-cicd",
      ),
    );
    const getBody = (await getRes.json()) as {
      highlights?: Array<{ quote: string }>;
    };

    // Assert: saved in Postgres/PGlite and returned by GET
    expect(postRes.status).toBe(201);
    expect(postBody.highlight?.quote).toBe(quote);
    expect(getRes.status).toBe(200);
    expect(getBody.highlights).toHaveLength(1);
    expect(getBody.highlights?.[0]?.quote).toBe(quote);
  });
});

import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";

// Force isolated in-memory Postgres (PGlite) and in-memory rate limits.
process.env.DATABASE_URL = "pglite://memory";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

const mockVisitorId = vi.fn<() => Promise<string>>();

vi.mock("@/lib/api/visitor", () => ({
  getOrCreateVisitorId: () => mockVisitorId(),
}));

vi.mock("@/lib/source", () => ({
  source: {
    getPage: (slugs: string[]) => {
      const joined = slugs.join("/");
      if (joined === "product/how-pm-begins") {
        return { data: { status: "published" } };
      }
      if (joined === "engineering/cdn-edge") {
        return { data: { status: "coming" } };
      }
      return undefined;
    },
  },
}));

import { GET, POST } from "@/app/api/lessons/[track]/[lesson]/reactions/route";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { lessonReactions } from "@/db/schema";

const SLUG = "product/how-pm-begins";

describe("POST & GET /api/lessons/[track]/[lesson]/reactions (Integration Test 3)", () => {
  beforeAll(async () => {
    await ensureSchema();
  });

  beforeEach(async () => {
    mockVisitorId.mockReset();
    const db = requireDb();
    await db
      .delete(lessonReactions)
      .where(eq(lessonReactions.lessonSlug, SLUG));
  });

  it("increments once on first clap (201) and stays idempotent on repeat clap (200)", async () => {
    // Arrange: same browser visitor clicking Clap twice
    mockVisitorId.mockResolvedValue("visitor-jordan-browser-1");
    const params = Promise.resolve({
      track: "product",
      lesson: "how-pm-begins",
    });

    // Act 1: first clap
    const firstRes = await POST(
      new Request("http://localhost/api/lessons/product/how-pm-begins/reactions", {
        method: "POST",
      }),
      { params },
    );
    const firstBody = (await firstRes.json()) as {
      count: number;
      created: boolean;
    };

    // Act 2: repeat clap from the same visitor
    const secondRes = await POST(
      new Request("http://localhost/api/lessons/product/how-pm-begins/reactions", {
        method: "POST",
      }),
      { params },
    );
    const secondBody = (await secondRes.json()) as {
      count: number;
      created: boolean;
    };

    // Assert: first creates (201), second is idempotent (200) with no double count
    expect(firstRes.status).toBe(201);
    expect(firstBody.created).toBe(true);
    expect(firstBody.count).toBe(1);

    expect(secondRes.status).toBe(200);
    expect(secondBody.created).toBe(false);
    expect(secondBody.count).toBe(1);

    // GET agrees with the stored ledger count
    const getRes = await GET(
      new Request("http://localhost/api/lessons/product/how-pm-begins/reactions"),
      { params },
    );
    const getBody = (await getRes.json()) as { count: number };
    expect(getRes.status).toBe(200);
    expect(getBody.count).toBe(1);
  });

  it("rejects unpublished or unknown lesson slugs with 400", async () => {
    // Arrange: slug for an unpublished/non-existent lesson
    const params = Promise.resolve({
      track: "engineering",
      lesson: "does-not-exist",
    });

    // Act
    const res = await POST(
      new Request(
        "http://localhost/api/lessons/engineering/does-not-exist/reactions",
        { method: "POST" },
      ),
      { params },
    );
    const body = (await res.json()) as { error?: { code?: string } };

    // Assert
    expect(res.status).toBe(400);
    expect(body.error?.code).toBe("unknown_lesson");
  });
});

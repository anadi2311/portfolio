import { beforeAll, describe, expect, it, vi } from "vitest";

// Isolated in-memory Postgres and no Redis: limits use the in-memory window.
process.env.DATABASE_URL = "pglite://memory";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

const mockAuth = vi.fn();
vi.mock("@/auth", () => ({
  auth: () => mockAuth(),
}));

import { POST as postComment } from "@/app/api/comments/route";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { users } from "@/db/schema";
import { LIMITS } from "@/lib/api/abuse-limits";
import { allowAll } from "@/lib/api/rate-limit";

const USER_ID = "user-maya-spam-test";

function commentRequest(i: number) {
  return new Request("http://localhost/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.7" },
    body: JSON.stringify({ lessonSlug: "engineering/apis", body: `Comment ${i}` }),
  });
}

describe("Abuse limits (Integration Test 3)", () => {
  beforeAll(async () => {
    await ensureSchema();
    await requireDb()
      .insert(users)
      .values({ id: USER_ID, email: "maya.spam@example.com", name: "Maya", role: "user" })
      .onConflictDoNothing();
  });

  it("blocks a signed-in user after the comment limit with 429 and Retry-After", async () => {
    // Arrange: one signed-in user posting as fast as possible
    mockAuth.mockResolvedValue({ user: { id: USER_ID, role: "user" } });

    // Act: post exactly the limit, then one more
    for (let i = 0; i < LIMITS.commentUser.limit; i++) {
      const ok = await postComment(commentRequest(i));
      expect(ok.status).toBe(201);
    }
    const blocked = await postComment(commentRequest(999));

    // Assert: the extra comment is refused and says when to retry
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    const json = (await blocked.json()) as { error: { code: string } };
    expect(json.error.code).toBe("rate_limited");
  });

  it("counts every bucket and blocks on the first one that is full", async () => {
    // Arrange: a tight per-email bucket behind a roomy per-IP bucket
    const buckets = [
      { key: "test:ip:203.0.113.9", limit: 100, windowSec: 60 },
      { key: "test:email:jordan@example.com", limit: 2, windowSec: 60 },
    ];

    // Act + Assert: two pass, the third trips the email bucket
    expect((await allowAll(buckets)).ok).toBe(true);
    expect((await allowAll(buckets)).ok).toBe(true);
    const third = await allowAll(buckets);
    expect(third.ok).toBe(false);
  });
});

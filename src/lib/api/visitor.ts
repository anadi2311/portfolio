import { randomUUID } from "crypto";
import { cookies } from "next/headers";

export const VISITOR_COOKIE = "ap_vid";

const ONE_YEAR_SEC = 60 * 60 * 24 * 365;

/**
 * Stable anonymous id for this browser. Not login — just "same browser, same clap."
 * Creates the cookie on first API call if missing.
 */
export async function getOrCreateVisitorId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(VISITOR_COOKIE)?.value;
  if (existing && existing.length >= 8) return existing;

  const id = randomUUID();
  jar.set(VISITOR_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_SEC,
  });
  return id;
}

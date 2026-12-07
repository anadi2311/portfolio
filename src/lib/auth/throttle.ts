import { headers } from "next/headers";
import { CredentialsSignin } from "next-auth";
import { allowAll, clientIpFromHeaders, type RateLimitResult } from "@/lib/api/rate-limit";
import { LIMITS } from "@/lib/api/abuse-limits";

export { LIMITS };

/** Thrown from authorize() so the sign-in form can say "slow down" instead of "wrong password". */
export class RateLimitedSignin extends CredentialsSignin {
  code = "rate_limited";
}

export async function requestIp(): Promise<string> {
  return clientIpFromHeaders(new Headers(await headers()));
}

export function tooManyMessage(r: RateLimitResult): string {
  const mins = r.ok ? 1 : Math.max(1, Math.ceil(r.retryAfterSec / 60));
  return `Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.`;
}

/** Login attempts, checked inside the Credentials provider so every path to it is covered. */
export function throttleLogin(ip: string, email: string) {
  return allowAll([
    { key: `login:ip:${ip}`, ...LIMITS.loginIp },
    { key: `login:email:${email}`, ...LIMITS.loginEmail },
  ]);
}

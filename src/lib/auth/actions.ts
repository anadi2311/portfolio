"use server";

import { hash, compare } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError, CredentialsSignin } from "next-auth";
import { auth, signIn, signOut } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { users } from "@/db/schema";
import { adminEmailsFromEnv } from "@/lib/auth/roles";
import { validatePassword } from "@/lib/auth/password";
import { allowAll } from "@/lib/api/rate-limit";
import { LIMITS, requestIp, tooManyMessage } from "@/lib/auth/throttle";

const RATE_LIMITED = "Too many sign-in attempts. Wait a few minutes and try again.";

function isRateLimited(err: unknown): boolean {
  return err instanceof CredentialsSignin && err.code === "rate_limited";
}

export type AuthActionResult =
  | { ok: true; redirectTo?: string }
  | { ok: false; error: string };

function safeCallback(raw: string): string {
  return raw.startsWith("/") ? raw : "/account";
}

export async function registerWithPassword(formData: FormData): Promise<AuthActionResult> {
  await ensureSchema();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim() || null;

  if (!email || !email.includes("@")) {
    return { ok: false, error: "Enter a valid email." };
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return { ok: false, error: passwordError };
  }

  const limit = await allowAll([{ key: `register:ip:${await requestIp()}`, ...LIMITS.registerIp }]);
  if (!limit.ok) return { ok: false, error: tooManyMessage(limit) };

  const db = requireDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing[0]) {
    return { ok: false, error: "An account with that email already exists. Sign in instead." };
  }

  const passwordHash = await hash(password, 12);
  const role = adminEmailsFromEnv().has(email) ? "admin" : "user";
  const id = crypto.randomUUID();

  await db.insert(users).values({
    id,
    email,
    name,
    passwordHash,
    role,
    emailVerified: new Date(),
  });

  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      return {
        ok: false,
        error: "Account created but sign-in failed. Try signing in.",
      };
    }
  } catch (err) {
    if (err instanceof AuthError) {
      return { ok: false, error: "Account created but sign-in failed. Try signing in." };
    }
    throw err;
  }

  // Client hard-navigates so SessionProvider remounts with the new cookie.
  return { ok: true, redirectTo: "/account/welcome" };
}

export async function signInWithPassword(formData: FormData): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = safeCallback(String(formData.get("callbackUrl") ?? "/account"));

  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      return { ok: false, error: "Wrong email or password." };
    }
  } catch (err) {
    if (isRateLimited(err)) return { ok: false, error: RATE_LIMITED };
    if (err instanceof AuthError) {
      return { ok: false, error: "Wrong email or password." };
    }
    throw err;
  }

  return { ok: true, redirectTo: callbackUrl };
}

export async function signInWithMagicLink(formData: FormData): Promise<AuthActionResult> {
  await ensureSchema();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const callbackUrl = safeCallback(String(formData.get("callbackUrl") ?? "/account"));
  if (!email.includes("@")) {
    return { ok: false, error: "Enter a valid email." };
  }
  // Each request sends a real email: cap it so the form can't be used to flood an inbox.
  const limit = await allowAll([
    { key: `magic:ip:${await requestIp()}`, ...LIMITS.magicIp },
    { key: `magic:email:${email}`, ...LIMITS.magicEmail },
  ]);
  if (!limit.ok) return { ok: false, error: tooManyMessage(limit) };
  try {
    const result = await signIn("resend", {
      email,
      redirectTo: callbackUrl,
      redirect: false,
    });
    if (result?.error) {
      return {
        ok: false,
        error:
          "Could not send the email. On Resend's free test mode, the address must match your Resend account email, or verify a domain and set AUTH_EMAIL_FROM.",
      };
    }
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        ok: false,
        error:
          "Could not send the email. On Resend's free test mode, the address must match your Resend account email, or verify a domain and set AUTH_EMAIL_FROM.",
      };
    }
    throw err;
  }
  return { ok: true, redirectTo: "/login/check-email" };
}

export async function changePassword(formData: FormData): Promise<AuthActionResult> {
  await ensureSchema();
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sign in first." };
  }

  const limit = await allowAll([{ key: `password:user:${session.user.id}`, ...LIMITS.passwordUser }]);
  if (!limit.ok) return { ok: false, error: tooManyMessage(limit) };

  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const passwordError = validatePassword(next);
  if (passwordError) {
    return { ok: false, error: passwordError };
  }

  const db = requireDb();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  const user = rows[0];
  if (!user) return { ok: false, error: "User not found." };

  // Current password is optional: a signed-in session (including magic link) is enough proof to set a new one after a forgotten password.
  if (user.passwordHash && current) {
    const ok = await compare(current, user.passwordHash);
    if (!ok) return { ok: false, error: "Current password is wrong." };
  }

  const passwordHash = await hash(next, 12);
  await db
    .update(users)
    .set({
      passwordHash,
      sessionVersion: (user.sessionVersion ?? 0) + 1,
    })
    .where(eq(users.id, user.id));

  return { ok: true };
}

export async function revokeAllSessions(): Promise<AuthActionResult> {
  await ensureSchema();
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sign in first." };
  }
  const db = requireDb();
  const rows = await db
    .select({ sessionVersion: users.sessionVersion })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  const version = rows[0]?.sessionVersion ?? 0;
  await db
    .update(users)
    .set({ sessionVersion: version + 1 })
    .where(eq(users.id, session.user.id));
  await signOut({ redirectTo: "/login" });
  return { ok: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

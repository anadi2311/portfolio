"use server";

import { hash, compare } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { users } from "@/db/schema";
import { adminEmailsFromEnv } from "@/lib/auth/roles";
import { validatePassword } from "@/lib/auth/password";

export type AuthActionResult = { ok: true } | { ok: false; error: string };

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

  redirect("/account/welcome");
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
    if (err instanceof AuthError) {
      return { ok: false, error: "Wrong email or password." };
    }
    throw err;
  }

  redirect(callbackUrl);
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
  try {
    await signIn("resend", { email, redirectTo: callbackUrl });
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        ok: false,
        error:
          "Magic link is not configured (set AUTH_RESEND_KEY) or the email failed to send.",
      };
    }
    throw err;
  }
  return { ok: true };
}

export async function changePassword(formData: FormData): Promise<AuthActionResult> {
  await ensureSchema();
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sign in first." };
  }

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

  if (user.passwordHash) {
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

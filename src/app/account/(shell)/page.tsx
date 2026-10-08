import Link from "next/link";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { users } from "@/db/schema";
import { AccountForms } from "@/components/auth/AccountForms";

export const metadata = {
  title: "Account · Anadi Pandharkar",
};

export default async function AccountPage() {
  await ensureSchema();
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account");
  }

  const db = requireDb();
  const rows = await db
    .select({
      email: users.email,
      name: users.name,
      role: users.role,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  const me = rows[0];
  const isAdmin = session.user.role === "admin";

  let userCount: number | null = null;
  if (isAdmin) {
    const countRows = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(users);
    userCount = Number(countRows[0]?.n ?? 0);
  }

  return (
    <>
      <h1 className="font-display text-3xl text-ink">Account</h1>
      <p className="mt-3 text-[0.95rem] text-ink-2">
        Signed in as{" "}
        <span className="text-ink">{me?.email ?? session.user.email}</span>
        {me?.name ? (
          <>
            {" "}
            · <span className="text-ink">{me.name}</span>
          </>
        ) : null}
      </p>

      <AccountForms hasPassword={Boolean(me?.passwordHash)} />

      {isAdmin ? (
        <section className="mt-10 space-y-2 border-t border-ink/10 pt-8">
          <h2 className="text-sm font-medium text-ink">Site admin</h2>
          <p className="text-sm text-ink-2">
            You are listed in{" "}
            <code className="font-mono text-xs">ADMIN_EMAILS</code>. That flag
            is for the site owner only — not a CMS. Registered accounts right
            now: <strong>{userCount}</strong>.
          </p>
        </section>
      ) : null}
    </>
  );
}

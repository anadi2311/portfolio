import NextAuth from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { compare } from "bcryptjs";
import { eq } from "drizzle-orm";
import type { Provider } from "next-auth/providers";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import {
  accounts,
  sessions,
  users,
  verificationTokens,
} from "@/db/schema";
import { clientIpFromRequest } from "@/lib/api/rate-limit";
import { authGoogleLive } from "@/lib/auth/flags";
import { RateLimitedSignin, throttleLogin } from "@/lib/auth/throttle";
import { adminEmailsFromEnv } from "@/lib/auth/roles";

function buildProviders(): Provider[] {
  const providers: Provider[] = [
    Credentials({
      id: "credentials",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        await ensureSchema();
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        // Throttle here, not only in the form's server action: anyone can POST to
        // /api/auth/callback/credentials directly. Counted before the bcrypt check.
        const limit = await throttleLogin(clientIpFromRequest(request), email);
        if (!limit.ok) throw new RateLimitedSignin();

        const db = requireDb();
        const rows = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);
        const user = rows[0];
        if (!user?.passwordHash) return null;

        const ok = await compare(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ];

  const resendKey = process.env.AUTH_RESEND_KEY ?? process.env.RESEND_API_KEY;
  if (resendKey) {
    providers.push(
      Resend({
        apiKey: resendKey,
        from: process.env.AUTH_EMAIL_FROM ?? "Learn <onboarding@resend.dev>",
      }),
    );
  }

  if (authGoogleLive()) {
    providers.push(
      Google({
        clientId: process.env.AUTH_GOOGLE_ID!,
        clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        allowDangerousEmailAccountLinking: true,
      }),
    );
  }

  return providers;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(requireDb() as Parameters<typeof DrizzleAdapter>[0], {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  pages: {
    signIn: "/login",
    verifyRequest: "/login/check-email",
    error: "/login",
  },
  providers: buildProviders(),
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role ?? "user";
        token.sessionVersion = user.sessionVersion ?? 0;
      }

      // Skip DB on plain session reads when claims already exist (avoids PGlite race on GET /session).
      const needsDbRefresh =
        Boolean(user) || trigger === "update" || token.role == null;
      if (token.sub && needsDbRefresh) {
        try {
          await ensureSchema();
          const db = requireDb();
          const rows = await db
            .select({
              role: users.role,
              sessionVersion: users.sessionVersion,
              email: users.email,
            })
            .from(users)
            .where(eq(users.id, token.sub))
            .limit(1);
          const row = rows[0];
          if (row) {
            const admins = adminEmailsFromEnv();
            const email = row.email?.toLowerCase() ?? "";
            if (admins.has(email) && row.role !== "admin") {
              await db
                .update(users)
                .set({ role: "admin" })
                .where(eq(users.id, token.sub));
              token.role = "admin";
            } else {
              token.role = row.role;
            }
            if (
              typeof token.sessionVersion === "number" &&
              row.sessionVersion !== token.sessionVersion
            ) {
              return { ...token, invalidated: true };
            }
            token.sessionVersion = row.sessionVersion;
          }
        } catch {
          // Keep claims if DB is briefly unavailable.
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token.invalidated) {
        return { ...session, user: { ...session.user, id: "", role: "user" } };
      }
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role =
          token.role === "admin" ? "admin" : "user";
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      await ensureSchema();
      if (!user.id || !user.email) return;
      const admins = adminEmailsFromEnv();
      if (admins.has(user.email.toLowerCase())) {
        const db = requireDb();
        await db
          .update(users)
          .set({ role: "admin" })
          .where(eq(users.id, user.id));
      }
    },
  },
  trustHost: true,
});

/** Which providers the login UI should offer. */
export function configuredAuthProviders(): {
  credentials: true;
  resend: boolean;
  google: boolean;
} {
  return {
    credentials: true,
    resend: Boolean(process.env.AUTH_RESEND_KEY ?? process.env.RESEND_API_KEY),
    google: authGoogleLive(),
  };
}

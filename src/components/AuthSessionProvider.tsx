"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";
import type { ReactNode } from "react";

/**
 * Pass `undefined` (not `null`) when there is no server session.
 * next-auth treats an explicit `null` as “already synced,” so the client
 * never re-reads the session cookie — Learn then thinks you are logged out.
 */
export function AuthSessionProvider({
  children,
  session,
}: {
  children: ReactNode;
  session?: Session | null;
}) {
  return (
    <SessionProvider session={session ?? undefined}>{children}</SessionProvider>
  );
}

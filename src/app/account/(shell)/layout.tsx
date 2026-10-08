import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { auth } from "@/auth";
import { AccountNav } from "@/components/auth/AccountNav";

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account");
  }

  return (
    <main className="room mx-auto w-full max-w-5xl py-12 sm:py-16">
      <div className="flex flex-col gap-10 md:flex-row md:gap-14">
        <aside className="md:w-44 md:shrink-0 md:pt-1">
          <AccountNav />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </main>
  );
}

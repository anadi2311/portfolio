import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata = {
  title: "Account created · Anadi Pandharkar",
};

export default async function AccountWelcomePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account");
  }

  const email = session.user.email ?? "your account";

  return (
    <main className="room mx-auto max-w-lg py-12 sm:py-16">
      <p className="text-[0.75rem] uppercase tracking-[0.08em] text-ink-3">
        Welcome
      </p>
      <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
        Account created
      </h1>
      <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-2">
        You are signed in as <span className="text-ink">{email}</span>. Lessons
        stay free to read. Sign-in keeps highlights and comments on this device
        and the next.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/learn" className="btn-line text-ink">
          Start learning <span className="arrow">→</span>
        </Link>
        <Link
          href="/account"
          className="inline-flex items-center px-4 py-2.5 text-sm text-ink-2 underline decoration-rule underline-offset-[0.3em] hover:text-ink"
        >
          Account settings
        </Link>
      </div>
    </main>
  );
}

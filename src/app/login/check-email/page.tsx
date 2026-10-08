import Link from "next/link";

export const metadata = {
  title: "Check your email · Anadi Pandharkar",
};

export default function CheckEmailPage() {
  return (
    <main className="room mx-auto max-w-lg py-12 sm:py-16">
      <h1 className="font-display text-3xl text-ink">Check your email</h1>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
        If magic link is configured, we sent a one-time link. It expires soon and
        works once. After you click it, you land signed in with a session cookie.
      </p>
      <p className="mt-6">
        <Link href="/login" className="text-sm underline text-ink-2">
          Back to sign in
        </Link>
      </p>
    </main>
  );
}

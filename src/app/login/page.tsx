import Link from "next/link";
import { configuredAuthProviders } from "@/auth";
import { LoginForms } from "@/components/auth/LoginForms";

export const metadata = {
  title: "Sign in · Anadi Pandharkar",
  description:
    "Multi-method login specimen: magic link, Google, or email and password.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  const providers = configuredAuthProviders();
  const callbackUrl = params.callbackUrl || "/account";

  return (
    <main className="room mx-auto max-w-lg py-12 sm:py-16">
      <p className="text-[0.75rem] uppercase tracking-[0.08em] text-ink-3">
        Auth specimen
      </p>
      <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
        Sign in
      </h1>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">
        Reading stays free. Sign in to save highlights across devices. This page
        demos password, magic link, and Google for the{" "}
        <Link href="/learn/engineering/auth-identity" className="underline">
          auth lesson
        </Link>
        .
      </p>

      {params.error ? (
        <p
          className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
          role="alert"
        >
          Sign-in failed ({params.error}). Try another method or check env keys.
        </p>
      ) : null}

      <LoginForms providers={providers} callbackUrl={callbackUrl} />
    </main>
  );
}

import { configuredAuthProviders } from "@/auth";
import { LoginForms } from "@/components/auth/LoginForms";

export const metadata = {
  title: "Sign in · Anadi Pandharkar",
  description: "Sign in to save highlights across devices.",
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
    <main className="relative isolate flex flex-1 flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(36rem_20rem_at_50%_-8%,color-mix(in_srgb,var(--lamp)_12%,transparent),transparent_72%)]"
      />

      <div className="room mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10 sm:py-14">
        {params.error ? (
          <p
            className="mb-5 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[0.8125rem] text-red-800 dark:text-red-200"
            role="alert"
          >
            {params.error === "Configuration"
              ? "Magic link could not send. On Resend's free test mode, use the same email as your Resend account, or verify a domain."
              : "Sign-in failed. Try again, or use email and password."}
          </p>
        ) : null}

        <LoginForms providers={providers} callbackUrl={callbackUrl} />
      </div>
    </main>
  );
}

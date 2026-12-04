import { configuredAuthProviders } from "@/auth";
import { AuthRule } from "@/components/auth/AuthUI";
import { getAuthLesson } from "@/components/auth/authLesson";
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
  const notice = params.error
    ? params.error === "Configuration"
      ? "Magic link could not send. On Resend's free test mode, use the same email as your Resend account, or verify a domain."
      : "Sign-in failed. Try again, or use email and password."
    : null;

  return (
    <main className="relative isolate flex flex-1 flex-col">
      <div className="room pt-[clamp(1.75rem,5vh,3.25rem)]">
        <AuthRule
          trail={
            <>
              <span className="text-ink-2">Account</span>
              <span aria-hidden>/</span>
              <span>Sign in</span>
            </>
          }
          meta="Reading stays free · no account needed"
        />
        <LoginForms
          providers={providers}
          callbackUrl={callbackUrl}
          notice={notice}
          lesson={getAuthLesson()}
        />
      </div>
    </main>
  );
}

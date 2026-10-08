import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Tech lessons waitlist — Anadi Pandharkar",
  description:
    "Join the waitlist for free tech-for-PMs lessons on this live product. No paywall yet — demand first.",
};

export default function WaitlistPage() {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker="Product engineering" title="Tech lessons waitlist">
        Free tech depth for PMs who need stack literacy — reviews, timelines,
        MVPs/POCs — taught on this product. Lessons are not live yet. This list
        is the demand signal before we write them.
      </PageIntro>

      <div className="room pt-12 sm:pt-16">
        <form
          className="flex max-w-md flex-col gap-5"
          action="mailto:anadi.pandharkar5@gmail.com"
          method="get"
          encType="text/plain"
        >
          <input type="hidden" name="subject" value="Tech lessons waitlist" />
          <label className="flex flex-col gap-2">
            <span className="kicker">Email</span>
            <input
              required
              type="email"
              name="body"
              placeholder="you@company.com"
              className="border-b border-ink/40 bg-transparent py-2.5 text-lg text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-ink"
            />
          </label>
          <button type="submit" className="btn-line w-fit text-ink">
            Join waitlist
            <span aria-hidden className="arrow">
              →
            </span>
          </button>
          <p className="text-xs leading-5 text-ink-3">
            Opens your email client with a short note. No account, no payment.
            A proper form store comes when traffic warrants it.
          </p>
        </form>
        <p className="mt-12 text-[0.9375rem] text-ink-2">
          Meanwhile, the{" "}
          <Link href="/learn/product/how-pm-begins" className="text-link text-ink">
            free PM spine
          </Link>{" "}
          is live.
        </p>
      </div>
    </main>
  );
}

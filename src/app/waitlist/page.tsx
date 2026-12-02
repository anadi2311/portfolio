import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Curriculum updates · Anadi Pandharkar",
  description:
    "Both free tracks (12 PM lessons and 15 Product Engineering lessons) are live on Learn. Leave an email for future deep-dive additions.",
};

export default function WaitlistPage() {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker="Product engineering" title="Updates & demand signal">
        Both free tracks are live in{" "}
        <Link href="/learn" className="text-link text-ink">
          Learn
        </Link>
        : 12 product management lessons and 15 product engineering lessons taught
        on this live site. We kept this page online because the PM spine uses it
        as the demand-capture specimen, and you can still leave a note if you
        want updates when new deep dives publish.
      </PageIntro>

      <div className="room pt-12 sm:pt-16">
        <form
          className="flex max-w-md flex-col gap-5"
          action="mailto:anadi.pandharkar5@gmail.com"
          method="get"
          encType="text/plain"
        >
          <input type="hidden" name="subject" value="Learn curriculum updates" />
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
            Send note
            <span aria-hidden className="arrow">
              →
            </span>
          </button>
          <p className="text-xs leading-5 text-ink-3">
            Opens your email client with a short note. No account and no payment
            required.
          </p>
        </form>
        <p className="mt-12 text-[0.9375rem] text-ink-2">
          Ready to jump in? Start with{" "}
          <Link href="/learn/product/how-pm-begins" className="text-link text-ink">
            Product management Lesson 1
          </Link>{" "}
          or{" "}
          <Link
            href="/learn/engineering/engineering-with-ai"
            className="text-link text-ink"
          >
            Product engineering Lesson 1
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

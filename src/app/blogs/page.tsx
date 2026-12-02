import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { BLOGS } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Blogs - Anadi Pandharkar",
  description: "Writing from Anadi Pandharkar. Planned posts and coming essays.",
};

export default function BlogsPage() {
  const posts = [...BLOGS].sort((a, b) => a.order - b.order);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-16 px-6 pb-24 pt-16 sm:pt-24">
      <PageIntro kicker="Writing" title="Blogs">
        Build diaries and deeper essays. Long-form teaching also lives in{" "}
        <Link href="/learn" className="text-link text-ink">
          Learn
        </Link>
        .
      </PageIntro>

      <ol className="border-t border-rule">
        {posts.map((post) => {
          const coming = post.status !== "published";
          return (
            <li key={post.slug} className="border-b border-rule">
              <div className="flex flex-col gap-1 py-5 sm:py-6">
                <span
                  className={`font-medium ${coming ? "text-ink-2" : "text-ink"}`}
                >
                  {post.title}
                </span>
                <span className="text-sm leading-6 text-ink-2">
                  {post.summary}
                </span>
                <span className="font-mono text-[0.6875rem] leading-5 text-ink-3">
                  {coming ? "Coming soon" : "Published"}
                  {" · "}
                  {post.slug}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="max-w-[34rem] text-sm leading-6 text-ink-2">
        First build diary in progress: Blender → WebGL → Three.js (see{" "}
        <Link href="/learn/engineering/frontend" className="text-link text-ink">
          Frontend
        </Link>{" "}
        cost bands). All 27 product and engineering lessons are already live in{" "}
        <Link href="/learn" className="text-link text-ink">
          Learn
        </Link>
        .
      </p>
    </main>
  );
}

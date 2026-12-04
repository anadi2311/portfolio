import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { BLOGS } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Blogs - Anadi Pandharkar",
  description: "Writing from Anadi Pandharkar.",
};

export default function BlogsPage() {
  const posts = [...BLOGS].sort((a, b) => a.order - b.order);

  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker="Writing" title="Blogs" />

      <div className="room">
        <ol className="mt-10 border-t border-rule">
          {posts.map((post) => {
            const coming = post.status !== "published";
            return (
              <li key={post.slug} className="border-b border-rule">
                <div className="flex flex-col gap-1.5 py-5 sm:py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span
                      className={`font-medium ${coming ? "text-ink-2" : "text-ink"}`}
                    >
                      {post.title}
                    </span>
                    {coming ? (
                      <span className="text-[0.75rem] text-ink-3">Coming soon</span>
                    ) : null}
                  </div>
                  <span className="max-w-[40rem] text-sm leading-6 text-ink-2">
                    {post.summary}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}

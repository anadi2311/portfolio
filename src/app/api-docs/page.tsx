import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { SwaggerApiDocs } from "@/components/SwaggerApiDocs";

export const metadata: Metadata = {
  title: "API docs — Anadi Pandharkar",
  description:
    "OpenAPI and Swagger UI for the live lesson reactions API on this site.",
};

export default function ApiDocsPage() {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker="API specimen" title="Lesson reactions API">
        Machine-readable contract for the clap endpoint used on Learn lessons.
        Same routes the Network tab shows when you tap Clap. Raw spec:{" "}
        <Link href="/openapi.json" className="text-link text-ink underline-offset-2 hover:underline">
          /openapi.json
        </Link>
        .
      </PageIntro>

      <div className="room pt-8 sm:pt-10">
        <SwaggerApiDocs />
      </div>
    </main>
  );
}

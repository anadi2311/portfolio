import { source } from "@/lib/source";

/** Best-effort title from Fumadocs page tree. */
export function getLessonTitle(slug: string): string {
  try {
    const page = source.getPage(slug.split("/"));
    if (page?.data?.title) return String(page.data.title);
  } catch {
    // fall through
  }
  return slug;
}

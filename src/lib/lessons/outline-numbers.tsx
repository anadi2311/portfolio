import type { TOCItemType } from "fumadocs-core/toc";
import type { ReactNode } from "react";

/**
 * Outline numbers for lesson H2/H3/H4: 1, 1.1, 1.1.1 …
 * Depth follows fumadocs TOC (h2 → 2, h3 → 3, h4 → 4).
 */
export function outlineLabelForDepth(
  depth: number,
  counters: number[],
): string {
  // counters[0] unused; counters[2]=h2, [3]=h3, [4]=h4
  const level = Math.min(Math.max(depth, 2), 4);
  counters[level] = (counters[level] ?? 0) + 1;
  for (let i = level + 1; i <= 4; i++) counters[i] = 0;

  const parts: number[] = [];
  for (let i = 2; i <= level; i++) {
    parts.push(counters[i] ?? 0);
  }
  return parts.join(".");
}

function prefixTitle(title: ReactNode, label: string): ReactNode {
  if (typeof title === "string") {
    if (/^\d+(\.\d+)*\s/.test(title)) return title;
    return `${label} ${title}`;
  }
  return (
    <>
      <span className="tabular-nums text-fd-muted-foreground">{label}</span>{" "}
      {title}
    </>
  );
}

/** Copy TOC items with outline numbers prepended to titles (body uses CSS). */
export function withOutlineNumbers(toc: TOCItemType[]): TOCItemType[] {
  const counters: number[] = [];
  return toc.map((item) => {
    const label = outlineLabelForDepth(item.depth, counters);
    return { ...item, title: prefixTitle(item.title, label) };
  });
}

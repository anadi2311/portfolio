"use client";

import type { ComponentProps, ReactNode } from "react";
import { Text } from "lucide-react";
import {
  TOCScrollArea,
  useTOCItems,
} from "fumadocs-ui/components/toc";
import {
  TOCEmpty,
  TOCItem,
  TOCItems,
} from "fumadocs-ui/components/toc/default";
import { TOCPopover } from "fumadocs-ui/layouts/docs/page/slots/toc";
import type { LessonQuiz as LessonQuizData } from "@/lib/lesson-quizzes";
import { useHighlightHeadingIds } from "@/lib/lessons/highlight-headings";
import { LessonQuiz } from "./LessonQuiz";

type TocChromeProps = {
  quiz?: LessonQuizData;
  lessonSlug?: string;
  header?: ReactNode;
  footer?: ReactNode;
  container?: ComponentProps<"div">;
};

function tocHeadingId(url: string): string {
  return url.startsWith("#") ? url.slice(1) : url;
}

/** Desktop TOC with Take test under “On this page”. */
export function LessonTocMain({
  quiz,
  lessonSlug,
  header,
  footer,
  container,
}: TocChromeProps) {
  const items = useTOCItems();
  const highlightHeadings = useHighlightHeadingIds();

  if (items.length === 0 && !header && !footer && !quiz) {
    return (
      <div
        id="nd-toc-placeholder"
        className="hidden xl:layout:[--fd-toc-width:288px]"
      />
    );
  }

  return (
    <div
      id="nd-toc"
      {...container}
      className={`sticky top-(--fd-docs-row-1) h-[calc(var(--fd-docs-height)-var(--fd-docs-row-1))] flex flex-col [grid-area:toc] w-(--fd-toc-width) pt-12 pe-4 pb-2 xl:layout:[--fd-toc-width:288px] max-xl:hidden ${container?.className ?? ""}`}
    >
      {header}
      <div className="mb-3 flex shrink-0 flex-col gap-2">
        <h3
          id="toc-title"
          className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground"
        >
          <Text className="size-4 shrink-0" />
          On this page
        </h3>
        {quiz ? (
          <LessonQuiz quiz={quiz} slug={lessonSlug} variant="toc" />
        ) : null}
      </div>
      <TOCScrollArea className="min-h-0 flex-1">
        <TOCItems>
          {items.length === 0 && <TOCEmpty />}
          {items.map((item) => {
            const id = tocHeadingId(item.url);
            const hasHighlight = highlightHeadings.has(id);
            return (
              <TOCItem
                key={item.url}
                item={item}
                className={
                  hasHighlight
                    ? // Dot sits inside pe-5 so overflow-auto / overflow-x-clip cannot clip it.
                      "pe-5 after:absolute after:right-1.5 after:top-[0.85rem] after:size-1.5 after:rounded-full after:bg-[var(--lamp)] after:content-[''] after:shadow-[0_0_0_3px_color-mix(in_srgb,var(--lamp)_22%,transparent)]"
                    : undefined
                }
                title={
                  hasHighlight
                    ? `${typeof item.title === "string" ? item.title : "Section"} (has highlight)`
                    : undefined
                }
              />
            );
          })}
        </TOCItems>
      </TOCScrollArea>
      {footer}
    </div>
  );
}

/** Mobile TOC popover: Take test in the header of the open panel. */
export function LessonTocPopover({
  quiz,
  lessonSlug,
  header,
  footer,
  ...props
}: ComponentProps<typeof TOCPopover> & {
  quiz?: LessonQuizData;
  lessonSlug?: string;
}) {
  return (
    <TOCPopover
      {...props}
      header={
        <>
          {quiz ? (
            <div className="flex justify-end px-4 pb-2 md:px-6">
              <LessonQuiz quiz={quiz} slug={lessonSlug} variant="toc" />
            </div>
          ) : null}
          {header}
        </>
      }
      footer={footer}
    />
  );
}

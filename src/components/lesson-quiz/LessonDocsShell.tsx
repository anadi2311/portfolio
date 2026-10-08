"use client";

import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { TOCProvider } from "fumadocs-ui/layouts/docs/page/slots/toc";
import type { TOCItemType } from "fumadocs-core/toc";
import type { ReactNode } from "react";
import { LessonReaction } from "@/components/LessonReaction";
import { LessonHighlightPaint } from "@/components/LessonHighlightPaint";
import { LessonHighlightTool } from "@/components/LessonHighlightTool";
import { LessonComments } from "@/components/LessonComments";
import {
  LessonTocMain,
  LessonTocPopover,
} from "@/components/lesson-quiz/LessonToc";
import type { LessonQuiz } from "@/lib/lesson-quizzes";

type LessonDocsShellProps = {
  toc?: TOCItemType[];
  full?: boolean;
  quiz?: LessonQuiz;
  /** Published lesson slug, e.g. engineering/apis */
  reactionSlug?: string;
  metaLine: ReactNode;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
};

export function LessonDocsShell({
  toc,
  full,
  quiz,
  reactionSlug,
  metaLine,
  title,
  description,
  children,
}: LessonDocsShellProps) {
  return (
    <DocsPage
      toc={toc}
      full={full}
      slots={{
        toc: {
          provider: TOCProvider,
          main: (props) => (
            <LessonTocMain {...props} quiz={quiz} lessonSlug={reactionSlug} />
          ),
          popover: (props) => (
            <LessonTocPopover
              {...props}
              quiz={quiz}
              lessonSlug={reactionSlug}
            />
          ),
        },
      }}
    >
      <>
        <div key="lesson-meta" className="contents">
          {metaLine}
        </div>
        <DocsTitle key="lesson-title">{title}</DocsTitle>
        <DocsDescription key="lesson-description">{description}</DocsDescription>
        <DocsBody key="lesson-body">
          <div data-lesson-body>{children}</div>
          {reactionSlug ? (
            <>
              <LessonHighlightPaint
                key="lesson-hl-paint"
                lessonSlug={reactionSlug}
              />
              <LessonHighlightTool
                key="lesson-hl-tool"
                lessonSlug={reactionSlug}
              />
              <LessonComments key="lesson-comments" lessonSlug={reactionSlug} />
              <LessonReaction key="lesson-reaction" slug={reactionSlug} />
            </>
          ) : null}
        </DocsBody>
      </>
    </DocsPage>
  );
}

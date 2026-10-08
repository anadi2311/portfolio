import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { LessonOneQuiz } from "@/components/lesson-quiz/LessonOneQuiz";
import { InlineLessonQuiz } from "@/components/lesson-quiz/InlineLessonQuiz";
import { Key } from "@/components/Key";
import { TechDepth } from "@/components/TechDepth";

/** Shared MDX primitives. Lesson-specific diagrams load via `loadLessonDiagrams`. */
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Key,
    LessonOneQuiz,
    InlineLessonQuiz,
    TechDepth,
    ...components,
  } as MDXComponents;
}

export { loadLessonDiagrams } from "@/components/lesson-mdx";

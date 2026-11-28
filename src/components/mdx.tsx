import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";
import { LessonOneQuiz } from "@/components/lesson-quiz/LessonOneQuiz";
import { InlineLessonQuiz } from "@/components/lesson-quiz/InlineLessonQuiz";
import { Key } from "@/components/Key";
import { TechDepth } from "@/components/TechDepth";
import {
  ProductDecision,
  ProductDecisions,
} from "@/components/ProductDecisions";

/**
 * Extra lesson components (diagrams, relative `a`, …).
 * Looser than `MDXComponents` so spreads do not trip the NestedMDXComponents
 * index vs HTML `cache` / `Component<never>` clash in current @types/mdx.
 */
type ExtraMDX = Record<string, ComponentType<never> | undefined>;

/** Shared MDX primitives. Lesson-specific diagrams load via `loadLessonDiagrams`. */
export function getMDXComponents(components?: ExtraMDX) {
  return {
    ...defaultMdxComponents,
    Key,
    LessonOneQuiz,
    InlineLessonQuiz,
    TechDepth,
    ProductDecisions,
    ProductDecision,
    ...components,
  } as MDXComponents;
}

export { loadLessonDiagrams } from "@/components/lesson-mdx";

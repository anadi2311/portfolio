import type { MDXComponents } from "mdx/types";
import { ConeOfUncertaintyDiagram } from "@/components/lesson-diagrams/ConeOfUncertaintyDiagram";
import { PmSequenceDiagram } from "@/components/lesson-diagrams/PmSequenceDiagram";

export const components = {
  PmSequenceDiagram,
  ConeOfUncertaintyDiagram,
} satisfies MDXComponents;

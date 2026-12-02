import type { MDXComponents } from "mdx/types";
import {
  CutoverOrderDiagram,
  GkeToVercelPathDiagram,
} from "@/components/lesson-diagrams/VercelMoveDiagrams";

export const components = {
  CutoverOrderDiagram,
  GkeToVercelPathDiagram,
} satisfies MDXComponents;

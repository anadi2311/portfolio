import type { MDXComponents } from "mdx/types";
import {
  HypothesisBeforeBuildDiagram,
  OpportunitySolutionTreeDiagram,
  ProductKataDiagram,
} from "@/components/lesson-diagrams/ExperimentDiagrams";

export const components = {
  HypothesisBeforeBuildDiagram,
  ProductKataDiagram,
  OpportunitySolutionTreeDiagram,
} satisfies MDXComponents;

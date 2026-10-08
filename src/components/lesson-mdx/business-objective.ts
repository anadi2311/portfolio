import type { MDXComponents } from "mdx/types";
import {
  BeachheadBowlingPinDiagram,
  CaseStrategyHypothesisDiagram,
  NorthStarInputsDiagram,
  ObjectiveKeyResultsDiagram,
  OutputsVsOutcomesDiagram,
  PitchSpineDiagram,
  PortfolioCaseCardDiagram,
  StrategyKernelDiagram,
} from "@/components/lesson-diagrams/BusinessObjectiveDiagrams";

export const components = {
  StrategyKernelDiagram,
  BeachheadBowlingPinDiagram,
  CaseStrategyHypothesisDiagram,
  ObjectiveKeyResultsDiagram,
  OutputsVsOutcomesDiagram,
  PitchSpineDiagram,
  NorthStarInputsDiagram,
  PortfolioCaseCardDiagram,
} satisfies MDXComponents;

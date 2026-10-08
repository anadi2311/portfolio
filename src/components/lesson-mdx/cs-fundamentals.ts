import type { MDXComponents } from "mdx/types";
import {
  BigOGrowthDiagram,
  DsaPatternMapDiagram,
  FeatureToAlgorithmDiagram,
  IndexVsScanDiagram,
  LsmVsBtreeDiagram,
  PerformanceOutcomeDiagram,
  QueueStackDiagram,
  RecursionToDpDiagram,
  StructureLookupDiagram,
} from "@/components/lesson-diagrams/CsFundamentalsDiagrams";

export const components = {
  BigOGrowthDiagram,
  StructureLookupDiagram,
  FeatureToAlgorithmDiagram,
  PerformanceOutcomeDiagram,
  QueueStackDiagram,
  DsaPatternMapDiagram,
  RecursionToDpDiagram,
  IndexVsScanDiagram,
  LsmVsBtreeDiagram,
} satisfies MDXComponents;

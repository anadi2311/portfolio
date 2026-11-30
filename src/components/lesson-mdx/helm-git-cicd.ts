import type { MDXComponents } from "mdx/types";
import {
  GitPrPathDiagram,
  HelmChartValuesDiagram,
  PrCiChecksGreenScreenshot,
  PromotePathDiagram,
} from "@/components/lesson-diagrams/HelmCicdDiagrams";
import {
  EnvToolsConnectDiagram,
} from "@/components/lesson-diagrams/EnvIsolationDiagrams";

export const components = {
  GitPrPathDiagram,
  HelmChartValuesDiagram,
  PrCiChecksGreenScreenshot,
  PromotePathDiagram,
  EnvToolsConnectDiagram,
} satisfies MDXComponents;

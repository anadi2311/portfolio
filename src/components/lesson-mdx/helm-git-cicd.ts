import type { MDXComponents } from "mdx/types";
import {
  GitPrPathDiagram,
  HelmChartValuesDiagram,
  PromotePathDiagram,
} from "@/components/lesson-diagrams/HelmCicdDiagrams";
import {
  EnvToolsConnectDiagram,
} from "@/components/lesson-diagrams/EnvIsolationDiagrams";

export const components = {
  GitPrPathDiagram,
  HelmChartValuesDiagram,
  PromotePathDiagram,
  EnvToolsConnectDiagram,
} satisfies MDXComponents;

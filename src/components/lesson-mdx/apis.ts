import type { MDXComponents } from "mdx/types";
import {
  ApiStylesDiagram,
  ApiRequestPathDiagram,
  ApiCacheFlowDiagram,
  ApiRateLimitDiagram,
  ApiMonitoringPipelineDiagram,
  ApiNetworkTabDiagram,
} from "@/components/lesson-diagrams/ApiDiagrams";

export const components = {
  ApiStylesDiagram,
  ApiRequestPathDiagram,
  ApiCacheFlowDiagram,
  ApiRateLimitDiagram,
  ApiMonitoringPipelineDiagram,
  ApiNetworkTabDiagram,
} satisfies MDXComponents;

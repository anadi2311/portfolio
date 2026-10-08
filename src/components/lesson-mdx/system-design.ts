import type { MDXComponents } from "mdx/types";
import {
  ArchitectureStylesDiagram,
  BatchVsStreamDiagram,
  DdiaThreeConcernsDiagram,
  LatencyPercentilesDiagram,
  ReplicationVsPartitionDiagram,
  SloErrorBudgetDiagram,
} from "@/components/lesson-diagrams/SystemDesignDiagrams";

export const components = {
  DdiaThreeConcernsDiagram,
  LatencyPercentilesDiagram,
  ArchitectureStylesDiagram,
  ReplicationVsPartitionDiagram,
  BatchVsStreamDiagram,
  SloErrorBudgetDiagram,
} satisfies MDXComponents;

import type { MDXComponents } from "mdx/types";
import {
  EnvIsolationShapesDiagram,
  EnvToolsConnectDiagram,
} from "@/components/lesson-diagrams/EnvIsolationDiagrams";
import {
  AppToNetworkDiagram,
  CloudPathToUrlDiagram,
  GcpHierarchyDiagram,
  GkeAddressRangesDiagram,
  SecretManagerToPodDiagram,
} from "@/components/lesson-diagrams/PlatformCloudDiagrams";

export const components = {
  AppToNetworkDiagram,
  CloudPathToUrlDiagram,
  EnvIsolationShapesDiagram,
  EnvToolsConnectDiagram,
  GcpHierarchyDiagram,
  GkeAddressRangesDiagram,
  SecretManagerToPodDiagram,
} satisfies MDXComponents;

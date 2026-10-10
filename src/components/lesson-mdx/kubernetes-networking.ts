import type { MDXComponents } from "mdx/types";
import {
  KindVsGkeKitchenDiagram,
  DeploymentWatchDiagram,
  VpcPublicPrivateDiagram,
  DevProdNamespaceDiagram,
} from "@/components/lesson-diagrams/KubernetesDiagrams";

export const components = {
  KindVsGkeKitchenDiagram,
  DeploymentWatchDiagram,
  VpcPublicPrivateDiagram,
  DevProdNamespaceDiagram,
} satisfies MDXComponents;

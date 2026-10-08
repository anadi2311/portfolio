import type { MDXComponents } from "mdx/types";
import {
  BrandStackDiagram,
  FigmaAnatomyDiagram,
  LandingMotionDiagram,
  NotionIdentityDiagram,
  TokenToUiDiagram,
} from "@/components/lesson-diagrams/DesignDiagrams";

export const components = {
  BrandStackDiagram,
  NotionIdentityDiagram,
  FigmaAnatomyDiagram,
  TokenToUiDiagram,
  LandingMotionDiagram,
} satisfies MDXComponents;

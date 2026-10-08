import type { MDXComponents } from "mdx/types";
import {
  BrowserLayersDiagram,
  MotionPipelineDiagram,
  ReactComponentTreeDiagram,
  ShoreCanvasPromptFailDiagram,
} from "@/components/lesson-diagrams/FrontendDiagrams";
import { TokenToUiDiagram } from "@/components/lesson-diagrams/DesignDiagrams";

export const components = {
  BrowserLayersDiagram,
  ReactComponentTreeDiagram,
  MotionPipelineDiagram,
  ShoreCanvasPromptFailDiagram,
  TokenToUiDiagram,
} satisfies MDXComponents;

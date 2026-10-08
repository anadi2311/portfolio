import type { MDXComponents } from "mdx/types";
import {
  NowNextLaterBoardDiagram,
  ViabilityMvpFunnelDiagram,
} from "@/components/lesson-diagrams/MvpWeeklyScopeDiagrams";

export const components = {
  ViabilityMvpFunnelDiagram,
  NowNextLaterBoardDiagram,
} satisfies MDXComponents;

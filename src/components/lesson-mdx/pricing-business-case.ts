import type { MDXComponents } from "mdx/types";
import {
  PricingOneTimeEconomicsDiagram,
  PricingValueStackDiagram,
} from "@/components/lesson-diagrams/PricingDiagrams";

export const components = {
  PricingValueStackDiagram,
  PricingOneTimeEconomicsDiagram,
} satisfies MDXComponents;

import type { MDXComponents } from "mdx/types";
import {
  CloudflareTlsModesDiagram,
  DnsLookupChainDiagram,
  EdgeCacheBoundaryDiagram,
  EdgeRequestPathDiagram,
} from "@/components/lesson-diagrams/CdnEdgeDiagrams";

export const components = {
  CloudflareTlsModesDiagram,
  DnsLookupChainDiagram,
  EdgeCacheBoundaryDiagram,
  EdgeRequestPathDiagram,
} satisfies MDXComponents;

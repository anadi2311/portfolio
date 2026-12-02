import type { MDXComponents } from "mdx/types";
import {
  GrafanaProdDashboardScreenshot,
  IncidentTriageLayersDiagram,
  ObservabilityFourDesksDiagram,
  PullScrapeVsPushDiagram,
  SentryIssueDetailScreenshot,
} from "@/components/lesson-diagrams/ObservabilityDiagrams";

export const components = {
  GrafanaProdDashboardScreenshot,
  IncidentTriageLayersDiagram,
  ObservabilityFourDesksDiagram,
  PullScrapeVsPushDiagram,
  SentryIssueDetailScreenshot,
} satisfies MDXComponents;

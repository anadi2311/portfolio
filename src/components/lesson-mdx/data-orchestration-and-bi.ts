import type { MDXComponents } from "mdx/types";
import {
  DataAirflowComposeDiagram,
  DataAirflowDagDiagram,
} from "@/components/lesson-diagrams/DataAirflowDiagrams";
import {
  DataFactDimDiagram,
  DataQueryCraftDiagram,
  DataSupersetPlugDiagram,
} from "@/components/lesson-diagrams/DataSupersetDiagrams";
import {
  DataAirflowDagDetailsFigure,
  DataAirflowDagsListFigure,
  DataSupersetDashboardFigure,
} from "@/components/lesson-diagrams/DataSpecimenFigures";

export const components = {
  DataAirflowDagDiagram,
  DataAirflowComposeDiagram,
  DataAirflowDagsListFigure,
  DataAirflowDagDetailsFigure,
  DataSupersetDashboardFigure,
  DataSupersetPlugDiagram,
  DataFactDimDiagram,
  DataQueryCraftDiagram,
} satisfies MDXComponents;

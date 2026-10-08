import type { MDXComponents } from "mdx/types";
import {
  DataCdcPipelineDiagram,
  DataDbtLayersDiagram,
  DataKafkaConceptsDiagram,
  DataPipelineShapesDiagram,
  DataPostgresVsClickHouseDiagram,
  DataSpecimenPathDiagram,
  DataStoreKindsDiagram,
} from "@/components/lesson-diagrams/DataDiagrams";

export const components = {
  DataStoreKindsDiagram,
  DataPipelineShapesDiagram,
  DataSpecimenPathDiagram,
  DataCdcPipelineDiagram,
  DataKafkaConceptsDiagram,
  DataPostgresVsClickHouseDiagram,
  DataDbtLayersDiagram,
} satisfies MDXComponents;

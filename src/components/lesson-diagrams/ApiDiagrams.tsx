import { LessonFigure } from "./LessonFigure";

/** Four API styles for the same waitlist job. */
export function ApiStylesDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-styles.png"
      alt="Four columns: REST, gRPC with protobuf, GraphQL, and webhooks, all serving waitlist join"
      width={2400}
      height={1200}
      caption="The same job, four contracts. Pick from the caller, not from fashion."
    />
  );
}

/** Client to gateway to service to store. */
export function ApiRequestPathDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-request-path.png"
      alt="Five boxes in a row: Client, TLS and DNS, Gateway, API service, DB or cache, with arrows between them"
      width={2400}
      height={1200}
      caption="One click becomes a chain. Name which hop owns the p95 you promised."
    />
  );
}

/** Browser, CDN, and origin cache layers. */
export function ApiCacheFlowDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-cache-flow.png"
      alt="Browser cache, CDN edge cache, and origin API with hit and miss paths labeled"
      width={2400}
      height={1200}
      caption="Cache-Control decides freshness; ETag decides cheap revalidation."
    />
  );
}

/** Token bucket rate limiting. */
export function ApiRateLimitDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-rate-limit-bucket.png"
      alt="Token bucket with refill arrow, spend arrow, and outcomes 200 versus 429 Retry-After"
      width={2400}
      height={1200}
      caption="Burst capacity is how many tokens the bucket can hold; sustained rate is how fast tokens refill; an empty bucket returns 429."
    />
  );
}

/** Instrument, collect, visualize, alert. */
export function ApiMonitoringPipelineDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-monitoring-pipeline.png"
      alt="Four steps: Instrument, Collect with Prometheus, Visualize with Grafana, Alert on burn rate"
      width={2400}
      height={1200}
      caption="Measure here; Prometheus and Grafana install details ship in a later observability section."
    />
  );
}

/** Annotated Network tab rows. */
export function ApiNetworkTabDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-network-tab.png"
      alt="Mock Network table with POST 201, GET 200, GET 304, and POST 429 rows"
      width={2400}
      height={1200}
      caption="Status, time, and size tell the story before you open the JSON."
    />
  );
}

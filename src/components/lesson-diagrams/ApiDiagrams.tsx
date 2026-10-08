import { LessonFigure } from "./LessonFigure";

/** Lesson framework: four API styles for the same waitlist job. */
export function ApiStylesDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-styles.png"
      alt="Four columns: REST, gRPC with protobuf, GraphQL, and webhooks, all serving waitlist join"
      width={2400}
      height={1200}
      caption="Lesson framework: the same job, four contracts. Pick from the caller, not from fashion."
    />
  );
}

/** Lesson framework: client to gateway to service to store. */
export function ApiRequestPathDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-request-path.png"
      alt="Five boxes in a row: Client, TLS and DNS, Gateway, API service, DB or cache, with arrows between them"
      width={2400}
      height={1200}
      caption="Lesson framework: one click becomes a chain. Name which hop owns the p95 you promised."
    />
  );
}

/** Lesson framework: browser, CDN, and origin cache layers. */
export function ApiCacheFlowDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-cache-flow.png"
      alt="Browser cache, CDN edge cache, and origin API with hit and miss paths labeled"
      width={2400}
      height={1200}
      caption="Lesson framework: Cache-Control decides freshness; ETag decides cheap revalidation."
    />
  );
}

/** Lesson framework: token bucket rate limiting. */
export function ApiRateLimitDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-rate-limit-bucket.png"
      alt="Token bucket with refill arrow, spend arrow, and outcomes 200 versus 429 Retry-After"
      width={2400}
      height={1200}
      caption="Lesson framework: burst is capacity; sustained rate is refill. Empty bucket returns 429."
    />
  );
}

/** Lesson framework: instrument, collect, visualize, alert. */
export function ApiMonitoringPipelineDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-monitoring-pipeline.png"
      alt="Four steps: Instrument, Collect with Prometheus, Visualize with Grafana, Alert on burn rate"
      width={2400}
      height={1200}
      caption="Lesson framework: measure here; Prometheus and Grafana install details ship in a later observability section."
    />
  );
}

/** Lesson framework: annotated Network tab rows. */
export function ApiNetworkTabDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/api-network-tab.png"
      alt="Mock Network table with POST 201, GET 200, GET 304, and POST 429 rows"
      width={2400}
      height={1200}
      caption="Lesson framework: status, time, and size tell the story before you open the JSON."
    />
  );
}

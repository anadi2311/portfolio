import { LessonFigure } from "./LessonFigure";

/** HTML / CSS / JS layers in the browser. */
export function BrowserLayersDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/browser-layers.png"
      alt="Three stacked layers: Structure HTML, Look CSS highlighted, Behavior JavaScript, with an SSR note"
      width={2400}
      height={1200}
      caption="The browser still receives HTML, CSS, and JS. React is how many teams author the result."
    />
  );
}

/** Nested components with props, children, and hooks. */
export function ReactComponentTreeDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/react-component-tree.png"
      alt="Nested page organism molecule atom boxes beside props inputs and state hooks callouts"
      width={2400}
      height={1200}
      caption="Pages import molecules; atoms take props; state and hooks remember and talk outside after paint."
    />
  );
}

/** Design tools to eng motion paths. */
export function MotionPipelineDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/motion-pipeline.png"
      alt="Design tools exporting to CSS Framer, Lottie, Rive Spline, and Three.js WebGL"
      width={2400}
      height={1200}
      caption="Motion is a pipeline. Name the budget before design picks the heaviest path."
    />
  );
}

/** Earlier `/` prototype: procedural Canvas 2D shore when the brief never named the medium. */
export function ShoreCanvasPromptFailDiagram() {
  return (
    <LessonFigure
      src="/learn/diagrams/shore-canvas-prompt-fail.png"
      alt="Earlier home prototype with a flat geometric lighthouse on a cliff, soft glow, and Build with intent headline"
      width={757}
      height={1021}
      caption="An earlier `/` prototype after a vision-only brief: Canvas 2D shapes read as a toy silhouette, not a shaded 3D scene."
    />
  );
}

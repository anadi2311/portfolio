import type { ComponentType } from "react";

/** Diagram map passed into `getMDXComponents` (avoids MDXComponents index clash). */
type LessonDiagrams = Record<string, ComponentType<never>>;

/**
 * Dynamically load only the diagram components the current lesson uses.
 * Keeps `mdx.tsx` light so Turbopack/webpack do not hold every lesson's SVG
 * modules in one graph (that was OOM'ing `next dev` on data-and-databases).
 */
async function diagramsFrom(
  loader: () => Promise<{
    components?: LessonDiagrams;
    default?: { components?: LessonDiagrams };
  }>,
): Promise<LessonDiagrams> {
  const mod = await loader();
  return mod.components ?? mod.default?.components ?? {};
}

export async function loadLessonDiagrams(
  slugPath: string,
): Promise<LessonDiagrams> {
  switch (slugPath) {
    case "engineering/data-and-databases":
      return diagramsFrom(() => import("./data-and-databases"));
    case "engineering/data-orchestration-and-bi":
      return diagramsFrom(() => import("./data-orchestration-and-bi"));
    case "engineering/auth-identity":
      return diagramsFrom(() => import("./auth-identity"));
    case "engineering/apis":
      return diagramsFrom(() => import("./apis"));
    case "engineering/cs-fundamentals":
      return diagramsFrom(() => import("./cs-fundamentals"));
    case "engineering/system-design":
      return diagramsFrom(() => import("./system-design"));
    case "engineering/frontend":
      return diagramsFrom(() => import("./frontend"));
    case "engineering/kubernetes-networking":
      return diagramsFrom(() => import("./kubernetes-networking"));
    case "engineering/platform-cloud":
      return diagramsFrom(() => import("./platform-cloud"));
    case "engineering/helm-git-cicd":
      return diagramsFrom(() => import("./helm-git-cicd"));
    case "engineering/cdn-edge":
      return diagramsFrom(() => import("./cdn-edge"));
    case "engineering/observability":
      return diagramsFrom(() => import("./observability"));
    case "engineering/move-to-vercel":
      return diagramsFrom(() => import("./move-to-vercel"));
    case "product/business-objective":
      return diagramsFrom(() => import("./business-objective"));
    case "product/design-vision-branding":
      return diagramsFrom(() => import("./design-vision-branding"));
    case "product/experiments":
      return diagramsFrom(() => import("./experiments"));
    case "product/how-pm-begins":
      return diagramsFrom(() => import("./how-pm-begins"));
    case "product/mvp-weekly-scope":
      return diagramsFrom(() => import("./mvp-weekly-scope"));
    case "product/pricing-business-case":
      return diagramsFrom(() => import("./pricing-business-case"));
    default:
      return {};
  }
}

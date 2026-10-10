import type { ComponentType } from "react";

/** Diagram map passed into `getMDXComponents` (avoids MDXComponents index clash). */
type LessonDiagrams = Record<string, ComponentType<any>>;

/**
 * Dynamically load only the diagram components the current lesson uses.
 * Keeps `mdx.tsx` light so Turbopack/webpack do not hold every lesson's SVG
 * modules in one graph (that was OOM'ing `next dev` on data-and-databases).
 */
export async function loadLessonDiagrams(
  slugPath: string,
): Promise<LessonDiagrams> {
  switch (slugPath) {
    case "engineering/data-and-databases":
      return (await import("./data-and-databases")).components;
    case "engineering/data-orchestration-and-bi":
      return (await import("./data-orchestration-and-bi")).components;
    case "engineering/auth-identity":
      return (await import("./auth-identity")).components;
    case "engineering/apis":
      return (await import("./apis")).components;
    case "engineering/cs-fundamentals":
      return (await import("./cs-fundamentals")).components;
    case "engineering/system-design":
      return (await import("./system-design")).components;
    case "engineering/frontend":
      return (await import("./frontend")).components;
    case "engineering/kubernetes-networking":
      return (await import("./kubernetes-networking")).components;
    case "product/business-objective":
      return (await import("./business-objective")).components;
    case "product/design-vision-branding":
      return (await import("./design-vision-branding")).components;
    case "product/experiments":
      return (await import("./experiments")).components;
    case "product/how-pm-begins":
      return (await import("./how-pm-begins")).components;
    case "product/mvp-weekly-scope":
      return (await import("./mvp-weekly-scope")).components;
    case "product/pricing-business-case":
      return (await import("./pricing-business-case")).components;
    default:
      return {};
  }
}

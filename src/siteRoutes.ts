import { notePathsFor } from "./content/insights/slugs";
import { site } from "./content/site";
import { publicWorkPaths } from "./data/portfolio";

/** Product pages join the public lists only after launched is set to true. */
function launchedProductPaths(): string[] {
  const paths: string[] = [];
  if (site.smartcrm.launched) paths.push("/smartcrm");
  if (site.academy.launched) paths.push("/academy");
  if (site.masterclass.launched) paths.push("/ai-masterclass");
  return paths;
}

/** Pages around the case studies. The study addresses are filled in separately. */
const afterWork = ["/about", ...launchedProductPaths(), "/contact", "/privacy", "/terms", "/cookies", "/responsible-ai"];

/** A case-study address for each published slug, in the order the API sent them. */
export function workPathsFor(slugs: string[]): string[] {
  return slugs.filter((slug) => slug.trim().length > 0).map((slug) => `/work/${slug}`);
}

/** French URL for a bare English path. English stays unprefixed. */
export function frenchPath(path: string): string {
  return path === "/" ? "/fr" : `/fr${path}`;
}

/** English routes plus their /fr twins for sitemap and prerender. */
export function withFrenchRoutes(routes: string[]): string[] {
  return [...routes, ...routes.map(frenchPath)];
}

/** Pages a search engine should list. Notes join only after three are published. */
export function indexableRoutesFor(workPaths: string[], notePaths: string[] = notePathsFor([])): string[] {
  return withFrenchRoutes(["/", "/work", ...workPaths, ...afterWork, ...notePaths]);
}

/**
 * Every public URL the prerender step saves.
 * Draft notes stay off this list. The sitemap uses indexableRoutesFor.
 */
export function publicRoutesFor(workPaths: string[], notePaths: string[] = notePathsFor([])): string[] {
  return withFrenchRoutes(["/", "/work", ...workPaths, "/about", ...notePaths, ...afterWork.slice(1)]);
}

/** Starter list, used only when the project API cannot be reached at build time. */
export const indexableRoutes = indexableRoutesFor(publicWorkPaths());

/** Starter list, used only when the project API cannot be reached at build time. */
export const publicRoutes = publicRoutesFor(publicWorkPaths());

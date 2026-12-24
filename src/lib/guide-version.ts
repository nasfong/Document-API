/**
 * Versions of the Cloud+ Guideline Docs. Kept apart from `lib/guide.ts`, which
 * reads the content collections and so can't be imported by browser code.
 */

/** "new" is the current guide; "legacy" is the one for the old dashboard. */
export type GuideVersion = "new" | "legacy";

/** URL prefix of a version: "/guide" or "/guide/legacy". */
export function guidePrefix(version: GuideVersion): string {
  return version === "legacy" ? "/guide/legacy" : "/guide";
}

/**
 * Versions of the Cloud+ Guideline Docs. Kept apart from `lib/guide.ts`
 * because that file eagerly imports every guide page; the header and switches
 * only need these few helpers.
 */

/** "new" is the current guide; "legacy" is the one for the old dashboard. */
export type GuideVersion = "new" | "legacy";

/** URL prefix of a version: "/guide" or "/guide/legacy". */
export function guidePrefix(version: GuideVersion): string {
  return version === "legacy" ? "/guide/legacy" : "/guide";
}

/** Which version a request is for, from its URL. */
export function versionOf(request: Request): GuideVersion {
  const { pathname } = new URL(request.url);
  return /^\/guide\/legacy(\/|$)/.test(pathname) ? "legacy" : "new";
}

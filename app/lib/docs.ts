import type { MDXProps } from "mdx/types";
// React 19 removed the global JSX namespace; it now lives on React.
import type { JSX } from "react";

/**
 * Note: this module is intentionally *not* `.server.ts`.
 *
 * Each MDX document compiles to a React component that has to render on the
 * server and hydrate in the browser, so the registry below must be importable
 * from both. `getDocBySlug` is only ever called from loaders.
 */

export type Frontmatter = {
  title?: string;
  description?: string;
  /** Sidebar position within the section. Lower comes first. */
  order?: number;
};

type DocModule = {
  default: (props: MDXProps) => JSX.Element;
  frontmatter?: Frontmatter;
};

export type Doc = {
  slug: string;
  title: string;
  description?: string;
  order?: number;
  Component: DocModule["default"];
};

export type NavItem = {
  title: string;
  slug: string;
  order?: number;
  /** Shown as the secondary line in the command palette. */
  description?: string;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

/**
 * Order of the sidebar sections. A directory that is missing here still shows
 * up, at the end of the sidebar, with a title derived from its folder name.
 */
const SECTION_TITLES: Record<string, string> = {
  "getting-started": "Getting Started",
  account: "Profile & Account",
  subscriptions: "Subscriptions",
  storage: "Storage",
  transcoder: "Transcoder",
  streaming: "Streaming",
  "run-app": "Run App",
  database: "Database",
  cms: "CMS",
  vps: "VPS",
  media: "Media Upload",
  logs: "Logs",
  campaigns: "Campaigns & Promotions",
};

/**
 * Vite bundles every MDX file under content/docs at build time.
 *
 * A `!` pattern closes a section: its MDX stays in the repo but isn't
 * bundled, so it has no sidebar entry or search result and its URLs 404.
 * Delete the pattern to reopen it. Glob arguments must be literals, so this
 * can't read from a list.
 *
 * Closed: `account` (Profile & Account), and `vps` until it launches.
 */
const modules = import.meta.glob<DocModule>(
  [
    "../../content/docs/**/*.mdx",
    "!../../content/docs/account/**",
    // VPS is not launched yet. Delete the next line to publish its pages.
    "!../../content/docs/vps/**",
  ],
  { eager: true },
);

/**
 * "../../content/docs/storage/upload-files.mdx" -> "storage/upload-files"
 * "../../content/docs/run-app/index.mdx"        -> "run-app"
 *
 * An `index.mdx` is the section's landing page, served at /docs/<section>.
 */
function pathToSlug(path: string): string {
  return path
    .replace("../../content/docs/", "")
    .replace(/\.mdx$/, "")
    .replace(/\/index$/, "");
}

function titleize(value: string): string {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const docs: Doc[] = Object.entries(modules).map(([path, mod]) => {
  const slug = pathToSlug(path);
  return {
    slug,
    title: mod.frontmatter?.title ?? titleize(slug.split("/").pop() ?? slug),
    description: mod.frontmatter?.description,
    order: mod.frontmatter?.order,
    Component: mod.default,
  };
});
/** Returns the doc for a slug, or `undefined` when it does not exist. */
export function getDocBySlug(slug: string): Doc | undefined {
  return docs.find((doc) => doc.slug === slug);
}

/**
 * Sidebar position within a section: the landing page first, then anything
 * with an explicit `order` in its frontmatter, then `introduction`, then the
 * rest alphabetically.
 */
function rank(doc: Pick<Doc, "slug" | "order">): number {
  if (!doc.slug.includes("/")) return -1; // section landing page (index.mdx)
  if (doc.order !== undefined) return doc.order;
  if (doc.slug.endsWith("/introduction")) return 0;
  return Number.MAX_SAFE_INTEGER;
}

/**
 * Sidebar navigation, derived from the content directory: one section per
 * folder, one item per MDX file.
 */
export function getNavigation(): NavSection[] {
  const sectionKeys = Object.keys(SECTION_TITLES);
  const grouped = new Map<string, NavSection["items"]>();

  for (const doc of docs) {
    const [section] = doc.slug.split("/");
    const items = grouped.get(section) ?? [];
    items.push({
      title: doc.title,
      slug: doc.slug,
      order: doc.order,
      description: doc.description,
    });
    grouped.set(section, items);
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => {
      const indexA = sectionKeys.indexOf(a);
      const indexB = sectionKeys.indexOf(b);
      return (
        (indexA === -1 ? sectionKeys.length : indexA) -
        (indexB === -1 ? sectionKeys.length : indexB)
      );
    })
    .map(([section, items]) => ({
      title: SECTION_TITLES[section] ?? titleize(section),
      items: items.sort(
        (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title),
      ),
    }));
}

/**
 * The docs either side of `slug` in sidebar order, for the prev/next footer.
 * Flattening the navigation keeps that order identical to the sidebar's,
 * including across section boundaries.
 */
export function getAdjacentDocs(slug: string): {
  previous?: NavItem;
  next?: NavItem;
} {
  const flat = getNavigation().flatMap((section) => section.items);
  const index = flat.findIndex((item) => item.slug === slug);
  if (index === -1) return {};

  return { previous: flat[index - 1], next: flat[index + 1] };
}

/** Section title for a slug, e.g. "storage/usage" -> "Storage". */
export function getSectionTitle(slug: string): string {
  const [section] = slug.split("/");
  return SECTION_TITLES[section] ?? titleize(section);
}

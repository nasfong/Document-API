import type { CollectionEntry } from "astro:content";

export type DocEntry = CollectionEntry<
  "docs" | "docsV2" | "guide" | "guideLegacy"
>;

/** An API operation: its heading on the page, and its GraphQL name. */
export type Operation = { id: string; title: string; name: string };

export type NavItem = {
  title: string;
  /** Used instead of `title` where the section's name is already shown. */
  sidebarTitle?: string;
  slug: string;
  /** Shown as the secondary line in the command palette. */
  description?: string;
  operations?: Operation[];
};

export type Doc = NavItem & {
  order?: number;
  entry: DocEntry;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

function titleize(value: string): string {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Sidebar position within a section: the landing page first, then anything
 * with an explicit `order` in its frontmatter, then `introduction`, then the
 * rest alphabetically.
 */
function rank(doc: Doc): number {
  if (!doc.slug.includes("/")) return -1; // section landing page (index.mdx)
  if (doc.order !== undefined) return doc.order;
  if (doc.slug.endsWith("/introduction")) return 0;
  return Number.MAX_SAFE_INTEGER;
}

function toNavItem(doc: Doc): NavItem {
  const { title, sidebarTitle, slug, description, operations } = doc;
  return { title, sidebarTitle, slug, description, operations };
}

/**
 * A set of MDX docs with its own sidebar, ordering and prev/next links: one
 * section per folder, one item per file.
 */
export function createDocSet(
  entries: DocEntry[],
  /** Section order and display names, keyed by folder name. A folder missing
   *  from it still shows up, at the end. */
  sectionTitles: Record<string, string>,
  /** Leading part of the entry ids to drop, e.g. "en/". */
  idPrefix = "",
  /** Each page's API operations, keyed by entry id. */
  operations = new Map<string, Operation[]>(),
) {
  const docs: Doc[] = entries.map((entry) => {
    const slug = entry.id.slice(idPrefix.length);
    return {
      slug,
      title: entry.data.title ?? titleize(slug.split("/").pop() ?? slug),
      sidebarTitle: entry.data.sidebarTitle,
      description: entry.data.description,
      operations: operations.get(entry.id),
      order: entry.data.order,
      entry,
    };
  });

  function getSectionTitle(slug: string): string {
    const [section] = slug.split("/");
    return sectionTitles[section] ?? titleize(section);
  }

  const grouped = new Map<string, Doc[]>();
  for (const doc of docs) {
    const [section] = doc.slug.split("/");
    grouped.set(section, [...(grouped.get(section) ?? []), doc]);
  }

  const sectionKeys = Object.keys(sectionTitles);
  function sectionRank(section: string): number {
    const index = sectionKeys.indexOf(section);
    return index === -1 ? sectionKeys.length : index;
  }

  const sections: NavSection[] = [...grouped.entries()]
    .sort(
      ([a], [b]) => sectionRank(a) - sectionRank(b) || a.localeCompare(b),
    )
    .map(([section, items]) => ({
      title: getSectionTitle(section),
      items: items
        .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title))
        .map(toNavItem),
    }));

  /** The docs either side of `slug` in sidebar order, across sections. */
  function getAdjacentDocs(slug: string): {
    previous?: NavItem;
    next?: NavItem;
  } {
    const flat = sections.flatMap((section) => section.items);
    const index = flat.findIndex((item) => item.slug === slug);
    if (index === -1) return {};
    return { previous: flat[index - 1], next: flat[index + 1] };
  }

  return { docs, sections, getAdjacentDocs, getSectionTitle };
}

export type DocSet = ReturnType<typeof createDocSet>;

import type { MDXProps } from "mdx/types";
import type { JSX } from "react";

import type { Doc, Frontmatter, NavItem, NavSection } from "~/lib/docs";

type DocModule = {
  default: (props: MDXProps) => JSX.Element;
  frontmatter?: Frontmatter;
};

function titleize(value: string): string {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * A set of MDX docs with its own sidebar, ordering and prev/next links.
 *
 * `lib/docs.ts` (the API docs) predates this and is left as it is. The user
 * guide is built with this factory; it applies the same rules: one section per
 * folder, `index.mdx` first, then `order` frontmatter, then `introduction`,
 * then alphabetical.
 *
 * `modules` must come from `import.meta.glob(..., { eager: true })`, whose
 * argument has to be a literal, so each collection calls it in its own file.
 */
export function createCollection(
  modules: Record<string, DocModule>,
  /** Path prefix to strip, e.g. "../../content/guide/". */
  root: string,
  /** Section order and display names, keyed by folder name. */
  sectionTitles: Record<string, string>,
) {
  const docs: Doc[] = Object.entries(modules).map(([path, mod]) => {
    const slug = path
      .replace(root, "")
      .replace(/\.mdx$/, "")
      .replace(/\/index$/, "");
    return {
      slug,
      title: mod.frontmatter?.title ?? titleize(slug.split("/").pop() ?? slug),
      description: mod.frontmatter?.description,
      order: mod.frontmatter?.order,
      Component: mod.default,
    };
  });

  const sectionKeys = Object.keys(sectionTitles);

  function rank(doc: Pick<Doc, "slug" | "order">): number {
    if (!doc.slug.includes("/")) return -1;
    if (doc.order !== undefined) return doc.order;
    if (doc.slug.endsWith("/introduction")) return 0;
    return Number.MAX_SAFE_INTEGER;
  }

  function getDocBySlug(slug: string): Doc | undefined {
    return docs.find((doc) => doc.slug === slug);
  }

  function getNavigation(): NavSection[] {
    const grouped = new Map<string, NavItem[]>();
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
        title: sectionTitles[section] ?? titleize(section),
        items: items.sort(
          (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title),
        ),
      }));
  }

  function getAdjacentDocs(slug: string): {
    previous?: NavItem;
    next?: NavItem;
  } {
    const flat = getNavigation().flatMap((section) => section.items);
    const index = flat.findIndex((item) => item.slug === slug);
    if (index === -1) return {};
    return { previous: flat[index - 1], next: flat[index + 1] };
  }

  function getSectionTitle(slug: string): string {
    const [section] = slug.split("/");
    return sectionTitles[section] ?? titleize(section);
  }

  return { getDocBySlug, getNavigation, getAdjacentDocs, getSectionTitle };
}

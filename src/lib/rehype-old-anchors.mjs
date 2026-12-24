/**
 * Keeps links to a renamed heading working. The page lists them in its
 * frontmatter, old id first:
 *
 *   oldAnchors:
 *     stack-list: list-stacks
 *
 * Each old id goes on an empty span inside the new heading. Must run after
 * rehype-slug.
 */
export function rehypeOldAnchors() {
  return function transform(tree, file) {
    const { oldAnchors } = file.data.astro?.frontmatter ?? {};
    for (const [oldId, id] of Object.entries(oldAnchors ?? {})) {
      const heading = tree.children.find((node) => node.properties?.id === id);
      if (!heading) {
        throw new Error(`oldAnchors: no heading "#${id}" in ${file.path}`);
      }
      heading.children.unshift({
        type: "element",
        tagName: "span",
        properties: {
          id: oldId,
          // An h2 has 2.5rem of padding above its text, where the span sits.
          className: [heading.tagName === "h2" ? "scroll-mt-34" : "scroll-mt-24"],
        },
        children: [],
      });
    }
  };
}

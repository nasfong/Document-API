export const OPERATIONS = ["Mutation", "Query", "Subscription"];

/** The text of an element that holds nothing but text, else undefined. */
function onlyText(node) {
  const [child] = node.children;
  return node.children.length === 1 && child.type === "text"
    ? child.value.trim()
    : undefined;
}

function addClass(node, name) {
  node.properties.className = [node.properties.className ?? [], name].flat();
}

/**
 * Adds classes that tailwind.css colours on API pages, so the MDX stays plain:
 * `docs-op docs-op-mutation` on the bold word of a `**Mutation** · ...` line,
 * and `docs-required` on a table cell that says exactly "Yes".
 */
export function rehypeApiLabels() {
  return function visit(node) {
    if (node.type === "element" && node.tagName === "p") {
      const first = node.children[0];
      if (first?.type === "element" && first.tagName === "strong") {
        const word = onlyText(first);
        if (OPERATIONS.includes(word)) {
          addClass(first, "docs-op");
          addClass(first, `docs-op-${word.toLowerCase()}`);
        }
      }
    } else if (
      node.type === "element" &&
      node.tagName === "td" &&
      onlyText(node) === "Yes"
    ) {
      addClass(node, "docs-required");
    }
    // A plain function, not `.forEach(visit)`: a plugin must return nothing.
    for (const child of node.children ?? []) visit(child);
  };
}

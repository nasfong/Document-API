import type { Element, ElementContent, Root } from "hast";
import type { ReactNode } from "react";
import rehypeHighlight from "rehype-highlight";
import type { VFile } from "vfile";

function toReact(node: ElementContent, index: number): ReactNode {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return null;
  const names = node.properties.className as string[] | undefined;
  return (
    <span key={index} className={names?.join(" ")}>
      {node.children.map(toReact)}
    </span>
  );
}

/** A <code> element coloured like the ones in MDX, for use in CodeBlock. */
export function HighlightedCode({
  language,
  text,
}: {
  language: string;
  text: string;
}) {
  const code: Element = {
    type: "element",
    tagName: "code",
    properties: { className: [`language-${language}`] },
    children: [{ type: "text", value: text }],
  };
  const tree: Root = {
    type: "root",
    children: [
      { type: "element", tagName: "pre", properties: {}, children: [code] },
    ],
  };
  rehypeHighlight()(tree, undefined as unknown as VFile);
  return (
    <code className={`hljs language-${language}`}>
      {code.children.map(toReact)}
    </code>
  );
}

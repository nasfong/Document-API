import CodeBlock from "./CodeBlock.astro";
import CodeTabs from "./CodeTabs.astro";
import Note from "./Note.astro";
import OperationBar from "./OperationBar.astro";
import OrderedList from "./OrderedList.astro";
import Screenshot from "./Screenshot.astro";
import Table from "./Table.astro";
import VideoGuide from "./VideoGuide.astro";
import Warning from "./Warning.astro";

/** What MDX pages can use without importing, plus replacements for plain
 *  Markdown elements. */
export const mdxComponents = {
  ol: OrderedList,
  pre: CodeBlock,
  table: Table,
  Note,
  Warning,
  // User-guide components (content/guide).
  Screenshot,
  VideoGuide,
  // Inserted by lib/rehype-operation-layout.mjs, not written in MDX.
  CodeTabs,
  OperationBar,
};

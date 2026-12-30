import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";

import { rehypeApiLabels } from "./src/lib/rehype-api-labels.mjs";
import { rehypeOldAnchors } from "./src/lib/rehype-old-anchors.mjs";
import { rehypeOperationLayout } from "./src/lib/rehype-operation-layout.mjs";

/** Service Docs V2, a trial written from the testing gateway's schema. Never
 *  built: published pages must not mention that gateway. */
const docsV2Trial = {
  name: "docs-v2-trial",
  hooks: {
    "astro:config:setup": ({ command, injectRoute }) => {
      if (command !== "dev") return;
      // Read by src/labs/schema-loader.ts.
      process.env.DOCS_V2 = "1";
      injectRoute({
        pattern: "/docs-v2",
        entrypoint: "./src/labs/docs-v2-index.astro",
      });
      injectRoute({
        pattern: "/docs-v2/[...slug]",
        entrypoint: "./src/labs/docs-v2-page.astro",
      });
    },
  },
};

/** Service Docs V3: V1's guides with V2's operations. Dev server only too: it
 *  reads the same schema. Needs docsV2Trial, whose grouping it uses. */
const docsV3Trial = {
  name: "docs-v3-trial",
  hooks: {
    "astro:config:setup": ({ command, injectRoute }) => {
      if (command !== "dev") return;
      for (const [pattern, file] of [
        ["/docs-v3", "index"],
        ["/docs-v3/guides/[slug]", "guide"],
        ["/docs-v3/reference", "reference"],
        ["/docs-v3/reference/[type]/[name]", "operation-page"],
      ]) {
        injectRoute({ pattern, entrypoint: `./src/labs/v3/${file}.astro` });
      }
    },
  },
};

export default defineConfig({
  // Every page is prerendered to a static HTML file: /docs/storage is
  // dist/docs/storage.html, so URLs have no trailing slash.
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  server: { port: 5173 },
  // Fetch the next page on hover so it swaps in without a wait. The section
  // tabs opt into fetching on page load (see DocsTabs.tsx).
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  redirects: {
    "/": "/docs",
    "/guide": "/guide/en",
    "/guide/legacy": "/guide/legacy/en",
  },
  integrations: [react(), mdx(), docsV2Trial, docsV3Trial],
  markdown: {
    // rehype-highlight below does the highlighting; Shiki would restyle it.
    syntaxHighlight: false,
    processor: unified({
      // On by default in Astro. It would rewrite quotes and dashes.
      smartypants: false,
      rehypePlugins: [
        // Heading ids, so in-page links like [text](#create-stack) resolve.
        rehypeSlug,
        // Anchor link revealed on hover; styled in tailwind.css.
        [
          rehypeAutolinkHeadings,
          {
            behavior: "append",
            properties: {
              className: "heading-anchor",
              ariaHidden: "true",
              tabIndex: -1,
            },
          },
        ],
        // Links to renamed headings, from `oldAnchors` in the frontmatter.
        rehypeOldAnchors,
        // API operations: arguments beside tabbed code samples.
        rehypeOperationLayout,
        // Classes for the operation badges and "required" cells.
        rehypeApiLabels,
        // Build-time syntax highlighting: emits .hljs-* classes, no runtime JS.
        [rehypeHighlight, { detect: false }],
      ],
    }),
  },
  vite: { plugins: [tailwindcss()] },
});

import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import { defineConfig } from "vite";

export default defineConfig({
  // Vite 8 resolves tsconfig `paths` (our `~/*` alias) natively — this
  // replaces the vite-tsconfig-paths plugin.
  resolve: { tsconfigPaths: true },
  plugins: [
    // MDX must run before React Router so that .mdx files are already JSX by
    // the time the framework plugin processes them.
    mdx({
      remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm],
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
              ariaHidden: true,
              tabIndex: -1,
            },
          },
        ],
        // Build-time syntax highlighting — emits .hljs-* classes, no runtime JS.
        [rehypeHighlight, { detect: false, ignoreMissing: true }],
      ],
    }),
    reactRouter(),
    // Tailwind v4 runs as a Vite plugin; there is no postcss.config.js and no
    // tailwind.config.ts — theme and content detection live in tailwind.css.
    tailwindcss(),
  ],
});

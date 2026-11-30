# Cloud Service Docs

Documentation site built with React Router 8 (framework mode), Vite 8,
TypeScript, MDX and Tailwind CSS.

Requires **Node 22.22 or newer** — React Router 8 will not run on Node 20.
Content lives as static MDX files in `content/docs` — there is no database,
CMS or API behind it.

## Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm start        # serve the production build
npm run typecheck
```

## Adding a documentation page

1. Create an MDX file under `content/docs/<section>/<page>.mdx`.
2. Add frontmatter:

   ```mdx
   ---
   title: Upload Files
   description: Upload files to Cloud Storage
   order: 2
   ---
   ```

3. That's it — the page and its sidebar entry appear automatically.

The file path maps directly to the URL, and an `index.mdx` is the section's
landing page:

| File                                     | URL                           |
| ---------------------------------------- | ----------------------------- |
| `content/docs/run-app/index.mdx`         | `/docs/run-app`               |
| `content/docs/run-app/stack.mdx`         | `/docs/run-app/stack`         |
| `content/docs/storage/upload-files.mdx`  | `/docs/storage/upload-files`  |

Sidebar sections come from the directory names. To control their order or
display name, edit `SECTION_TITLES` in [`app/lib/docs.ts`](app/lib/docs.ts).

Within a section the order is: the `index.mdx` landing page, then pages with an
explicit `order` (ascending), then `introduction`, then everything else
alphabetically.

### Heading levels

On a reference page, use `##` for each operation and `###` for the
Arguments / Variables / Request / Response blocks beneath it. The right-hand
"On this page" list is built from `##` headings only, so operations show up
there and their repeated sub-sections do not.

## MDX

Standard Markdown works: headings, lists, links, tables, blockquotes, inline
code and fenced code blocks. One custom component is available:

```mdx
<Note>Make sure the bucket already exists.</Note>
```

Add more components in
[`app/components/docs/mdx-components.tsx`](app/components/docs/mdx-components.tsx).
# Document-API

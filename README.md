# Cloud+ Docs

The Cloud+ documentation site, built with Astro 7, MDX, Tailwind CSS 4 and
React islands (shadcn/ui).

Every page is built to a static HTML file. There is no server code, database
or CMS.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm start          # serve dist/ on http://localhost:3000
npm run typecheck
```

Requires Node 22.22 or newer. Astro is pinned to 7.4.1 because later releases
need Node 22.23.4; after upgrading Node, update `astro` and `@astrojs/*`
together.

## Content

| Files                                   | URL                          |
| --------------------------------------- | ---------------------------- |
| `content/docs/run-app/index.mdx`        | `/docs/run-app`              |
| `content/docs/run-app/stack.mdx`        | `/docs/run-app/stack`        |
| `content/guide/en/storage/index.mdx`    | `/guide/en/storage`          |
| `content/guide-legacy/km/cms/index.mdx` | `/guide/legacy/km/cms`       |

Add an `.mdx` file with this frontmatter and it appears in the sidebar, the
search and the previous/next links:

```mdx
---
title: Upload Files
description: Upload files to Cloud Storage
order: 2
---
```

- **Order in a section:** `index.mdx`, then `order` (ascending), then
  `introduction`, then alphabetical.
- **Section names and order:** `SECTION_TITLES` in `src/lib/docs.ts` and
  `src/lib/guide.ts`.
- **Hidden sections:** the `!` patterns in `src/content.config.ts`. API docs
  `account`, and `vps` everywhere, are hidden now.
- **Headings:** use `##` for each operation or topic. "On this page" lists
  `##` headings only.
- **Components in MDX, no import needed:** `<Note>`, `<Warning>`,
  `<Screenshot>` and `<VideoGuide>`.

## Code layout

| Path                         | What it holds                                         |
| ---------------------------- | ----------------------------------------------------- |
| `src/content.config.ts`      | The three collections: `docs`, `guide`, `guideLegacy` |
| `src/lib/navigation.ts`      | Sidebar order and previous/next links                 |
| `src/lib/i18n.ts`            | English and Khmer interface text                      |
| `src/layouts/`               | `<head>`, header, sidebar and mobile menu             |
| `src/components/docs/`       | Article, search, table of contents, switches          |
| `src/components/mdx/`        | Components used inside MDX                            |
| `src/components/ui/`         | shadcn/ui, copied in by its CLI                       |
| `src/tailwind.css`           | Colours, typography, syntax highlighting              |

Things to know before changing the code:

- **Islands don't share React context.** Pass `locale` as a prop. Components
  inside MDX read `Astro.locals.locale`, which `DocArticle.astro` sets.
- **An island adds a wrapper element.** Selectors such as
  `.docs-guide > ol > li > figure` need the element itself to be a direct
  child, so `Screenshot.astro` keeps the `<figure>` outside its island.
- **Keep `smartypants: false`** in `astro.config.mjs`. Astro turns it on by
  default and it rewrites quotes and dashes in the content.
- **UI libraries are pinned** so the design doesn't shift by accident. Upgrade
  them on purpose, and check the pages after.

## Docker

```bash
make build     # build the image
make run       # http://localhost:3000
make release   # build and push to Docker Hub
```

nginx serves the static files on port 3000; see `nginx.conf`.

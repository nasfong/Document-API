# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A documentation site for Sabay Cloud Service APIs. Content is static MDX in the
repo — there is deliberately **no database, CMS, auth, or content API**. Pages
are written by hand and committed.

## Commands

```bash
npm run dev        # dev server, http://localhost:5173
npm run build      # production build
npm start          # serve ./build/server/index.js
npm run typecheck  # react-router typegen && tsc
```

There is no test runner and no linter configured. `npm run typecheck` plus
`npm run build` is the full check.

**Requires Node >= 22.22** (React Router 8 refuses older). If `npm run dev`
prints `Oops, Node vXX detected`, the shell's `node` and npm's `node` disagree —
check with `npm exec -- node -v`, not `node -v`.

## Stack

React Router 8 (framework mode, the successor to Remix v2) · Vite 8 · React 19 ·
MDX · Tailwind 3 + `@tailwindcss/typography`.

Migrated from Remix v2 — if you find `@remix-run/*` imports in `app/`, they are
stale. Everything comes from `react-router` now (it merges what used to be
`@remix-run/node` and `@remix-run/react`). `@remix-run/*` entries in
`package-lock.json` are React Router's own transitive deps; leave them.

## Architecture

### MDX is bundled, not read at runtime

[app/lib/docs.ts](app/lib/docs.ts) is the core of the site. It uses Vite's
`import.meta.glob(..., { eager: true })` to pull every `content/docs/**/*.mdx`
into the bundle at build time. There is no filesystem access, no glob/gray-matter
dependency, and no runtime parsing.

Consequences worth knowing before editing it:

- **It is intentionally not `docs.server.ts`.** Each MDX file compiles to a React
  component that must render on the server *and* hydrate in the browser, so the
  registry has to be importable from both. `getDocBySlug` is only ever called
  from loaders, but the module itself cannot be server-only.
- A loader cannot return a component. So [app/routes/docs.$.tsx](app/routes/docs.$.tsx)
  calls `getDocBySlug` **twice**: once in the loader (to 404 and supply meta) and
  once in the component (to get `Component`). The `!` in the component is safe
  because the loader already threw for unknown slugs.

### URL → file mapping

`docs.$.tsx` is a splat route (`$`, not `$slug`) because slugs contain slashes.

| File | URL |
| --- | --- |
| `content/docs/run-app/index.mdx` | `/docs/run-app` |
| `content/docs/run-app/stack.mdx` | `/docs/run-app/stack` |

`index.mdx` is a section landing page — `pathToSlug` strips the trailing
`/index`.

### Sidebar generation

Derived from the directory tree, never hardcoded per page. Within a section the
order is: `index.mdx` landing page → explicit `order` frontmatter (ascending) →
`introduction` → alphabetical. Section display names and section ordering come
from `SECTION_TITLES` in [app/lib/docs.ts](app/lib/docs.ts); a directory missing
from that map still appears, at the end.

`NavLink` needs `end` — without it a section landing page prefix-matches all its
children and two items highlight at once.

### Heading levels drive the page

On a reference page use `##` per API operation and `###` for the
Arguments / Variables / Request / Response blocks. This is not cosmetic:
[TableOfContents.tsx](app/components/docs/TableOfContents.tsx) builds the
"On this page" list from `h2` only, so operations appear and their repeating
sub-sections do not.

Two non-obvious things in that component:
- The effect keys on `useLocation().pathname`. All doc pages share one route
  component, so React reuses the instance across navigation; with `[]` deps the
  list would keep showing the previous page's headings.
- It reads headings from the DOM rather than threading them through a loader.

### In-page anchors bypass history

Never render a bare `<a href="#...">` in docs UI. Remix/React Router's
`<ScrollRestoration>` sets `history.scrollRestoration = "manual"`; a hash-link
click fires `popstate`, the router treats it as navigation, and restores the
saved scroll position — undoing the browser's jump. Symptom: the anchor only
works on the first click after landing on a page.

Route hash clicks through [app/lib/scroll-to-hash.ts](app/lib/scroll-to-hash.ts),
which scrolls directly and uses `replaceState`. It is already wired into the TOC
and into the `a` override in
[mdx-components.tsx](app/components/docs/mdx-components.tsx) — the latter also
covers the `#` anchors rehype adds to every heading.

### Styling

Custom CSS in [app/tailwind.css](app/tailwind.css) sits **outside** `@layer`
deliberately. Tailwind tree-shakes `@layer` rules whose class names it cannot
find in the content globs, and `hljs-*` / `heading-anchor` only exist in HTML
generated from MDX at build time. Moving them into `@layer` silently deletes
the syntax theme.

Article-level typography lives in the `className` on `docs.$.tsx`. Note that
chained variants like `prose-pre:code:bg-transparent` do **not** compile — use a
plain `.docs-prose pre code` rule in the stylesheet instead.

Syntax highlighting, heading ids and heading anchors are all build-time rehype
plugins configured in [vite.config.ts](vite.config.ts); no highlighting JS ships
to the client.

## Writing documentation content

Source material is exported from Notion and is often internally inconsistent.
The standing rules, from the repo owner:

- **Never invent** API fields, types, enums, endpoints, arguments, response
  fields, or auth behavior. The source document is the only truth.
- **Do fix** formatting: broken JSON from doc formatting, `<aside>` tags,
  inconsistent code fences (Notion labels JSON responses as ```graphql),
  markdown bleed like `C**ontainer_stop**`, spelling, duplicated blocks.
- **Never silently reconcile** a contradiction. Show both forms and flag the
  difference in a `<Note>` or `<Warning>`. Existing examples: `resource` vs
  `resources`, `name` vs `bucketName`, and the gateway host differing between
  the Run-App and Storage sources (`cloud-gateway` vs `cloudgateway`).
- **Never publish real credentials.** `storage/credentials.mdx` has placeholder
  keys; the source document's values were redacted.

Per-operation structure, used consistently:

```mdx
## Create Stack

**Mutation** · `s3_createBucket`

Short description.

### Arguments
### `input`        ← nested objects get their own table
### Variables
### Request
### Response
```

Only two MDX components exist, `<Note>` and `<Warning>`. Keep it that way unless
there's a real need.

## Constraints

Explicitly out of scope: database, admin dashboard, CMS, authentication, user
permissions, draft/publish workflow, version history, rollback, a backend API,
and OpenAPI generation.

`getting-started/introduction.mdx` and `database/introduction.mdx` are still
placeholder content with invented examples, awaiting real source documents.

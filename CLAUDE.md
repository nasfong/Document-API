# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A documentation site for Cloud+ Service APIs. Content is static MDX in the
repo — there is deliberately **no database, CMS, auth, or content API**. Pages
are written by hand and committed.

## Git: don't stage or commit until told

Never run `git add` or `git commit` until the repo owner explicitly says to
(repo owner's request, 2026-12-23). This also covers `git push`, merging and
opening pull requests, and it applies to subagents too.

- Leave finished work unstaged in the working tree, and list the changed files.
- Approval of a plan, or a finished task, is not permission to commit.
- A request to commit covers that one commit, not later ones.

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
MDX · Tailwind 4 + `@tailwindcss/typography` · shadcn/ui (new-york, Radix).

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

**Tailwind 4, configured in CSS.** There is no `tailwind.config.ts` and no
`postcss.config.js` — the plugin runs from [vite.config.ts](vite.config.ts) and
the theme lives in [app/tailwind.css](app/tailwind.css). Two consequences:

- Content detection is automatic for the module graph, but MDX is invisible to
  it, so `@source "../content/**/*.mdx"` is load-bearing. Remove it and every
  class used only in MDX-generated HTML disappears.
- `darkMode: "class"` no longer exists as an option; `@custom-variant dark`
  declares it instead.

Custom CSS in that file sits **outside** `@layer` deliberately. Tailwind
tree-shakes `@layer` rules whose class names it cannot find in the scanned
sources, and `hljs-*` / `heading-anchor` only exist in HTML generated from MDX
at build time. Moving them into `@layer` silently deletes the syntax theme.

**Colors are semantic tokens, not palette steps.** Use `bg-background`,
`text-muted-foreground`, `border-border`, `text-primary` — each reads a CSS
variable defined twice in `tailwind.css`, once on `:root` and once on `.dark`.
Hardcoding `slate-600` breaks dark mode. The deliberate exception is the code
block: `.hljs-*` and `prose-pre:*` stay raw palette steps because blocks are
dark in both themes. In dark mode the `--code-*` tokens replace them, under
"Dark mode article colours" in `tailwind.css`. Those tokens and `--warning*`
exist only on `.dark`, so use them only with a `dark:` variant.

Article-level typography lives in the `PROSE` constant in `docs.$.tsx`. Note
that chained variants like `prose-pre:code:bg-transparent` do **not** compile —
use a plain `.docs-prose pre code` rule in the stylesheet instead.

Every fenced block renders through
[CodeBlock.tsx](app/components/docs/CodeBlock.tsx) (the `pre` override in
`mdx-components.tsx`): a header row with the language badge and a Copy button,
then the code. `<code>` is the scroll container, not `<pre>`, so the header
stays put when a long line scrolls. Don't float the button over the code: it
permanently hid the end of a long first line. A new fence language gets its
badge text in `LANGUAGE_LABELS`; unlisted ones show uppercased. Copy falls
back to `execCommand` because the clipboard API is missing on plain-http hosts.

### shadcn/ui

Components are vendored into [app/components/ui/](app/components/ui/) by the
CLI (`npx shadcn@latest add <name>`), configured by
[components.json](components.json). They are project source, not a dependency —
edit them freely. Only components actually used are kept; don't add speculatively.

`cn` comes from the [`cn`](https://github.com/shadcn-ui/cn) package, re-exported
by [app/lib/utils.ts](app/lib/utils.ts). It replaces `clsx` + `tailwind-merge`,
and it **requires Tailwind 4** — on Tailwind 3 its merge tables resolve some
conflicts wrong, which is why the v4 upgrade came first.

Theme switching is [app/components/theme-provider.tsx](app/components/theme-provider.tsx).
`themeScript` is inlined in `<head>` in `root.tsx` and sets `.dark` before first
paint; without it the page renders light and flips on hydration. That script
mutates `<html>`, which is why `root.tsx` needs `suppressHydrationWarning` and
why `ThemeProvider` must start at `"system"` on the server.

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
  `resources`, `name` vs `bucketName`, and the gateway host spelling
  (`cloud-gateway` vs `cloudgateway`) in `storage/index.mdx`.
- **Never publish real credentials.** `storage/credentials.mdx` has placeholder
  keys; the source document's values were redacted.

### Checking against the live schema

The APIs are served by one GraphQL gateway:
`https://cloud-gateway.sabay.com/graphql` (Apollo Server). When documenting an
operation, check its names and types against the gateway instead of relying only
on the Notion export.

**Get the schema from the testing gateway.**
`https://cloud-gateway.testing.sabay.com/graphql` has introspection enabled and
returns the full schema in a single `__schema` query, with no auth needed.
Use it first. It has names and types but **no descriptions**, so descriptions
still come only from a source document. Testing can differ from production.

Introspection is **disabled on production** (`__schema` / `__type` return
`INTROSPECTION_DISABLED`). For a one-off check that a name or type matches
production, send a single validation-error request. Don't script bulk probing
of production to rebuild the schema; use the testing gateway for that.

Save the introspection result to the scratchpad and filter it by prefix (`db_`,
`s3_`, `invoice_`, ...). Walk from each root field's arguments and return type
to collect every input, object and enum type it reaches.

Rules:

- **Only ever send `__schema` / `__typename` queries or requests that fail
  validation.** Never send a real query or mutation to either gateway. A valid
  mutation creates, deletes or stops real resources. Never attach credentials.
- **The schema outranks the source for names and types, not for behavior.** If
  the Notion export and the gateway disagree (field name, nullability, `!`,
  argument name), document what the gateway accepts and flag the difference in a
  `<Note>`. Don't reconcile it silently. Descriptions, semantics and auth
  behavior still come only from the source document. The schema doesn't give
  you permission to invent prose around a field the source never mentions.
- This host is `cloud-gateway`. An earlier Storage source spelled it
  `cloudgateway`; the verified source settles it as `cloud-gateway` (checked
  against the frontend and the schema), and the `<Note>` in
  `storage/index.mdx` records the old spelling. Use `cloud-gateway` everywhere.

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

`getting-started/introduction.mdx` summarizes what each service can do, using
only operations already documented in the section pages, with links to their
anchors. When you add or rename an operation page, update its entry there too.

The `database/` section was built from the testing gateway's introspected
schema (2026-09-23). There's no source document, so its tables have no
Description column, its sample responses are generated from the schema (each
value is the field's type, not real data), and auth is marked
"not yet documented".

When an operation has no real sample response, generate one from the testing
schema using the page's own Request selection, with type names as values
(`"ID!"`, `"String"`), and say so above the block. Don't make up realistic
values.

**Published pages never mention the testing environment** (repo owner's
request, 2026-11-30): no testing URLs, no "try it on testing first" tips, and
no "checked against the testing gateway schema" or commit-hash provenance
notes. Use testing for your own checks only. When a note has to cite the
schema (a field that doesn't exist, an enum member), write "the gateway
schema". A sample-response note says only "Sample responses show each field's
type, not real data."

**Published pages never point into frontend source code** (repo owner's
request, 2026-11-30). Readers can't open those repos. Don't write file paths
(`src/...`), console routes (`/dashboard/...`), project names
(`app.web.cloud.sabay.com`), commit hashes, or hook, function and constant
names (`useStackActionRecieved`, `createApolloErrorHandler`, `DB_ENGINES`).
Describe the behavior instead and name the console: **the Cloud+ console**
(app.web.cloud.sabay.com) or **the Stream console**
(app.web.livestream-console.sabay.com). Reading the source to learn the
behavior is still fine. Shared types and enums live in `database/types.mdx`. The
section has no `index.mdx`, so link to `/docs/database/introduction`, not
`/docs/database`.

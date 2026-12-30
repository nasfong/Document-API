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
npm run build      # static site in dist/
npm start          # serve dist/ on http://localhost:3000
npm run typecheck  # astro check
```

There is no test runner and no linter configured. `npm run typecheck` plus
`npm run build` is the full check.

**Requires Node >= 22.22.** Astro is pinned to 7.4.1 and `@astrojs/*` to
matching versions, because later releases need Node 22.23.4. Upgrade Node
first, then those packages together.

## Stack

Astro 7 (static output) · MDX · React 19 islands · Tailwind 4 +
`@tailwindcss/typography` · shadcn/ui (new-york, Radix).

Migrated from React Router 8 on 2026-12-23; commit `5d634b6` is the last one
with the old app. `radix-ui`, `lucide-react`, `tailwindcss` and
`tw-animate-css` are pinned to the versions it used, so the design stayed the
same. Upgrade them on purpose and check the pages after.

## Architecture

### Every page is a static file

There is no server code. [src/content.config.ts](src/content.config.ts)
defines two collections, `docs` and `guide`, and
[src/lib/navigation.ts](src/lib/navigation.ts) turns their entries into the
sidebar, search and prev/next links. The pages in `src/pages/` list every URL
in `getStaticPaths`.

`getStaticPaths` runs in its own scope: it can use imports, but not constants
declared in the same frontmatter.

### URL → file mapping

| File | URL |
| --- | --- |
| `content/docs/run-app/index.mdx` | `/docs/run-app` |
| `content/docs/run-app/stack.mdx` | `/docs/run-app/stack` |
| `content/guide/en/storage/index.mdx` | `/guide/en/storage` |

`index.mdx` is a section landing page — `generateId` in `content.config.ts`
strips the trailing `/index`. URLs have no trailing slash (`build.format:
"file"`), and [nginx.conf](nginx.conf) maps `/docs/storage` to
`docs/storage.html`.

`!` patterns in `content.config.ts` close a section: the MDX stays in the repo
but isn't built. API docs `account`, and `vps` everywhere, are closed now.

### Sidebar generation

Derived from the directory tree, never hardcoded per page. Within a section the
order is: `index.mdx` landing page → explicit `order` frontmatter (ascending) →
`introduction` → alphabetical. Section display names and section ordering come
from `SECTION_TITLES` in [src/lib/docs.ts](src/lib/docs.ts) and
[src/lib/guide.ts](src/lib/guide.ts); a directory missing from that map still
appears, at the end.

The open API page also lists its operations in the sidebar, and search finds
every operation by title or GraphQL name. Both come from
`rehype-operation-layout.mjs` through `getDocs()`, so nothing is listed by hand.

- **Name operations verb first**: "List Stacks", "Get Stack", "Delete Stack",
  not "Stack List" or "Stack Information". Use List, Get, Create, Update, Set
  and Delete the same way in every section.
- **Titles are unique**: "Storage Overview" with `sidebarTitle: Overview`.
- **Renaming a heading** changes its link. Update the links to it, and add the
  old id to `oldAnchors` in the page's frontmatter so shared links still work.
- `sidebarOperations: false` is for a walkthrough, whose operations are steps.
- **One page per resource**, with everything done to it, usage included: Rooms,
  Recordings, Stacks. Don't make a page for a single operation. A type goes on
  the page that uses it. A service with one resource (CMS, Streaming) is a
  single `index.mdx` with `sidebarTitle: Overview & Operations`.
- **Moving or splitting a page**: leave a small page at the old URL that renders
  [MovedPage.astro](src/components/docs/MovedPage.astro), like
  [live-streaming.astro](src/pages/docs/streaming/live-streaming.astro).

### Heading levels drive the page

On a reference page use `##` per API operation and `###` for the
Arguments / Variables / Request / Response blocks. This is not cosmetic:
[DocArticle.astro](src/components/docs/DocArticle.astro) builds the
"On this page" list from `h2` only, so operations appear and their repeating
sub-sections do not.

### Page width

The header and the page share one container, `max-w-384` (1536px), set twice in
[DocsLayout.astro](src/layouts/DocsLayout.astro). Change both together. The
article fills the space beside the sidebar; [tailwind.css](src/tailwind.css)
limits only text lines, steps, screenshots and videos. "On this page" shows
from 1536px up, because on a laptop it squeezed the article.

### Operation layout

Every API page with a `**Mutation** · `name`` line right under a heading shows
the arguments beside tabbed code samples, and a contents list at the top
instead of the "On this page" column.
[rehype-operation-layout.mjs](src/lib/rehype-operation-layout.mjs) rearranges
the standard per-operation structure at build time, so the MDX stays plain.
Operations can sit at `##` (parts at `###`) or at `###` (parts at `####`).

- The first code block under Request, Variables, Response and Event payload
  becomes a tab. A sentence right above it that ends in ":" or says "sample" or
  "below" moves with it; other text stays on the left.
- Tables that start with Name or Field and have a Type column become rows. So
  do Header and Value tables. Other tables stay tables.
- The cURL and JavaScript tabs are generated from the page's Request and
  Variables, with the URL and headers every section documents. An operation's
  own `### Headers` table overrides the headers. A query whose required
  variables aren't shown gets no such tabs; add a Variables block to get them.
- There is no "Try it" button on purpose: mutations change real resources.
- `CodeTabs` and `OperationBar` are inserted by the plugin. Don't write them in
  MDX.
- Don't run a build while the dev server is restarting (after a config edit):
  they share Vite's cache, and the dev site then loses its islands. Deleting
  `node_modules/.vite/deps` and restarting fixes it.

### One version of each

The API docs and the user guide each have one version and no version switch
(repo owner's request, 2026-12-30). The schema-generated trials, Service Docs
V2 (`/docs-v2`) and V3 (`/docs-v3`), and the v1 user guide for the old
dashboard (`/guide/legacy`) were removed; their code is in commit `bc17f7b`.
[nginx.conf](nginx.conf) sends old `/guide/legacy/...` links to the same page
of the current guide.

The API docs get an invisible copy of the guide's language switch in the
header, so search and the theme button sit in the same place in both sections.
Keep the two headers the same width when adding to either.

### Islands

Most components render to plain HTML. Only search, the theme button, the
mobile menu, the sidebar, the table of contents and screenshot zoom ship React, through a `client:*` directive in the `.astro` file that uses
them.

- **Islands don't share React context.** Pass `locale` as a prop. Components
  used inside MDX read `Astro.locals.locale`, which `DocArticle.astro` sets.
- **An island adds a wrapper element.** Selectors such as
  `.docs-guide > ol > li > figure` need the element itself to be a direct
  child, so `Screenshot.astro` keeps the `<figure>` outside its island.
- **The sidebar must be an island, and persisted.** Radix only enables
  scrolling in the browser. `transition:persist` keeps the sidebar, search and
  theme button running across page changes; without it they flicker.
- **Page changes don't reload the document.** Links are plain `<a>`, but
  Astro's `<ClientRouter>` swaps the page in place; full loads made it flicker.
  The script in [BaseLayout.astro](src/layouts/BaseLayout.astro) carries the
  theme and sidebar scroll position across. A `<script>` therefore runs once,
  not once per page: listen on `document`, or on `astro:page-load`.

### Styling

**Tailwind 4, configured in CSS.** There is no `tailwind.config.ts` and no
`postcss.config.js` — the plugin runs from [astro.config.mjs](astro.config.mjs)
and the theme lives in [src/tailwind.css](src/tailwind.css). Two consequences:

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
Hardcoding `slate-600` breaks dark mode. Code blocks are dark in both themes,
but each theme has its own `--code*` shades. The light palette follows the ABA
PayWay developer docs (developer.payway.com.kh), at the repo owner's request
(2026-12-23), not the design file, whose light colours they rejected. Two
exceptions: the primary blue is Cloud+'s own, and the dark palette stays as it
is. Light mode also has a corner glow (`--page-glow`) and coloured labels for
operation types and required fields. Their classes come from
[rehype-api-labels.mjs](src/lib/rehype-api-labels.mjs), so write plain
`**Mutation** ·` and `Yes` in the MDX.

**Fonts are self-hosted** through `@fontsource-variable/*`, pinned: Geist for
text and Geist Mono for code, as on PayWay (repo owner's request, 2026-12-24),
and Kantumruy Pro for Khmer. Headings are medium weight, not bold. Both stacks are
`--font-sans` and `--font-mono` in `tailwind.css`. Don't add a `:lang(km)`
`font-family` rule: it also overrides the code font on Khmer pages.
`BaseLayout.astro` preloads the two Latin files by name, so change it together
with the font.

Article-level typography lives in the `PROSE` constant in `DocArticle.astro`.
Note that chained variants like `prose-pre:code:bg-transparent` do **not**
compile — use a plain `.docs-prose pre code` rule in the stylesheet instead.

Every fenced block renders through
[CodeBlock.astro](src/components/mdx/CodeBlock.astro) (the `pre` override in
`src/components/mdx/index.ts`): a header row with the language badge and a Copy
button, then the code. `<code>` is the scroll container, not `<pre>`, so the
header stays put when a long line scrolls. Don't float the button over the
code: it permanently hid the end of a long first line. A new fence language
gets its badge text in `LANGUAGE_LABELS`; unlisted ones show uppercased. Copy
falls back to `execCommand` because the clipboard API is missing on plain-http
hosts.

### shadcn/ui

Components are vendored into [src/components/ui/](src/components/ui/) by the
CLI (`npx shadcn@latest add <name>`), configured by
[components.json](components.json). They are project source, not a dependency —
edit them freely. Only components actually used are kept; don't add speculatively.

`cn` comes from the [`cn`](https://github.com/shadcn-ui/cn) package, re-exported
by [src/lib/utils.ts](src/lib/utils.ts). It replaces `clsx` + `tailwind-merge`,
and it **requires Tailwind 4** — on Tailwind 3 its merge tables resolve some
conflicts wrong.

Theme switching is [src/lib/theme.ts](src/lib/theme.ts). `themeScript` is
inlined in `<head>` by [BaseLayout.astro](src/layouts/BaseLayout.astro) and
sets `.dark` before first paint; without it dark-mode readers see a flash of
the light page on every load.

Syntax highlighting, heading ids and heading anchors are all build-time rehype
plugins configured in [astro.config.mjs](astro.config.mjs); no highlighting JS
ships to the client. Keep `syntaxHighlight: false` and `smartypants: false`
there: Astro's defaults would restyle code blocks and rewrite quotes and
dashes in the content.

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

API pages use only two MDX components, `<Note>` and `<Warning>`; guide pages
also have `<Screenshot>` and `<VideoGuide>`. Keep it that way unless there's a
real need.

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
value is the field's type, not real data). Its auth headers are the same as
every other section's.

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

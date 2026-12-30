import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { schemaLoader } from "./labs/schema-loader";

const schema = z.object({
  title: z.string().optional(),
  /** Shorter title for places that already show the section's name: "Overview"
   *  for "Storage Overview". */
  sidebarTitle: z.string().optional(),
  description: z.string().optional(),
  /** Sidebar position within the section. Lower comes first. */
  order: z.number().optional(),
  /** `false` keeps the page's operations out of the sidebar. For a
   *  walkthrough, where they are steps. */
  sidebarOperations: z.boolean().optional(),
  /** Old heading id -> current one. See lib/rehype-old-anchors.mjs. */
  oldAnchors: z.record(z.string(), z.string()).optional(),
});

/**
 * "storage/upload-files.mdx" -> "storage/upload-files"
 * "run-app/index.mdx"        -> "run-app"
 *
 * An `index.mdx` is the section's landing page.
 */
function generateId({ entry }: { entry: string }): string {
  return entry.replace(/\.mdx$/, "").replace(/\/index$/, "");
}

/**
 * A `!` pattern closes a section: its MDX stays in the repo but isn't built,
 * so it has no sidebar entry or search result and its URLs 404. Delete the
 * pattern to reopen it.
 */

/** Developer API docs, served at /docs. */
const docs = defineCollection({
  loader: glob({
    base: "./content/docs",
    pattern: [
      "**/*.mdx",
      "!account/**",
      // VPS is not launched yet. Delete the next line to publish its pages.
      "!vps/**",
    ],
    generateId,
  }),
  schema,
});

/** Customer user guide, served at /guide/<locale>. Ids start with the locale. */
const guide = defineCollection({
  loader: glob({
    base: "./content/guide",
    pattern: [
      "{en,km}/**/*.mdx",
      // VPS is not launched yet. Delete the next line to publish its pages.
      "!{en,km}/vps/**",
    ],
    generateId,
  }),
  schema,
});

/** The guide for the old dashboard, served at /guide/legacy/<locale>. */
const guideLegacy = defineCollection({
  loader: glob({
    base: "./content/guide-legacy",
    pattern: "{en,km}/**/*.mdx",
    generateId,
  }),
  schema,
});

/** Service Docs V2, a trial at /docs-v2. Empty outside the dev server. */
const docsV2 = defineCollection({ loader: schemaLoader(generateId), schema });

/** The guides of Service Docs V3, a trial at /docs-v3. */
const guidesV3 = defineCollection({
  loader: glob({ base: "./content/docs-v3", pattern: "*.mdx", generateId }),
  schema,
});

export const collections = { docs, guide, guideLegacy, docsV2, guidesV3 };

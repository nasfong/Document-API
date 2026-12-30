import { getCollection, render } from "astro:content";

import { createDocSet, type Operation } from "~/lib/navigation";

/** Order and names of the API docs' sidebar sections, keyed by folder. */
const SECTION_TITLES: Record<string, string> = {
  "getting-started": "Getting Started",
  account: "Profile & Account",
  subscriptions: "Subscriptions",
  storage: "Storage",
  transcoder: "Transcoder",
  streaming: "Streaming",
  "live-streaming": "Live Streaming",
  "run-app": "Run App",
  database: "Database",
  cms: "CMS",
  vps: "VPS",
  media: "Media Upload",
  logs: "Logs",
  campaigns: "Campaigns & Promotions",
};

/** The same for Service Docs V2, whose folders come from
 *  labs/schema-loader.ts. Separate, so V1 can be removed. */
const V2_SECTION_TITLES: Record<string, string> = {
  account: "Profile & Account",
  organizations: "Organizations & Access",
  "api-keys": "API Keys",
  subscriptions: "Subscriptions",
  payments: "Store & Payments",
  storage: "Storage",
  "storage-cache": "Storage Cache",
  "live-streaming": "Live Streaming",
  "run-app": "Run App",
  database: "Database",
  vps: "VPS",
  campaigns: "Campaigns & Promotions",
  mysabay: "MySabay",
};

export const getDocs = () => loadDocs("docs", SECTION_TITLES);
export const getDocsV2 = () => loadDocs("docsV2", V2_SECTION_TITLES);

async function loadDocs(
  collection: "docs" | "docsV2",
  sectionTitles: Record<string, string>,
) {
  const entries = await getCollection(collection);
  // Found by lib/rehype-operation-layout.mjs while the page is compiled.
  const operations = new Map<string, Operation[]>();
  await Promise.all(
    entries.map(async (entry) => {
      const { remarkPluginFrontmatter } = await render(entry);
      if (remarkPluginFrontmatter.operations) {
        operations.set(entry.id, remarkPluginFrontmatter.operations);
      }
    }),
  );
  return createDocSet(entries, sectionTitles, "", operations);
}

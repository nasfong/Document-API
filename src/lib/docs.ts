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

export async function getDocs() {
  const entries = await getCollection("docs");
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
  return createDocSet(entries, SECTION_TITLES, "", operations);
}

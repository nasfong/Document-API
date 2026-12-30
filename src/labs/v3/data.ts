/** What Service Docs V3 shows: guides from content/docs-v3, and operations from
 *  the gateway's schema, grouped as in V2. */
import { getCollection } from "astro:content";

import { fetchSchema, type Schema } from "~/labs/schema";
import { getDocsV2 } from "~/lib/docs";

// The same gateway as labs/schema-loader.ts.
const GATEWAY = "https://cloud-gateway.testing.sabay.com/graphql";

export const BASE = "/docs-v3";

export type NavLink = { title: string; href: string };
export type OperationLink = NavLink & { kind: string; name: string };
export type Service = {
  title: string;
  groups: { title: string; operations: OperationLink[] }[];
};

let cached: { version: string; schema: Promise<Schema> } | undefined;

/** Fetched once, and again when V2's pages change (`s` + Enter in the dev
 *  server's terminal), so the two always match. */
export async function getSchema(): Promise<Schema> {
  const pages = await getCollection("docsV2");
  const version = pages.map((page) => page.digest).join();
  if (cached?.version !== version) {
    cached = { version, schema: fetchSchema(GATEWAY) };
  }
  try {
    return await cached.schema;
  } catch (error) {
    // Try again on the next page load.
    cached = undefined;
    throw error;
  }
}

export async function getGuides(): Promise<NavLink[]> {
  const guides = await getCollection("guidesV3");
  return guides
    .sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0))
    .map(({ id, data }) => ({
      title: data.title ?? id,
      href: `${BASE}/guides/${id}`,
    }));
}

/** V2's sections and pages, with the operations its pages list. */
export async function getServices(): Promise<Service[]> {
  const { docs, sections } = await getDocsV2();
  const bodies = new Map(docs.map((doc) => [doc.slug, doc.entry.body ?? ""]));
  return sections.map((section) => ({
    title: section.title,
    groups: section.items.map((page) => ({
      title: page.title,
      operations: [
        ...bodies
          .get(page.slug)!
          .matchAll(/^## (.+)\n\n\*\*(\w+)\*\* · `(\w+)`/gm),
      ].map(([, title, kind, name]) => ({
        title,
        kind,
        name,
        href: `${BASE}/reference/${kind.toLowerCase()}/${name}`,
      })),
    })),
  }));
}

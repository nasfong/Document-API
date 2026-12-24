import { getCollection } from "astro:content";

import type { GuideVersion } from "~/lib/guide-version";
import type { Locale } from "~/lib/i18n";
import { createDocSet, type DocSet } from "~/lib/navigation";

/**
 * Cloud+ Guideline Docs: the customer-facing user guide, in English and
 * Khmer. Pages live in `content/guide/<locale>/<section>/<page>.mdx` and are
 * served at `/guide/<locale>/...`. The two languages are independent trees:
 * a page may exist in one before the other.
 *
 * Sidebar order and names come from the title maps below; a folder missing
 * from a map still appears, at the end.
 */
const SECTION_TITLES: Record<Locale, Record<string, string>> = {
  en: {
    "getting-started": "Getting Started",
    storage: "Storage",
    streaming: "Streaming",
    "live-stream": "Live Stream",
    transcoder: "Transcoder",
    "run-app": "Run App",
    database: "Database",
    vps: "VPS",
    cms: "CMS",
    dashboard: "Dashboard & Logs",
    billing: "Billing & Payment",
    organization: "Organization",
    account: "Cloud+ Account",
    reload: "Reload Coin",
    help: "Help",
  },
  km: {
    "getting-started": "ការចាប់ផ្តើម",
    storage: "Storage",
    streaming: "Streaming",
    "live-stream": "Live Stream",
    transcoder: "Transcoder",
    "run-app": "Run App",
    database: "Database",
    vps: "VPS",
    cms: "CMS",
    dashboard: "Dashboard និង Logs",
    billing: "វិក្កយបត្រ និងការទូទាត់",
    organization: "អង្គការ (Organization)",
    account: "គណនី Cloud+",
    reload: "បញ្ចូលទឹកប្រាក់ (Reload Coin)",
    help: "ជំនួយ",
  },
};

export async function getGuide(
  locale: Locale,
  version: GuideVersion,
): Promise<DocSet> {
  const entries = await getCollection(
    version === "legacy" ? "guideLegacy" : "guide",
    ({ id }) => id.startsWith(`${locale}/`),
  );
  return createDocSet(entries, SECTION_TITLES[locale], `${locale}/`);
}

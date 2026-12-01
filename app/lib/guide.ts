import type { MDXProps } from "mdx/types";
import type { JSX } from "react";
import { redirect } from "react-router";

import { createCollection } from "~/lib/collection";
import type { Frontmatter } from "~/lib/docs";
import { isLocale, type Locale } from "~/lib/i18n";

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
    transcoder: "Transcoder",
    "run-app": "Run App",
    database: "Database",
    cms: "CMS",
    account: "Cloud+ Account",
    reload: "Reload Coin",
  },
  km: {
    "getting-started": "ការចាប់ផ្តើម",
    storage: "Storage",
    streaming: "Streaming",
    transcoder: "Transcoder",
    "run-app": "Run App",
    database: "Database",
    cms: "CMS",
    account: "គណនី Cloud+",
    reload: "បញ្ចូលទឹកប្រាក់ (Reload Coin)",
  },
};

type Modules = Record<
  string,
  { default: (props: MDXProps) => JSX.Element; frontmatter?: Frontmatter }
>;

// Glob arguments must be literals, so each language has its own call.
const enModules = import.meta.glob<Modules[string]>(
  "../../content/guide/en/**/*.mdx",
  { eager: true },
);
const kmModules = import.meta.glob<Modules[string]>(
  "../../content/guide/km/**/*.mdx",
  { eager: true },
);

const collections = {
  en: createCollection(enModules, "../../content/guide/en/", SECTION_TITLES.en),
  km: createCollection(kmModules, "../../content/guide/km/", SECTION_TITLES.km),
};

export function getGuide(locale: Locale) {
  return collections[locale];
}

/**
 * `/guide/storage` (from before the guide had languages) and any other
 * unknown first segment go to the English guide.
 */
export function redirectToEnglish(request: Request): never {
  const rest = new URL(request.url).pathname.replace(/^\/guide\/?/, "");
  throw redirect(rest ? `/guide/en/${rest}` : "/guide/en");
}

export function requireLocale(
  lang: string | undefined,
  request: Request,
): Locale {
  if (!isLocale(lang)) redirectToEnglish(request);
  return lang as Locale;
}

import type { MDXProps } from "mdx/types";
import type { JSX } from "react";
import { redirect } from "react-router";

import { createCollection } from "~/lib/collection";
import type { Frontmatter } from "~/lib/docs";
import { guidePrefix, versionOf, type GuideVersion } from "~/lib/guide-version";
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

type Modules = Record<
  string,
  { default: (props: MDXProps) => JSX.Element; frontmatter?: Frontmatter }
>;

// Glob arguments must be literals, so each language has its own call.
const enModules = import.meta.glob<Modules[string]>(
  [
    "../../content/guide/en/**/*.mdx",
    // VPS is not launched yet. Delete the next line to publish its pages.
    "!../../content/guide/en/vps/**",
  ],
  { eager: true },
);
const kmModules = import.meta.glob<Modules[string]>(
  [
    "../../content/guide/km/**/*.mdx",
    // VPS is not launched yet. Delete the next line to publish its pages.
    "!../../content/guide/km/vps/**",
  ],
  { eager: true },
);

// The previous guide (written for the old Cloud+ dashboard), kept as a second
// tree so readers can still follow it. Served at `/guide/legacy/<locale>/...`.
const legacyEnModules = import.meta.glob<Modules[string]>(
  "../../content/guide-legacy/en/**/*.mdx",
  { eager: true },
);
const legacyKmModules = import.meta.glob<Modules[string]>(
  "../../content/guide-legacy/km/**/*.mdx",
  { eager: true },
);

const collections: Record<
  GuideVersion,
  Record<Locale, ReturnType<typeof createCollection>>
> = {
  new: {
    en: createCollection(
      enModules,
      "../../content/guide/en/",
      SECTION_TITLES.en,
    ),
    km: createCollection(
      kmModules,
      "../../content/guide/km/",
      SECTION_TITLES.km,
    ),
  },
  legacy: {
    en: createCollection(
      legacyEnModules,
      "../../content/guide-legacy/en/",
      SECTION_TITLES.en,
    ),
    km: createCollection(
      legacyKmModules,
      "../../content/guide-legacy/km/",
      SECTION_TITLES.km,
    ),
  },
};

export function getGuide(locale: Locale, version: GuideVersion = "new") {
  return collections[version][locale];
}

/**
 * `/guide/storage` (from before the guide had languages) and any other
 * unknown first segment go to the English guide.
 */
export function redirectToEnglish(request: Request): never {
  const prefix = guidePrefix(versionOf(request));
  const rest = new URL(request.url).pathname
    .slice(prefix.length)
    .replace(/^\//, "");
  throw redirect(rest ? `${prefix}/en/${rest}` : `${prefix}/en`);
}

export function requireLocale(
  lang: string | undefined,
  request: Request,
): Locale {
  if (!isLocale(lang)) redirectToEnglish(request);
  return lang as Locale;
}

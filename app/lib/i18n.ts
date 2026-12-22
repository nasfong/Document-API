import { createContext, useContext } from "react";

/** Languages of the Cloud+ Guideline Docs. The API docs are English only. */
export type Locale = "en" | "km";

export const LOCALES: Locale[] = ["en", "km"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  km: "ខ្មែរ",
};

export function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "km";
}

export type Strings = {
  note: string;
  warning: string;
  previous: string;
  next: string;
  onThisPage: string;
  searchButton: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchDescription: string;
  noResults: string;
  guideRoot: string;
  guideTitle: string;
  guideIntro: string;
  guideApiHint: string;
  guideApiLink: string;
  open: string;
  videoSoon: string;
  screenshotSoon: string;
  enlarge: string;
  enlargeHint: string;
  language: string;
  version: string;
  versionNew: string;
  versionLegacy: string;
  legacyBannerTitle: string;
  legacyBannerBody: string;
  legacyBannerLink: string;
};

export const STRINGS: Record<Locale, Strings> = {
  en: {
    note: "Note",
    warning: "Heads up",
    previous: "Previous",
    next: "Next",
    onThisPage: "On this page",
    searchButton: "Search docs…",
    searchLabel: "Search documentation",
    searchPlaceholder: "Search documentation…",
    searchDescription: "Jump to any page",
    noResults: "No results found.",
    guideRoot: "Guide",
    guideTitle: "Cloud+ Guideline Docs",
    guideIntro:
      "Friendly, step-by-step guides for using and managing your Cloud+ services in the dashboard.",
    guideApiHint: "Looking for the developer API instead?",
    guideApiLink: "Open Cloud+ Service Docs",
    open: "Open",
    videoSoon: "Video Tutorial Coming Soon",
    screenshotSoon: "Screenshot coming soon",
    enlarge: "Enlarge screenshot",
    enlargeHint: "Click to enlarge",
    language: "Language",
    version: "Version",
    versionNew: "New",
    versionLegacy: "Legacy",
    legacyBannerTitle: "You are reading the legacy guide.",
    legacyBannerBody:
      "It covers the previous Cloud+ dashboard, so screens and steps may differ from what you see today.",
    legacyBannerLink: "Switch to the new version",
  },
  km: {
    note: "ចំណាំ",
    warning: "ប្រុងប្រយ័ត្ន",
    previous: "មុន",
    next: "បន្ទាប់",
    onThisPage: "ក្នុងទំព័រនេះ",
    searchButton: "ស្វែងរកឯកសារ…",
    searchLabel: "ស្វែងរកឯកសារ",
    searchPlaceholder: "ស្វែងរកឯកសារ…",
    searchDescription: "ចូលទៅកាន់ទំព័រណាមួយ",
    noResults: "រកមិនឃើញលទ្ធផលទេ។",
    guideRoot: "មគ្គុទ្ទេសក៍",
    guideTitle: "Cloud+ Guideline Docs",
    guideIntro:
      "ការណែនាំជាជំហានៗ ងាយស្រួលអាន សម្រាប់ប្រើប្រាស់ និងគ្រប់គ្រងសេវា Cloud+ របស់អ្នកនៅក្នុង Dashboard។",
    guideApiHint: "ចង់រកឯកសារ API សម្រាប់អ្នកអភិវឌ្ឍន៍?",
    guideApiLink: "បើក Cloud+ Service Docs",
    open: "បើក",
    videoSoon: "វីដេអូបង្រៀននឹងមកដល់ឆាប់ៗនេះ",
    screenshotSoon: "រូបថតអេក្រង់នឹងមកដល់ឆាប់ៗនេះ",
    enlarge: "ពង្រីករូបថតអេក្រង់",
    enlargeHint: "ចុចដើម្បីពង្រីក",
    language: "ភាសា",
    version: "កំណែ",
    versionNew: "ថ្មី",
    versionLegacy: "ចាស់",
    legacyBannerTitle: "អ្នកកំពុងអានមគ្គុទ្ទេសក៍កំណែចាស់។",
    legacyBannerBody:
      "វាសម្រាប់ Cloud+ Dashboard កំណែមុន ដូច្នេះអេក្រង់ និងជំហានអាចខុសពីអ្វីដែលអ្នកឃើញសព្វថ្ងៃ។",
    legacyBannerLink: "ប្តូរទៅកំណែថ្មី",
  },
};

/** The guide locale for everything below it. The API docs never provide one,
 *  so they fall back to English. */
export const LocaleContext = createContext<Locale>("en");

export function useStrings(): Strings {
  return STRINGS[useContext(LocaleContext)];
}

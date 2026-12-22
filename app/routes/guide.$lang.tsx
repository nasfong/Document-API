import { type LoaderFunctionArgs, useLoaderData } from "react-router";

import { DocsShell } from "~/components/docs/DocsShell";
import { getGuide, requireLocale } from "~/lib/guide";
import { guidePrefix, versionOf, type GuideVersion } from "~/lib/guide-version";
import type { Locale } from "~/lib/i18n";

function slugsOf(locale: Locale, version: GuideVersion) {
  return getGuide(locale, version)
    .getNavigation()
    .flatMap((section) => section.items.map((item) => item.slug));
}

/** Also serves `/guide/legacy/:lang` (see `guide.legacy.$lang.tsx`). */
export function loader({ params, request }: LoaderFunctionArgs) {
  const version = versionOf(request);
  const locale = requireLocale(params.lang, request);
  const other: Locale = locale === "en" ? "km" : "en";
  return {
    locale,
    version,
    sections: getGuide(locale, version).getNavigation(),
    // Pages that exist in the other language, for the language switch.
    otherSlugs: slugsOf(other, version),
    // Pages that exist in the other version, for the version switch.
    versionSlugs: slugsOf(locale, version === "new" ? "legacy" : "new"),
  };
}

export default function GuideLayout() {
  const { locale, version, sections, otherSlugs, versionSlugs } =
    useLoaderData<typeof loader>();
  return (
    <DocsShell
      sections={sections}
      basePath={`${guidePrefix(version)}/${locale}`}
      locale={locale}
      otherSlugs={otherSlugs}
      version={version}
      versionSlugs={versionSlugs}
    />
  );
}

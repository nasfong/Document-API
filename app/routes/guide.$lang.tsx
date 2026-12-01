import { type LoaderFunctionArgs, useLoaderData } from "react-router";

import { DocsShell } from "~/components/docs/DocsShell";
import { getGuide, requireLocale } from "~/lib/guide";
import { STRINGS, type Locale } from "~/lib/i18n";

export function loader({ params, request }: LoaderFunctionArgs) {
  const locale = requireLocale(params.lang, request);
  const other: Locale = locale === "en" ? "km" : "en";
  return {
    locale,
    sections: getGuide(locale).getNavigation(),
    // Pages that exist in the other language, for the language switch.
    otherSlugs: getGuide(other)
      .getNavigation()
      .flatMap((section) => section.items.map((item) => item.slug)),
  };
}

export default function GuideLayout() {
  const { locale, sections, otherSlugs } = useLoaderData<typeof loader>();
  return (
    <DocsShell
      sections={sections}
      basePath={`/guide/${locale}`}
      title={STRINGS[locale].guideTitle}
      locale={locale}
      otherSlugs={otherSlugs}
    />
  );
}

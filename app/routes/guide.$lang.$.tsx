import {
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
} from "react-router";

import { DocArticle } from "~/components/docs/DocArticle";
import { getGuide, requireLocale } from "~/lib/guide";
import { STRINGS } from "~/lib/i18n";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const locale = requireLocale(params.lang, request);
  const guide = getGuide(locale);
  const slug = params["*"] ?? "";
  const doc = guide.getDocBySlug(slug);

  if (!doc) {
    throw new Response("Guide not found", { status: 404 });
  }

  return {
    locale,
    slug,
    title: doc.title,
    description: doc.description,
    section: guide.getSectionTitle(slug),
    ...guide.getAdjacentDocs(slug),
  };
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => [
  {
    title: loaderData
      ? `${loaderData.title} · ${STRINGS[loaderData.locale].guideTitle}`
      : "Cloud+ Guideline Docs",
  },
  { name: "description", content: loaderData?.description ?? "" },
];

export default function GuidePage() {
  const { locale, slug, section, previous, next } =
    useLoaderData<typeof loader>();
  const doc = getGuide(locale).getDocBySlug(slug)!;

  return (
    <DocArticle
      doc={doc}
      basePath={`/guide/${locale}`}
      rootLabel={STRINGS[locale].guideRoot}
      locale={locale}
      section={section}
      previous={previous}
      next={next}
    />
  );
}

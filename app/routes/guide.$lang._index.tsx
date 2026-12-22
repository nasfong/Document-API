import { ArrowRight } from "lucide-react";
import {
  Link,
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
} from "react-router";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { getGuide, requireLocale } from "~/lib/guide";
import { guidePrefix, versionOf } from "~/lib/guide-version";
import { STRINGS } from "~/lib/i18n";

export function loader({ params, request }: LoaderFunctionArgs) {
  const version = versionOf(request);
  const locale = requireLocale(params.lang, request);
  return {
    locale,
    version,
    sections: getGuide(locale, version).getNavigation(),
  };
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => [
  { title: STRINGS[loaderData?.locale ?? "en"].guideTitle },
  {
    name: "description",
    content: STRINGS[loaderData?.locale ?? "en"].guideIntro,
  },
];

export default function GuideIndex() {
  const { locale, version, sections } = useLoaderData<typeof loader>();
  const t = STRINGS[locale];
  const base = `${guidePrefix(version)}/${locale}`;

  return (
    <div className="max-w-4xl" lang={locale}>
      <h1 className="text-3xl font-bold tracking-tight">{t.guideTitle}</h1>
      <p className="text-muted-foreground mt-3 text-lg">
        {t.guideIntro} {t.guideApiHint}{" "}
        <Link to="/docs" className="text-primary font-medium">
          {t.guideApiLink}
        </Link>
        .
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.title} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                {section.title}
                <Badge variant="secondary">{section.items.length}</Badge>
              </CardTitle>
              <CardDescription>{section.items[0]?.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <ul className="space-y-1 text-sm">
                {section.items.slice(0, 5).map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={`${base}/${item.slug}`}
                      prefetch="intent"
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Button variant="ghost" size="sm" asChild className="self-start">
                <Link to={`${base}/${section.items[0]?.slug ?? ""}`}>
                  {t.open} {section.title}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

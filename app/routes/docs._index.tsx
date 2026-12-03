import { ArrowRight } from "lucide-react";
import { Link, type MetaFunction, useLoaderData } from "react-router";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { getNavigation } from "~/lib/docs";

export const meta: MetaFunction = () => [
  { title: "Cloud+ Service Docs" },
  { name: "description", content: "Documentation for our Cloud+ Service." },
];

export function loader() {
  return { sections: getNavigation() };
}

export default function DocsIndex() {
  const { sections } = useLoaderData<typeof loader>();

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold tracking-tight">Cloud+ Service Docs</h1>
      <p className="text-muted-foreground mt-3 text-lg">
        Guides and references for building on our Cloud+ Service.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.title} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                {section.title}
                <Badge variant="secondary">{section.items.length}</Badge>
              </CardTitle>
              <CardDescription>
                {section.items[0]?.description ??
                  `Reference and guides for ${section.title}.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <ul className="space-y-1 text-sm">
                {section.items.slice(0, 5).map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={`/docs/${item.slug}`}
                      prefetch="intent"
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Button variant="ghost" size="sm" asChild className="self-start">
                <Link to={`/docs/${section.items[0]?.slug ?? ""}`}>
                  Open {section.title}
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

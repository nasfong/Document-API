import { ArrowRight } from "lucide-react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import type { NavSection } from "~/lib/navigation";

/** The grid of section cards on the /docs and /guide/<locale> start pages. */
export function SectionCards({
  sections,
  basePath,
  openLabel,
}: {
  sections: NavSection[];
  basePath: string;
  openLabel: string;
}) {
  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
                  <a
                    href={`${basePath}/${item.slug}`}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {item.sidebarTitle ?? item.title}
                  </a>
                </li>
              ))}
            </ul>
            <Button variant="ghost" size="sm" asChild className="self-start">
              <a href={`${basePath}/${section.items[0]?.slug ?? ""}`}>
                {openLabel} {section.title}
                <ArrowRight className="size-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

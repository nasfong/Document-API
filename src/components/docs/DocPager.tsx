import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "~/components/ui/button";
import type { NavItem } from "~/lib/navigation";

/** Previous / next links under an article. */
export function DocPager({
  basePath,
  previous,
  next,
  previousLabel,
  nextLabel,
}: {
  basePath: string;
  previous?: NavItem;
  next?: NavItem;
  previousLabel: string;
  nextLabel: string;
}) {
  return (
    <nav className="flex flex-col gap-3 py-8 sm:flex-row sm:justify-between">
      {previous ? (
        <Button
          variant="outline"
          asChild
          className="h-auto min-w-0 justify-start whitespace-normal bg-card hover:border-primary hover:bg-card dark:border-border dark:bg-card dark:hover:border-primary dark:hover:bg-card"
        >
          <a href={`${basePath}/${previous.slug}`}>
            <ArrowLeft className="size-4" />
            <span className="flex min-w-0 flex-col items-start">
              <span className="text-muted-foreground text-xs">
                {previousLabel}
              </span>
              <span>{previous.title}</span>
            </span>
          </a>
        </Button>
      ) : (
        <span />
      )}
      {next ? (
        <Button
          variant="outline"
          asChild
          className="h-auto min-w-0 justify-end whitespace-normal text-right bg-card hover:border-primary hover:bg-card dark:border-border dark:bg-card dark:hover:border-primary dark:hover:bg-card"
        >
          <a href={`${basePath}/${next.slug}`}>
            <span className="flex min-w-0 flex-col items-end">
              <span className="text-muted-foreground text-xs">{nextLabel}</span>
              <span>{next.title}</span>
            </span>
            <ArrowRight className="size-4" />
          </a>
        </Button>
      ) : null}
    </nav>
  );
}

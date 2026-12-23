import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { mdxComponents } from "~/components/docs/mdx-components";
import { TableOfContents } from "~/components/docs/TableOfContents";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";
import type { Doc, NavItem } from "~/lib/docs";
import { STRINGS, type Locale } from "~/lib/i18n";
import { cn } from "~/lib/utils";

/**
 * Article typography. These are `prose-*` variants rather than rules in
 * tailwind.css because they only apply to this one article wrapper; the
 * selector-based rules that MDX-generated markup needs live in the stylesheet.
 */
const PROSE = [
  "docs-prose prose dark:prose-invert min-w-0 max-w-3xl flex-1",
  // Headings: clear hierarchy, room for the sticky header when jumping.
  // h2 is a top-level section (an API operation on the reference pages);
  // h3 is the Arguments / Variables / Request / Response label beneath it.
  "prose-headings:scroll-mt-24 prose-h2:mt-14 prose-h2:border-t prose-h2:border-border prose-h2:pt-10 prose-h2:text-2xl",
  "prose-h3:mt-8 prose-h3:text-sm prose-h3:font-semibold prose-h3:uppercase prose-h3:tracking-wide prose-h3:text-muted-foreground",
  "prose-h4:mt-6 prose-h4:text-base prose-h4:font-semibold",
  "prose-a:font-medium prose-a:text-primary hover:prose-a:opacity-80",
  // Inline code reads as a chip, not as body text.
  "prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:text-foreground prose-code:before:content-none prose-code:after:content-none",
  // Code blocks stay dark in both themes; see the .hljs rules in tailwind.css.
  "prose-pre:rounded-lg prose-pre:border prose-pre:border-slate-800 prose-pre:bg-slate-950 prose-pre:text-slate-100",
  // Tables: full width with visible row separation.
  "prose-table:w-full prose-table:text-sm prose-th:font-semibold prose-td:align-top",
  "prose-blockquote:border-l-primary/40 prose-blockquote:not-italic prose-blockquote:text-muted-foreground",
  "prose-hr:my-12 prose-hr:border-border",
].join(" ");

type DocArticleProps = {
  doc: Doc;
  /** "/docs" or "/guide": prefix for breadcrumb and prev/next links. */
  basePath: string;
  /** Breadcrumb root label. */
  rootLabel: string;
  /** Guide language. Omit for the (English) API docs. */
  locale?: Locale;
  section: string;
  previous?: NavItem;
  next?: NavItem;
};

/** Breadcrumb + MDX article + prev/next + "On this page", shared by both
 *  documentation experiences. */
export function DocArticle({
  doc,
  basePath,
  rootLabel,
  locale = "en",
  section,
  previous,
  next,
}: DocArticleProps) {
  const { title } = doc;
  const t = STRINGS[locale];
  const isGuide = basePath.startsWith("/guide");

  return (
    <div className="xl:flex xl:gap-10">
      <div className="min-w-0 max-w-3xl flex-1">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={basePath}>{rootLabel}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{section}</BreadcrumbPage>
            </BreadcrumbItem>
            {section !== title ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-foreground font-medium">
                    {title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : null}
          </BreadcrumbList>
        </Breadcrumb>

        {/* Guide pages keep their title in frontmatter only. API pages write
            their own `# Title` in the MDX, so they must not get a second h1. */}
        {isGuide ? (
          <h1
            className="mb-6 text-3xl leading-snug font-bold tracking-tight"
            lang={locale}
          >
            {title}
          </h1>
        ) : null}

        <article
          className={cn(PROSE, isGuide && "docs-guide")}
          lang={locale}
        >
          <doc.Component components={mdxComponents} />
        </article>

        <Separator className="mt-14" />

        <nav className="flex flex-col gap-3 py-8 sm:flex-row sm:justify-between">
          {previous ? (
            <Button variant="outline" asChild className="h-auto min-w-0 justify-start whitespace-normal dark:border-border dark:bg-card dark:hover:border-primary dark:hover:bg-card">
              <Link to={`${basePath}/${previous.slug}`} prefetch="intent">
                <ArrowLeft className="size-4" />
                <span className="flex min-w-0 flex-col items-start">
                  <span className="text-muted-foreground text-xs">
                    {t.previous}
                  </span>
                  <span>{previous.title}</span>
                </span>
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button variant="outline" asChild className="h-auto min-w-0 justify-end whitespace-normal text-right dark:border-border dark:bg-card dark:hover:border-primary dark:hover:bg-card">
              <Link to={`${basePath}/${next.slug}`} prefetch="intent">
                <span className="flex min-w-0 flex-col items-end">
                  <span className="text-muted-foreground text-xs">{t.next}</span>
                  <span>{next.title}</span>
                </span>
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : null}
        </nav>
      </div>

      <aside className="hidden xl:block xl:w-56 xl:shrink-0">
        <div className="sticky top-24 py-2">
          <TableOfContents />
        </div>
      </aside>
    </div>
  );
}

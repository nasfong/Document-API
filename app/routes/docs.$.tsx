import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  Link,
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
} from "react-router";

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
import { getAdjacentDocs, getDocBySlug, getSectionTitle } from "~/lib/docs";

export async function loader({ params }: LoaderFunctionArgs) {
  const slug = params["*"] ?? "";
  const doc = getDocBySlug(slug);

  if (!doc) {
    throw new Response("Document not found", { status: 404 });
  }

  return {
    slug,
    title: doc.title,
    description: doc.description,
    section: getSectionTitle(slug),
    ...getAdjacentDocs(slug),
  };
}

// React Router 7+ renamed the meta arg `data` to `loaderData`.
export const meta: MetaFunction<typeof loader> = ({ loaderData }) => [
  {
    title: loaderData
      ? `${loaderData.title} · Cloud Service Docs`
      : "Cloud Service Docs",
  },
  { name: "description", content: loaderData?.description ?? "" },
];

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

export default function DocPage() {
  const { slug, title, section, previous, next } =
    useLoaderData<typeof loader>();
  // Safe: the loader already threw a 404 for unknown slugs.
  const doc = getDocBySlug(slug)!;

  return (
    <div className="xl:flex xl:gap-10">
      <div className="min-w-0 max-w-3xl flex-1">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/docs">Docs</Link>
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

        <article className={PROSE}>
          <doc.Component components={mdxComponents} />
        </article>

        <Separator className="mt-14" />

        <nav className="flex flex-col gap-3 py-8 sm:flex-row sm:justify-between">
          {previous ? (
            <Button variant="outline" asChild className="h-auto justify-start">
              <Link to={`/docs/${previous.slug}`} prefetch="intent">
                <ArrowLeft className="size-4" />
                <span className="flex flex-col items-start">
                  <span className="text-muted-foreground text-xs">
                    Previous
                  </span>
                  <span>{previous.title}</span>
                </span>
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button variant="outline" asChild className="h-auto justify-end">
              <Link to={`/docs/${next.slug}`} prefetch="intent">
                <span className="flex flex-col items-end">
                  <span className="text-muted-foreground text-xs">Next</span>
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

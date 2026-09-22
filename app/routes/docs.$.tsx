import {
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
} from "react-router";

import { mdxComponents } from "~/components/docs/mdx-components";
import { TableOfContents } from "~/components/docs/TableOfContents";
import { getDocBySlug } from "~/lib/docs";

export async function loader({ params }: LoaderFunctionArgs) {
  const slug = params["*"] ?? "";
  const doc = getDocBySlug(slug);

  if (!doc) {
    throw new Response("Document not found", { status: 404 });
  }

  return { slug, title: doc.title, description: doc.description };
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

export default function DocPage() {
  const { slug } = useLoaderData<typeof loader>();
  // Safe: the loader already threw a 404 for unknown slugs.
  const doc = getDocBySlug(slug)!;
  
  return (
    <div className="xl:flex xl:gap-10">
      <article
        className={[
          "docs-prose prose prose-slate min-w-0 max-w-3xl flex-1",
          // Headings: clear hierarchy, room for the sticky header when jumping.
          // h2 is a top-level section (an API operation on the reference
          // pages); h3 is the Arguments / Variables / Request / Response
          // label beneath it.
          "prose-headings:scroll-mt-24 prose-h2:mt-14 prose-h2:border-t prose-h2:border-slate-200 prose-h2:pt-10 prose-h2:text-2xl",
          "prose-h3:mt-8 prose-h3:text-sm prose-h3:font-semibold prose-h3:uppercase prose-h3:tracking-wide prose-h3:text-slate-500",
          "prose-h4:mt-6 prose-h4:text-base prose-h4:font-semibold prose-h4:text-slate-700",
          "prose-a:font-medium prose-a:text-sky-700 hover:prose-a:text-sky-800",
          // Inline code reads as a chip, not as body text.
          "prose-code:rounded prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:text-slate-800 prose-code:before:content-none prose-code:after:content-none",
          // Code blocks opt out of the chip styling above.
          "prose-pre:rounded-lg prose-pre:border prose-pre:border-slate-800 prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:code:bg-transparent prose-pre:code:p-0 prose-pre:code:text-inherit",
          // Tables: full width with visible row separation.
          "prose-table:w-full prose-table:text-sm prose-thead:border-slate-300 prose-th:font-semibold prose-td:align-top",
          "prose-blockquote:border-l-sky-300 prose-blockquote:not-italic prose-blockquote:text-slate-600",
          "prose-hr:my-12 prose-hr:border-slate-200",
        ].join(" ")}
      >
        <doc.Component components={mdxComponents} />
      </article>

      <aside className="hidden xl:block xl:w-56 xl:shrink-0">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto py-10">
          <TableOfContents />
        </div>
      </aside>
    </div>
  );
}

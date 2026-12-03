import {
  type LoaderFunctionArgs,
  type MetaFunction,
  useLoaderData,
} from "react-router";

import { DocArticle } from "~/components/docs/DocArticle";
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
      ? `${loaderData.title} · Cloud+ Service Docs`
      : "Cloud+ Service Docs",
  },
  { name: "description", content: loaderData?.description ?? "" },
];

export default function DocPage() {
  const { slug, section, previous, next } = useLoaderData<typeof loader>();
  // Safe: the loader already threw a 404 for unknown slugs.
  const doc = getDocBySlug(slug)!;

  return (
    <DocArticle
      doc={doc}
      basePath="/docs"
      rootLabel="Docs"
      section={section}
      previous={previous}
      next={next}
    />
  );
}

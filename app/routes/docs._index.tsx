import { Link, type MetaFunction, useLoaderData } from "react-router";

import { getNavigation } from "~/lib/docs";

export const meta: MetaFunction = () => [
  { title: "Cloud Service Docs" },
  { name: "description", content: "Documentation for our Cloud Service." },
];

export function loader() {
  return { sections: getNavigation() };
}

export default function DocsIndex() {
  const { sections } = useLoaderData<typeof loader>();

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-slate-900">Cloud Service Docs</h1>
      <p className="mt-3 text-slate-600">
        Guides and references for building on our Cloud Service.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-lg border border-slate-200 p-5"
          >
            <h2 className="font-semibold text-slate-900">{section.title}</h2>
            <ul className="mt-3 space-y-1 text-sm">
              {section.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={`/docs/${item.slug}`}
                    className="text-sky-700 hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

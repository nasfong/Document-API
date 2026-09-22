import { Link, Outlet, useLoaderData } from "react-router";

import { Sidebar } from "~/components/docs/Sidebar";
import { getNavigation } from "~/lib/docs";

export function loader() {
  return { sections: getNavigation() };
}

export default function DocsLayout() {
  const { sections } = useLoaderData<typeof loader>();

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-4">
          <Link to="/docs" className="font-semibold text-slate-900">
            Cloud Service Docs
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 lg:flex lg:gap-10">
        {/* Mobile: collapsible nav. Desktop: always-visible sidebar. */}
        <details className="border-b border-slate-200 py-4 lg:hidden">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">
            Documentation menu
          </summary>
          <div className="pt-4">
            <Sidebar sections={sections} />
          </div>
        </details>

        <aside className="hidden lg:block lg:w-60 lg:shrink-0 lg:py-10">
          <div className="sticky top-20">
            <Sidebar sections={sections} />
          </div>
        </aside>

        <main className="min-w-0 flex-1 py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

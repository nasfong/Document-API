import { NavLink } from "react-router";

import type { NavSection } from "~/lib/docs";

export function Sidebar({ sections }: { sections: NavSection[] }) {
  return (
    <nav className="space-y-6 text-sm">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="mb-2 font-semibold uppercase tracking-wide text-slate-900">
            {section.title}
          </p>
          <ul className="space-y-1 border-l border-slate-200">
            {section.items.map((item) => (
              <li key={item.slug}>
                <NavLink
                  to={`/docs/${item.slug}`}
                  prefetch="intent"
                  // Without `end`, the section landing page (/docs/run-app)
                  // also matches its children (/docs/run-app/stack).
                  end
                  className={({ isActive }) =>
                    [
                      "-ml-px block border-l py-1 pl-4",
                      isActive
                        ? "border-sky-600 font-medium text-sky-700"
                        : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900",
                    ].join(" ")
                  }
                >
                  {item.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

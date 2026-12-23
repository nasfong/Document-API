import { NavLink } from "react-router";

import { buttonVariants } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";
import { cn } from "~/lib/utils";
import type { NavSection } from "~/lib/docs";

type SidebarProps = {
  sections: NavSection[];
  /** Called after a link is followed — used to close the mobile sheet. */
  onNavigate?: () => void;
  /** URL prefix for the links. Defaults to the API docs. */
  basePath?: string;
};

export function SidebarNav({
  sections,
  onNavigate,
  basePath = "/docs",
}: SidebarProps) {
  return (
    <nav className="space-y-6 text-sm">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="text-foreground mb-2 px-2 text-xs font-semibold tracking-wider uppercase">
            {section.title}
          </p>
          <ul className="border-border ml-2 space-y-0.5 border-l">
            {section.items.map((item) => (
              <li key={item.slug}>
                <NavLink
                  to={`${basePath}/${item.slug}`}
                  prefetch="intent"
                  onClick={onNavigate}
                  // Without `end`, the section landing page (/docs/run-app)
                  // also matches its children (/docs/run-app/stack).
                  end
                  className={({ isActive }) =>
                    cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "-ml-px h-auto w-full items-start justify-start rounded-l-none border-l py-1.5 pl-4 text-left leading-snug font-normal whitespace-normal",
                      isActive
                        ? "border-primary text-primary bg-primary/5 font-medium dark:bg-accent dark:text-accent-foreground dark:hover:bg-accent"
                        : "text-muted-foreground hover:text-foreground border-transparent dark:hover:bg-muted",
                    )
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

/** Desktop sidebar: sticky, independently scrollable beside the article. */
export function Sidebar({ sections, basePath }: SidebarProps) {
  return (
    <ScrollArea className="h-[calc(100vh-5rem)] py-8 pr-4 [&_[data-radix-scroll-area-viewport]>div]:!block">
      <SidebarNav sections={sections} basePath={basePath} />
    </ScrollArea>
  );
}

import { useEffect, useRef } from "react";

import { buttonVariants } from "~/components/ui/button";
import type { NavSection, Operation } from "~/lib/navigation";
import { useActiveHeading } from "~/lib/use-active-heading";
import { cn } from "~/lib/utils";

/** The open page's API operations, under its own link. */
function OperationLinks({
  operations,
  onNavigate,
}: {
  operations: Operation[];
  onNavigate?: () => void;
}) {
  const { activeId, onHeadingClick } = useActiveHeading(operations);

  return (
    <ul className="space-y-0.5 py-1 pl-4">
      {operations.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            onClick={(event) => {
              onHeadingClick(event, id);
              onNavigate?.();
            }}
            aria-current={id === activeId ? "location" : undefined}
            className={cn(
              "hover:bg-muted block rounded-md py-1 pr-2 pl-3 text-[13px] leading-snug transition-colors",
              id === activeId
                ? "text-primary font-medium"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SidebarNav({
  sections,
  basePath,
  pathname,
  onNavigate,
}: {
  sections: NavSection[];
  /** URL prefix for the links, e.g. "/docs". */
  basePath: string;
  pathname: string;
  /** Called after a link is followed — used to close the mobile sheet. */
  onNavigate?: () => void;
}) {
  const nav = useRef<HTMLElement>(null);

  // Bring the open page into view when it isn't: after a direct visit, a
  // search result or a link in the text. A clicked item is in view already, so
  // the list doesn't move under the pointer.
  useEffect(() => {
    // After BaseLayout.astro has put back the scroll position.
    const frame = requestAnimationFrame(() => {
      const link = nav.current?.querySelector('[aria-current="page"]');
      const viewport = nav.current?.closest("[data-radix-scroll-area-viewport]");
      if (!link || !viewport) return;
      const top = link.getBoundingClientRect().top;
      const view = viewport.getBoundingClientRect();
      if (top < view.top || top > view.bottom - 40) {
        viewport.scrollTop += top - view.top - view.height / 4;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <nav ref={nav} className="space-y-6 text-sm">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="text-foreground mb-2 px-2 text-xs font-medium tracking-wider uppercase">
            {section.title}
          </p>
          <ul className="border-border ml-2 space-y-0.5 border-l">
            {section.items.map((item) => {
              const href = `${basePath}/${item.slug}`;
              const isActive = pathname === href;
              return (
                <li key={item.slug}>
                  <a
                    href={href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "-ml-px h-auto w-full items-start justify-start rounded-l-none border-l py-1.5 pl-4 text-left leading-snug font-normal whitespace-normal",
                      isActive
                        ? "border-primary bg-accent text-accent-foreground font-medium dark:hover:bg-accent"
                        : "text-foreground hover:bg-muted hover:text-foreground border-transparent dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground",
                    )}
                  >
                    {item.title}
                  </a>
                  {isActive && item.operations ? (
                    <OperationLinks
                      key={item.slug}
                      operations={item.operations}
                      onNavigate={onNavigate}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

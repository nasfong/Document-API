import { useLocation } from "react-router";
import { useEffect, useState } from "react";

import { ScrollArea } from "~/components/ui/scroll-area";
import { isModifiedClick, scrollToHash } from "~/lib/scroll-to-hash";
import { cn } from "~/lib/utils";

type Heading = { id: string; text: string };

/**
 * On-page navigation, read from the rendered article. Headings come from MDX,
 * so reading the DOM is simpler than threading a heading list through the
 * loader. Ids are added at build time by rehype-slug.
 */
export function TableOfContents() {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  // Every doc page renders through the same route component, so this component
  // is reused across navigations. Re-read the headings whenever the path
  // changes, or the list keeps showing the previous page's sections.
  const { pathname } = useLocation();

  useEffect(() => {
    setActiveId("");

    // Only h2: on an API page those are the operations. Their h3 children are
    // the repeating Arguments / Variables / Request / Response sections, which
    // would swamp the list.
    const nodes = Array.from(
      document.querySelectorAll<HTMLHeadingElement>("article h2[id]"),
    );

    setHeadings(
      nodes.map((node) => ({
        id: node.id,
        // Drop the trailing "#" added by the autolink anchor.
        text: node.textContent?.replace(/#$/, "").trim() ?? "",
      })),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  if (headings.length < 2) return null;

  return (
    <nav className="text-sm">
      <p className="text-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
        On this page
      </p>
      <ScrollArea className="max-h-[calc(100vh-12rem)]">
        <ul className="border-border space-y-1.5 border-l">
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                onClick={(event) => {
                  if (isModifiedClick(event)) return;
                  if (scrollToHash(`#${heading.id}`)) {
                    event.preventDefault();
                    setActiveId(heading.id);
                  }
                }}
                className={cn(
                  "-ml-px block border-l py-0.5 pl-4 leading-snug transition-colors",
                  heading.id === activeId
                    ? "border-primary text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground border-transparent",
                )}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </nav>
  );
}

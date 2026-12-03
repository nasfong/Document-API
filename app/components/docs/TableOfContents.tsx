import { useLocation } from "react-router";
import { useEffect, useRef, useState } from "react";

import { ScrollArea } from "~/components/ui/scroll-area";
import { isModifiedClick, scrollToHash } from "~/lib/scroll-to-hash";
import { useStrings } from "~/lib/i18n";
import { cn } from "~/lib/utils";

type Heading = { id: string; text: string };

/**
 * A heading counts as "reached" once its top passes this far from the top of
 * the viewport. It sits just below where a TOC click lands a heading: the
 * sticky header plus the headings' `scroll-mt-24` (96px).
 */
const ACTIVE_OFFSET = 120;

/**
 * On-page navigation, read from the rendered article. Headings come from MDX,
 * so reading the DOM is simpler than threading a heading list through the
 * loader. Ids are added at build time by rehype-slug.
 */
export function TableOfContents() {
  const t = useStrings();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  // Every doc page renders through the same route component, so this component
  // is reused across navigations. Re-read the headings whenever the path
  // changes, or the list keeps showing the previous page's sections.
  const { pathname } = useLocation();
  // The heading last clicked in this list, and the scroll position it left
  // the page at. While the page stays there, that heading wins: near the
  // bottom a short section can't scroll up to ACTIVE_OFFSET, and the
  // position rule alone would mark a different one.
  const clicked = useRef<{ id: string; scrollY: number } | null>(null);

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

    // Worked out from the scroll position, not an IntersectionObserver. An
    // observer only reports headings crossing a band, so after a reload in
    // the middle of a long section (current heading above the screen, next one
    // far below) it never fired and nothing was marked.
    function update() {
      if (nodes.length === 0) return;

      const click = clicked.current;
      if (click && Math.abs(window.scrollY - click.scrollY) < 2) {
        setActiveId(click.id);
        return;
      }
      clicked.current = null;

      // Scrolled to the bottom: the last sections may be too short to reach
      // ACTIVE_OFFSET, so mark the last one.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActiveId(nodes[nodes.length - 1].id);
        return;
      }

      // The last heading that has scrolled past the line. Above the first
      // heading (the page intro), nothing is marked.
      let current = "";
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= ACTIVE_OFFSET) current = node.id;
        else break;
      }
      setActiveId(current);
    }

    // Throttled to one update per frame.
    let frame = 0;
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // The browser and <ScrollRestoration> may restore the old position after
    // this effect has run, and late-loading fonts shift the headings.
    window.addEventListener("load", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, [pathname]);

  if (headings.length < 2) return null;

  return (
    <nav className="text-sm">
      <p className="text-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
        {t.onThisPage}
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
                    clicked.current = { id: heading.id, scrollY: window.scrollY };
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

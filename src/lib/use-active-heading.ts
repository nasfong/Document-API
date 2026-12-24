import { useEffect, useRef, useState, type MouseEvent } from "react";

import { isModifiedClick, scrollToHash } from "~/lib/scroll-to-hash";

/**
 * A heading counts as "reached" once its top passes this far from the top of
 * the viewport. It sits just below where a click lands a heading: the sticky
 * header plus the headings' `scroll-mt-24` (96px).
 */
const ACTIVE_OFFSET = 120;

/**
 * Which of the page's `headings` the reader is at, for a list of links to
 * them. Pass `onHeadingClick` the click event of a link: it scrolls there and
 * marks that heading.
 */
export function useActiveHeading(headings: { id: string }[]) {
  const [activeId, setActiveId] = useState<string>("");
  // The heading last clicked in this list, and the scroll position it left
  // the page at. While the page stays there, that heading wins: near the
  // bottom a short section can't scroll up to ACTIVE_OFFSET, and the
  // position rule alone would mark a different one.
  const clicked = useRef<{ id: string; scrollY: number } | null>(null);

  useEffect(() => {
    const nodes = headings
      .map(({ id }) => document.getElementById(id))
      .filter((node) => node !== null);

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
    // The browser may restore the old position after this effect has run, and
    // late-loading fonts shift the headings.
    window.addEventListener("load", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, [headings]);

  function onHeadingClick(event: MouseEvent, id: string) {
    if (isModifiedClick(event)) return;
    if (scrollToHash(`#${id}`)) {
      event.preventDefault();
      clicked.current = { id, scrollY: window.scrollY };
      setActiveId(id);
    }
  }

  return { activeId, onHeadingClick };
}

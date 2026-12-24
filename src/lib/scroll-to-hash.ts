/**
 * Scroll to an in-page anchor without adding a history entry, so Back leaves
 * the page instead of stepping through every section that was clicked.
 *
 * Returns false when the target does not exist, so the caller can fall back
 * to default link behaviour.
 */
export function scrollToHash(hash: string): boolean {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const target = document.getElementById(id);
  if (!target) return false;

  // `scroll-margin-top` on the headings keeps them clear of the sticky header.
  target.scrollIntoView();
  // Keep the state: Astro's router stores its Back/Forward position there.
  window.history.replaceState(window.history.state, "", hash);
  return true;
}

/** True for clicks the browser should handle itself (new tab, new window…). */
export function isModifiedClick(
  event: Pick<
    MouseEvent,
    "metaKey" | "ctrlKey" | "shiftKey" | "altKey" | "button"
  >,
): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

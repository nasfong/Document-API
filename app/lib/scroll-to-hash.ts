/**
 * Scroll to an in-page anchor without going through history navigation.
 *
 * A plain `<a href="#id">` click fires `popstate`, which Remix's
 * `<ScrollRestoration>` treats as a navigation: it restores the scroll
 * position it saved for that entry and undoes the browser's jump to the
 * element. Doing the scroll ourselves and updating the URL with
 * `replaceState` keeps `<ScrollRestoration>` out of it.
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
  window.history.replaceState(null, "", hash);
  return true;
}

/** True for clicks the browser should handle itself (new tab, new window…). */
export function isModifiedClick(event: React.MouseEvent): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

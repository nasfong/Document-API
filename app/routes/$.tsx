/**
 * Catch-all for unknown URLs. Without it, Remix logs a router error stack
 * trace for every stray browser probe (/favicon.ico, devtools .well-known
 * requests, etc.). The root ErrorBoundary renders the 404 page.
 */
export function loader() {
  throw new Response("Not Found", { status: 404 });
}

export default function NotFound() {
  return null;
}

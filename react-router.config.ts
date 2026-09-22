import type { Config } from "@react-router/dev/config";

export default {
  // Server-render every request, as Remix did. Set to false for a SPA, or use
  // `prerender` to emit static HTML for these docs at build time.
  ssr: true,
} satisfies Config;

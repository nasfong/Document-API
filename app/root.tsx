import { Home } from "lucide-react";
import {
  Link,
  Links,
  type LinksFunction,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
} from "react-router";

import { ThemeProvider, themeScript } from "~/components/theme-provider";
import { Button } from "~/components/ui/button";
import { TooltipProvider } from "~/components/ui/tooltip";
import stylesheet from "~/tailwind.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        {/* Sets the .dark class before first paint. `suppressHydrationWarning`
            above is required: this script mutates <html>, so the client markup
            no longer matches what the server sent. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="h-full antialiased">
        <ThemeProvider>
          <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const message = isRouteErrorResponse(error)
    ? error.statusText || "Page not found"
    : "Something went wrong";

  return (
    <main className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-6 py-24">
      <p className="text-primary text-sm font-semibold">{status}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{message}</h1>
      <p className="text-muted-foreground mt-4">
        The page you are looking for does not exist.
      </p>
      <Button asChild className="mt-8 self-start">
        <Link to="/docs">
          <Home className="size-4" />
          Back to documentation
        </Link>
      </Button>
    </main>
  );
}

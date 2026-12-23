import { BookOpen, Code2 } from "lucide-react";
import { Link, useLocation } from "react-router";

import { cn } from "~/lib/utils";

const TABS = [
  {
    to: "/docs",
    prefix: "/docs",
    label: "Cloud+ Service Docs",
    short: "Service Docs",
    hint: "API",
    icon: Code2,
  },
  {
    to: "/guide",
    prefix: "/guide",
    label: "Cloud+ Guideline Docs",
    short: "Guideline Docs",
    hint: "User Guide",
    icon: BookOpen,
  },
];

/**
 * Switch between the two documentation experiences: the developer API docs
 * (/docs) and the customer user guide (/guide). `NavLink` prefix-matches, so
 * the tab stays active on every page below its section.
 */
export function DocsTabs({
  className,
  onNavigate,
  compact = false,
  guideHref = "/guide/en",
}: {
  /** Where the Guideline tab goes: the current guide language. */
  guideHref?: string;
  className?: string;
  onNavigate?: () => void;
  /** Short labels for narrow spaces. */
  compact?: boolean;
}) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Documentation sections"
      className={cn("bg-muted flex gap-1 rounded-lg p-1 text-sm", className)}
    >
      {TABS.map(({ to, prefix, label, short, hint, icon: Icon }) => {
        const isActive =
          pathname === prefix || pathname.startsWith(`${prefix}/`);
        return (
          <Link
            key={to}
            to={to === "/guide" ? guideHref : to}
            // The other section is a separate chunk (all its MDX). Fetch it
            // in the background so switching never waits on a download, and
            // cross-fade instead of cutting.
            prefetch="render"
            viewTransition
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-w-0 items-center justify-center gap-2 rounded-md px-3 py-1.5 font-medium whitespace-nowrap transition-colors",
              // From md up the header tabs size to their label (no truncation); the
              // narrow mobile strip and sheet split the width evenly.
              "flex-1 md:flex-none",
              isActive
                ? "bg-background text-primary shadow-sm dark:bg-card"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {compact ? (
              <span className="truncate">{hint}</span>
            ) : (
              <span className="truncate">
                <span className="xl:hidden">{short}</span>
                <span className="hidden xl:inline">{label}</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

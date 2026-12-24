import { BookOpen, Code2 } from "lucide-react";

import { cn } from "~/lib/utils";

const TABS = [
  {
    prefix: "/docs",
    label: "Cloud+ Service Docs",
    short: "Service Docs",
    hint: "API",
    icon: Code2,
  },
  {
    prefix: "/guide",
    label: "Cloud+ Guideline Docs",
    short: "Guideline Docs",
    hint: "User Guide",
    icon: BookOpen,
  },
];

/**
 * Switch between the two documentation experiences: the developer API docs
 * (/docs) and the customer user guide (/guide). A tab stays active on every
 * page below its section.
 */
export function DocsTabs({
  pathname,
  className,
  onNavigate,
  compact = false,
  guideHref,
}: {
  pathname: string;
  /** Where the Guideline tab goes: the current guide language. */
  guideHref: string;
  className?: string;
  onNavigate?: () => void;
  /** Short labels for narrow spaces. */
  compact?: boolean;
}) {
  return (
    <nav
      aria-label="Documentation sections"
      className={cn("bg-muted flex gap-1 rounded-lg p-1 text-sm", className)}
    >
      {TABS.map(({ prefix, label, short, hint, icon: Icon }) => {
        const isActive =
          pathname === prefix || pathname.startsWith(`${prefix}/`);
        return (
          <a
            key={prefix}
            href={prefix === "/guide" ? guideHref : prefix}
            // Fetch the other section in the background so switching is instant.
            data-astro-prefetch="load"
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-w-0 items-center justify-center gap-2 rounded-md px-3 py-1.5 font-medium whitespace-nowrap transition-colors",
              // From md up the header tabs size to their label (no truncation); the
              // narrow mobile strip and sheet split the width evenly.
              "flex-1 md:flex-none",
              isActive
                ? "bg-card text-primary shadow-sm"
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
          </a>
        );
      })}
    </nav>
  );
}

import { Languages } from "lucide-react";
import { Link, useLocation } from "react-router";

import { cn } from "~/lib/utils";
import { LOCALE_LABELS, LOCALES, type Locale } from "~/lib/i18n";

/**
 * English / Khmer switch for the user guide. It keeps you on the same page
 * when the other language has it, and otherwise lands on that language's
 * start page.
 */
export function LanguageSwitch({
  locale,
  otherSlugs,
  className,
  onNavigate,
  prefix = "/guide",
}: {
  locale: Locale;
  /** "/guide" or "/guide/legacy". */
  prefix?: string;
  /** Slugs that exist in the other language. */
  otherSlugs: string[];
  className?: string;
  onNavigate?: () => void;
}) {
  const { pathname } = useLocation();
  // Outside the guide (the hidden copy on the API docs) there is no page to keep.
  const slug = pathname.startsWith(`${prefix}/`)
    ? pathname
        .replace(new RegExp(`^${prefix}/${locale}/?`), "")
        .replace(/\/$/, "")
    : "";

  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        "bg-muted flex items-center gap-0.5 rounded-lg p-0.5 text-sm",
        className,
      )}
    >
      <Languages className="text-muted-foreground mx-1.5 size-4 shrink-0" />
      {LOCALES.map((code) => {
        const active = code === locale;
        const to =
          code === locale || !slug || otherSlugs.includes(slug)
            ? `${prefix}/${code}${slug ? `/${slug}` : ""}`
            : `${prefix}/${code}`;
        return (
          <Link
            key={code}
            to={to}
            lang={code}
            hrefLang={code}
            aria-current={active ? "true" : undefined}
            onClick={onNavigate}
            className={cn(
              "rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-background text-primary shadow-sm dark:bg-card"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {LOCALE_LABELS[code]}
          </Link>
        );
      })}
    </div>
  );
}

import { Languages } from "lucide-react";

import { LOCALE_LABELS, LOCALES, type Locale } from "~/lib/i18n";
import { cn } from "~/lib/utils";

/**
 * English / Khmer switch for the user guide. It keeps you on the same page
 * when the other language has it, and otherwise lands on that language's
 * start page.
 */
export function LanguageSwitch({
  locale,
  slug = "",
  inOtherLocale = false,
  className,
  onNavigate,
  prefix = "/guide",
}: {
  locale: Locale;
  /** Current page, without the prefix and locale. Empty on a start page. */
  slug?: string;
  /** Whether the other language has this page. */
  inOtherLocale?: boolean;
  /** "/guide" or "/guide/legacy". */
  prefix?: string;
  className?: string;
  onNavigate?: () => void;
}) {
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
        const keepPage = slug !== "" && (active || inOtherLocale);
        return (
          <a
            key={code}
            href={`${prefix}/${code}${keepPage ? `/${slug}` : ""}`}
            lang={code}
            hrefLang={code}
            aria-current={active ? "true" : undefined}
            onClick={onNavigate}
            className={cn(
              "rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-card text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {LOCALE_LABELS[code]}
          </a>
        );
      })}
    </div>
  );
}

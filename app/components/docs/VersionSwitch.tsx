import { History } from "lucide-react";
import { Link, useLocation } from "react-router";

import { STRINGS, type Locale } from "~/lib/i18n";
import { guidePrefix, type GuideVersion } from "~/lib/guide-version";
import { cn } from "~/lib/utils";

const VERSIONS: GuideVersion[] = ["legacy", "new"];

/**
 * v1 (legacy) / v2 (new) switch for the user guide. It keeps you on the same page when
 * the other version has it, and otherwise lands on that version's start page.
 */
export function VersionSwitch({
  version,
  locale,
  otherSlugs,
  className,
  onNavigate,
}: {
  version: GuideVersion;
  locale: Locale;
  /** Slugs that exist in the other version. */
  otherSlugs: string[];
  className?: string;
  onNavigate?: () => void;
}) {
  const t = STRINGS[locale];
  const { pathname } = useLocation();
  // Outside the guide (the hidden copy on the API docs) there is no page to keep.
  const slug = pathname.startsWith(`${guidePrefix(version)}/`)
    ? pathname
        .replace(new RegExp(`^${guidePrefix(version)}/${locale}/?`), "")
        .replace(/\/$/, "")
    : "";

  return (
    <div
      role="group"
      aria-label={t.version}
      className={cn(
        "bg-muted flex items-center gap-0.5 rounded-lg p-0.5 text-sm",
        className,
      )}
    >
      <History className="text-muted-foreground mx-1.5 size-4 shrink-0" />
      {VERSIONS.map((v) => {
        const active = v === version;
        const base = `${guidePrefix(v)}/${locale}`;
        const to =
          active || !slug || otherSlugs.includes(slug)
            ? `${base}${slug ? `/${slug}` : ""}`
            : base;
        return (
          <Link
            key={v}
            to={to}
            aria-current={active ? "true" : undefined}
            onClick={onNavigate}
            className={cn(
              "rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-background text-primary shadow-sm dark:bg-card"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {v === "new" ? t.versionNew : t.versionLegacy}
          </Link>
        );
      })}
    </div>
  );
}

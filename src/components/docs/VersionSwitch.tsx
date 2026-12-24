import { History } from "lucide-react";

import { guidePrefix, type GuideVersion } from "~/lib/guide-version";
import { STRINGS, type Locale } from "~/lib/i18n";
import { cn } from "~/lib/utils";

const VERSIONS: GuideVersion[] = ["legacy", "new"];

/**
 * v1 (legacy) / v2 (new) switch for the user guide. It keeps you on the same
 * page when the other version has it, and otherwise lands on that version's
 * start page.
 */
export function VersionSwitch({
  version,
  locale,
  slug = "",
  inOtherVersion = false,
  className,
  onNavigate,
}: {
  version: GuideVersion;
  locale: Locale;
  /** Current page, without the prefix and locale. Empty on a start page. */
  slug?: string;
  /** Whether the other version has this page. */
  inOtherVersion?: boolean;
  className?: string;
  onNavigate?: () => void;
}) {
  const t = STRINGS[locale];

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
        const keepPage = slug !== "" && (active || inOtherVersion);
        return (
          <a
            key={v}
            href={`${guidePrefix(v)}/${locale}${keepPage ? `/${slug}` : ""}`}
            aria-current={active ? "true" : undefined}
            onClick={onNavigate}
            className={cn(
              "rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-card text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {v === "new" ? t.versionNew : t.versionLegacy}
          </a>
        );
      })}
    </div>
  );
}

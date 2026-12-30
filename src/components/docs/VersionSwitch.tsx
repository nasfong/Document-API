import { History } from "lucide-react";

import { cn } from "~/lib/utils";

export type VersionLink = { label: string; href: string; active: boolean };

/** v1 / v2 switch, for the API docs and the user guide. */
export function VersionSwitch({
  label,
  versions,
  className,
  onNavigate,
}: {
  /** What the switch is called, for screen readers. */
  label: string;
  versions: VersionLink[];
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "bg-muted flex items-center gap-0.5 rounded-lg p-0.5 text-sm",
        className,
      )}
    >
      <History className="text-muted-foreground mx-1.5 size-4 shrink-0" />
      {versions.map((version) => (
        <a
          key={version.label}
          href={version.href}
          aria-current={version.active ? "true" : undefined}
          onClick={onNavigate}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors",
            version.active
              ? "bg-card text-primary shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {version.label}
        </a>
      ))}
    </div>
  );
}

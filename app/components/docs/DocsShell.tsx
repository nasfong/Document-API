import { CloudCog, Menu } from "lucide-react";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router";

import { DocsSearch } from "~/components/docs/DocsSearch";
import { DocsTabs } from "~/components/docs/DocsTabs";
import { LanguageSwitch } from "~/components/docs/LanguageSwitch";
import { Sidebar, SidebarNav } from "~/components/docs/Sidebar";
import { VersionSwitch } from "~/components/docs/VersionSwitch";
import { ThemeToggle } from "~/components/theme-toggle";
import { Button } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Separator } from "~/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import type { NavSection } from "~/lib/docs";
import { guidePrefix, type GuideVersion } from "~/lib/guide-version";
import { LocaleContext, STRINGS, type Locale } from "~/lib/i18n";

/** Same in both sections, so the header does not move when you switch. */
const BRAND = "Cloud+ Docs";

type DocsShellProps = {
  sections: NavSection[];
  /** "/docs" or "/guide". */
  basePath: string;
  /** Set for the user guide, which has a language switch. */
  locale?: Locale;
  /** Slugs that exist in the other language. */
  otherSlugs?: string[];
  /** Which user guide this is. Set together with `locale`. */
  version?: GuideVersion;
  /** Slugs that exist in the other version. */
  versionSlugs?: string[];
};

/**
 * Header, sidebar and mobile sheet shared by the API docs and the user guide.
 * The two tabs sit in the header from `md` up; below that they move into the
 * sheet and a full-width strip above the article.
 */
export function DocsShell({
  sections,
  basePath,
  locale,
  otherSlugs = [],
  version = "new",
  versionSlugs = [],
}: DocsShellProps) {
  const prefix = guidePrefix(version);
  const guideHref = `${prefix}/${locale ?? "en"}`;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <LocaleContext.Provider value={locale ?? "en"}>
    <div className="min-h-full" lang={locale}>
      <header style={{ viewTransitionName: "docs-header" }} className="bg-background/80 supports-backdrop-filter:bg-background/60 dark:bg-card dark:supports-backdrop-filter:bg-card sticky top-0 z-50 w-full border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          {/* Mobile: the whole sidebar in a sheet. Hidden once the real
              sidebar appears at lg. */}
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <SheetHeader className="border-b">
                <SheetTitle className="flex items-center gap-2">
                  <CloudCog className="text-primary size-5" />
                  {BRAND}
                </SheetTitle>
              </SheetHeader>
              <div className="px-4 pt-4">
                <DocsTabs
                  compact
                  guideHref={guideHref}
                  onNavigate={() => setMobileNavOpen(false)}
                />
                {locale ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <LanguageSwitch
                      locale={locale}
                      otherSlugs={otherSlugs}
                      prefix={prefix}
                      className="w-fit"
                      onNavigate={() => setMobileNavOpen(false)}
                    />
                    <VersionSwitch
                      version={version}
                      locale={locale}
                      otherSlugs={versionSlugs}
                      className="w-fit"
                      onNavigate={() => setMobileNavOpen(false)}
                    />
                  </div>
                ) : null}
              </div>
              <ScrollArea
                className={`px-4 pb-8 [&_[data-radix-scroll-area-viewport]>div]:!block ${locale ? "h-[calc(100vh-13rem)] max-sm:h-[calc(100vh-17rem)]" : "h-[calc(100vh-9rem)]"}`}
              >
                <SidebarNav
                  sections={sections}
                  basePath={basePath}
                  onNavigate={() => setMobileNavOpen(false)}
                />
              </ScrollArea>
            </SheetContent>
          </Sheet>

          <Link to={basePath} className="flex shrink-0 items-center gap-2">
            <CloudCog className="text-primary size-5" />
            <span className="font-semibold max-md:inline md:hidden lg:inline">
              {BRAND}
            </span>
          </Link>

          <DocsTabs className="ml-4 hidden md:flex" guideHref={guideHref} />

          <div className="flex flex-1 items-center justify-end gap-2">
            <DocsSearch sections={sections} basePath={basePath} />
            {locale ? (
              <>
                <VersionSwitch
                  version={version}
                  locale={locale}
                  otherSlugs={versionSlugs}
                  className="hidden xl:flex"
                />
                <LanguageSwitch
                  locale={locale}
                  otherSlugs={otherSlugs}
                  prefix={prefix}
                  className="hidden sm:flex"
                />
              </>
            ) : (
              // Invisible copy of the switch: keeps search and the theme
              // button in the same place on both sections.
              <div aria-hidden inert className="pointer-events-none hidden items-center gap-2 opacity-0 sm:flex">
                <VersionSwitch
                  version="new"
                  locale="en"
                  otherSlugs={[]}
                  className="hidden xl:flex"
                />
                <LanguageSwitch locale="en" otherSlugs={[]} />
              </div>
            )}
            <Separator orientation="vertical" className="hidden h-6 sm:block" />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:flex lg:gap-8">
        <aside className="hidden lg:block lg:w-64 lg:shrink-0">
          <div className="sticky top-16">
            <Sidebar sections={sections} basePath={basePath} />
          </div>
        </aside>

        <main className="min-w-0 flex-1 py-10">
          <DocsTabs className="mb-6 md:hidden" guideHref={guideHref} />
          {locale ? (
            <div className="mb-6 flex flex-wrap gap-2 xl:hidden">
              <LanguageSwitch
                locale={locale}
                otherSlugs={otherSlugs}
                prefix={prefix}
                className="w-fit sm:hidden"
              />
              <VersionSwitch
                version={version}
                locale={locale}
                otherSlugs={versionSlugs}
                className="w-fit"
              />
            </div>
          ) : null}
          {locale && version === "legacy" ? (
            <LegacyBanner locale={locale} versionSlugs={versionSlugs} />
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
    </LocaleContext.Provider>
  );
}

/** Shown on every legacy page: it describes the old dashboard. */
function LegacyBanner({
  locale,
  versionSlugs,
}: {
  locale: Locale;
  versionSlugs: string[];
}) {
  const t = STRINGS[locale];
  const { pathname } = useLocation();
  const slug = pathname.replace(`/guide/legacy/${locale}`, "").replace(/^\/|\/$/g, "");
  const to =
    slug && versionSlugs.includes(slug) ? `/guide/${locale}/${slug}` : `/guide/${locale}`;
  return (
    <div
      role="note"
      className="border-amber-500/40 bg-amber-500/10 dark:border-warning/40 dark:bg-warning-bg mb-8 flex flex-col gap-1 rounded-lg border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
    >
      <p>
        <strong className="font-semibold">{t.legacyBannerTitle}</strong>{" "}
        <span className="text-muted-foreground">{t.legacyBannerBody}</span>
      </p>
      <Link to={to} className="text-primary shrink-0 font-medium">
        {t.legacyBannerLink} →
      </Link>
    </div>
  );
}

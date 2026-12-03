import { CloudCog, Menu } from "lucide-react";
import { useState } from "react";
import { Link, Outlet } from "react-router";

import { DocsSearch } from "~/components/docs/DocsSearch";
import { DocsTabs } from "~/components/docs/DocsTabs";
import { LanguageSwitch } from "~/components/docs/LanguageSwitch";
import { Sidebar, SidebarNav } from "~/components/docs/Sidebar";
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
import { LocaleContext, type Locale } from "~/lib/i18n";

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
}: DocsShellProps) {
  const guideHref = `/guide/${locale ?? "en"}`;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <LocaleContext.Provider value={locale ?? "en"}>
    <div className="min-h-full" lang={locale}>
      <header style={{ viewTransitionName: "docs-header" }} className="bg-background/80 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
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
                  <LanguageSwitch
                    locale={locale}
                    otherSlugs={otherSlugs}
                    className="mt-2 w-fit"
                    onNavigate={() => setMobileNavOpen(false)}
                  />
                ) : null}
              </div>
              <ScrollArea
                className={`px-4 pb-8 [&_[data-radix-scroll-area-viewport]>div]:!block ${locale ? "h-[calc(100vh-13rem)]" : "h-[calc(100vh-9rem)]"}`}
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
              <LanguageSwitch
                locale={locale}
                otherSlugs={otherSlugs}
                className="hidden sm:flex"
              />
            ) : (
              // Invisible copy of the switch: keeps search and the theme
              // button in the same place on both sections.
              <div aria-hidden inert className="pointer-events-none hidden opacity-0 sm:block">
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
            <LanguageSwitch
              locale={locale}
              otherSlugs={otherSlugs}
              className="mb-6 w-fit sm:hidden"
            />
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
    </LocaleContext.Provider>
  );
}

import { CloudCog, Menu } from "lucide-react";
import { useState } from "react";

import { DocsTabs } from "~/components/docs/DocsTabs";
import { LanguageSwitch } from "~/components/docs/LanguageSwitch";
import { SidebarNav } from "~/components/docs/SidebarNav";
import { VersionSwitch, type VersionLink } from "~/components/docs/VersionSwitch";
import { Button } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { STRINGS, type Locale } from "~/lib/i18n";
import type { NavSection } from "~/lib/navigation";

/** The whole sidebar in a sheet, below `lg` where the real one is hidden. */
export function MobileNav({
  brand,
  sections,
  basePath,
  pathname,
  tabHrefs,
  versions,
  guide,
}: {
  brand: string;
  sections: NavSection[];
  basePath: string;
  pathname: string;
  tabHrefs: { docs: string; guide: string };
  versions?: VersionLink[];
  /** Set on the user guide, which has a language switch. */
  guide?: {
    locale: Locale;
    prefix: string;
    slug: string;
    inOtherLocale: boolean;
  };
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  // What the header, tabs and switches above the list take. On a phone the
  // guide's two switches need two rows.
  const listHeight = guide
    ? "h-[calc(100vh-13rem)] max-sm:h-[calc(100vh-17rem)]"
    : versions
      ? "h-[calc(100vh-13rem)]"
      : "h-[calc(100vh-9rem)]";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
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
            {brand}
          </SheetTitle>
        </SheetHeader>
        <div className="px-4 pt-4">
          <DocsTabs
            compact
            active={guide ? "guide" : "docs"}
            hrefs={tabHrefs}
            onNavigate={close}
          />
          {versions ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {guide ? (
                <LanguageSwitch
                  locale={guide.locale}
                  slug={guide.slug}
                  inOtherLocale={guide.inOtherLocale}
                  prefix={guide.prefix}
                  className="w-fit"
                  onNavigate={close}
                />
              ) : null}
              <VersionSwitch
                label={STRINGS[guide?.locale ?? "en"].version}
                versions={versions}
                className="w-fit"
                onNavigate={close}
              />
            </div>
          ) : null}
        </div>
        <ScrollArea
          className={`px-4 pb-8 [&_[data-radix-scroll-area-viewport]>div]:!block ${listHeight}`}
        >
          <SidebarNav
            sections={sections}
            basePath={basePath}
            pathname={pathname}
            onNavigate={close}
          />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

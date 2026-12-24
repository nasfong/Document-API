import { CloudCog, Menu } from "lucide-react";
import { useState } from "react";

import { DocsTabs } from "~/components/docs/DocsTabs";
import { LanguageSwitch } from "~/components/docs/LanguageSwitch";
import { SidebarNav } from "~/components/docs/SidebarNav";
import { VersionSwitch } from "~/components/docs/VersionSwitch";
import { Button } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import type { GuideVersion } from "~/lib/guide-version";
import type { Locale } from "~/lib/i18n";
import type { NavSection } from "~/lib/navigation";

/** The whole sidebar in a sheet, below `lg` where the real one is hidden. */
export function MobileNav({
  brand,
  sections,
  basePath,
  pathname,
  guideHref,
  guide,
}: {
  brand: string;
  sections: NavSection[];
  basePath: string;
  pathname: string;
  guideHref: string;
  /** Set on the user guide, which has language and version switches. */
  guide?: {
    locale: Locale;
    version: GuideVersion;
    prefix: string;
    slug: string;
    inOtherLocale: boolean;
    inOtherVersion: boolean;
  };
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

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
            pathname={pathname}
            guideHref={guideHref}
            onNavigate={close}
          />
          {guide ? (
            <div className="mt-2 flex flex-wrap gap-2">
              <LanguageSwitch
                locale={guide.locale}
                slug={guide.slug}
                inOtherLocale={guide.inOtherLocale}
                prefix={guide.prefix}
                className="w-fit"
                onNavigate={close}
              />
              <VersionSwitch
                version={guide.version}
                locale={guide.locale}
                slug={guide.slug}
                inOtherVersion={guide.inOtherVersion}
                className="w-fit"
                onNavigate={close}
              />
            </div>
          ) : null}
        </div>
        <ScrollArea
          className={`px-4 pb-8 [&_[data-radix-scroll-area-viewport]>div]:!block ${guide ? "h-[calc(100vh-13rem)] max-sm:h-[calc(100vh-17rem)]" : "h-[calc(100vh-9rem)]"}`}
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

import { CloudCog, Menu } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLoaderData } from "react-router";

import { DocsSearch } from "~/components/docs/DocsSearch";
import { Sidebar, SidebarNav } from "~/components/docs/Sidebar";
import { ThemeToggle } from "~/components/theme-toggle";
import { Button } from "~/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "~/components/ui/navigation-menu";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Separator } from "~/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { getNavigation } from "~/lib/docs";
import { cn } from "~/lib/utils";

export function loader() {
  return { sections: getNavigation() };
}

export default function DocsLayout() {
  const { sections } = useLoaderData<typeof loader>();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-full">
      <header className="bg-background/80 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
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
                  Cloud Service Docs
                </SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-5rem)] px-4 pb-8">
                <SidebarNav
                  sections={sections}
                  onNavigate={() => setMobileNavOpen(false)}
                />
              </ScrollArea>
            </SheetContent>
          </Sheet>

          <Link to="/docs" className="flex shrink-0 items-center gap-2">
            <CloudCog className="text-primary size-5" />
            <span className="font-semibold">Cloud Service Docs</span>
          </Link>

          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              {sections.map((section) => (
                <NavigationMenuItem key={section.title}>
                  <NavigationMenuLink asChild>
                    <NavLink
                      to={`/docs/${section.items[0]?.slug ?? ""}`}
                      className={({ isActive }) =>
                        cn(
                          "text-muted-foreground hover:text-foreground px-3 py-1.5 text-sm font-medium",
                          isActive && "text-foreground",
                        )
                      }
                    >
                      {section.title}
                    </NavLink>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          <div className="flex flex-1 items-center justify-end gap-2">
            <DocsSearch sections={sections} />
            <Separator orientation="vertical" className="hidden h-6 sm:block" />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:flex lg:gap-8">
        <aside className="hidden lg:block lg:w-60 lg:shrink-0">
          <div className="sticky top-16">
            <Sidebar sections={sections} />
          </div>
        </aside>

        <main className="min-w-0 flex-1 py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

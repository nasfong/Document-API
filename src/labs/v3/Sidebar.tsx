import { Menu, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { cn } from "~/lib/utils";

import type { NavLink, Service } from "./data";

type Props = { guides: NavLink[]; services: Service[]; pathname: string };

const HEADING = "mb-2 px-2 text-xs font-medium tracking-wider uppercase";

function Item({
  link,
  pathname,
  onNavigate,
}: {
  link: NavLink;
  pathname: string;
  onNavigate?: () => void;
}) {
  const isActive = link.href === pathname;
  return (
    <li>
      <a
        href={link.href}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "block rounded-md px-3 py-1.5 leading-snug transition-colors",
          isActive
            ? "bg-accent text-accent-foreground font-medium"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        {link.title}
      </a>
    </li>
  );
}

function Nav({
  guides,
  services,
  pathname,
  onNavigate,
}: Props & { onNavigate?: () => void }) {
  const nav = useRef<HTMLElement>(null);
  const [search, setSearch] = useState("");
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) =>
    words.every((word) => text.toLowerCase().includes(word));

  const shownGuides = guides.filter((guide) => matches(guide.title));
  const shownServices = services
    .map((service) => ({
      ...service,
      groups: service.groups
        .map((group) => ({
          ...group,
          operations: group.operations.filter((operation) =>
            matches(`${operation.title} ${operation.name}`),
          ),
        }))
        .filter((group) => group.operations.length > 0),
    }))
    .filter((service) => service.groups.length > 0);

  useEffect(() => {
    // After BaseLayout.astro has put back the scroll position.
    const frame = requestAnimationFrame(() =>
      nav.current
        ?.querySelector('[aria-current="page"]')
        ?.scrollIntoView({ block: "nearest" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div className="flex h-full flex-col text-sm">
      <label className="bg-card focus-within:ring-ring mx-1 flex shrink-0 items-center gap-2 rounded-lg border px-3 focus-within:ring-2">
        <Search className="text-muted-foreground size-4 shrink-0" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Filter by name…"
          aria-label="Filter guides and operations by name"
          className="placeholder:text-muted-foreground w-full bg-transparent py-2 outline-none"
        />
      </label>

      <ScrollArea className="mt-5 min-h-0 flex-1 pr-3 [&_[data-radix-scroll-area-viewport]>div]:!block">
        <nav ref={nav} aria-label="Service Docs V3" className="space-y-6 pb-6">
          {shownGuides.length > 0 ? (
            <div>
              <p className={HEADING}>Guides</p>
              <ul className="space-y-0.5">
                {shownGuides.map((guide) => (
                  <Item
                    key={guide.href}
                    link={guide}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                ))}
              </ul>
            </div>
          ) : null}

          {shownServices.length > 0 ? (
            <div>
              <a
                href="/docs-v3/reference"
                onClick={onNavigate}
                className={cn(HEADING, "hover:text-primary block")}
              >
                API Reference
              </a>
              {shownServices.map((service) => (
                <details
                  // A new key resets what was opened by hand.
                  key={`${service.title} ${words.length > 0}`}
                  open={
                    words.length > 0 ||
                    service.groups.some((group) =>
                      group.operations.some(({ href }) => href === pathname),
                    )
                  }
                >
                  <summary className="hover:bg-muted cursor-pointer rounded-md px-2 py-1.5 font-medium">
                    {service.title}
                  </summary>
                  <div className="mb-3 ml-3 space-y-2 border-l pl-2">
                    {service.groups.map((group) => (
                      <div key={group.title}>
                        <p className="text-muted-foreground px-3 pt-2 pb-1 text-xs">
                          {group.title}
                        </p>
                        <ul className="space-y-0.5">
                          {group.operations.map((operation) => (
                            <Item
                              key={operation.href}
                              link={operation}
                              pathname={pathname}
                              onNavigate={onNavigate}
                            />
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          ) : null}

          {shownGuides.length + shownServices.length === 0 ? (
            <p className="text-muted-foreground px-2">Nothing found.</p>
          ) : null}
        </nav>
      </ScrollArea>
    </div>
  );
}

export function Sidebar(props: Props) {
  return (
    <div className="h-[calc(100vh-4rem)] pt-8">
      <Nav {...props} />
    </div>
  );
}

/** The sidebar as a menu, for small screens. */
export function MobileMenu(props: Props) {
  const [open, setOpen] = useState(false);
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
      <SheetContent side="left" className="flex w-80 flex-col gap-0 p-0">
        <SheetHeader className="border-b">
          <SheetTitle>Service Docs V3</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 px-3 pt-4">
          <Nav {...props} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

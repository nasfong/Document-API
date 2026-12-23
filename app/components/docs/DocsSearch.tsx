import { Search } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "~/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import type { NavSection } from "~/lib/docs";
import { LocaleContext, STRINGS } from "~/lib/i18n";

/**
 * Title search over the bundled doc registry. It deliberately does not index
 * body text: the MDX compiles to React components, so there is no prose string
 * to search without shipping a separate index, and the site is small enough
 * that titles are enough.
 */
export function DocsSearch({
  sections,
  basePath = "/docs",
}: {
  sections: NavSection[];
  basePath?: string;
}) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  // The guide provides a locale; the API docs do not.
  const isGuide = basePath.startsWith("/guide");
  const t = STRINGS[useContext(LocaleContext)];

  // The shortcut hint: ⌘K on Apple devices, Ctrl K elsewhere. Both keys already
  // work (see below); this only changes the label. Detected after mount so the
  // server and first client render agree.
  const [modKey, setModKey] = useState("⌘");
  useEffect(() => {
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ?? navigator.platform;
    if (!/mac|iphone|ipad|ipod/i.test(platform)) setModKey("Ctrl");
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(slug: string) {
    setOpen(false);
    navigate(`${basePath}/${slug}`);
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label={isGuide ? t.searchLabel : "Search documentation"}
        className="text-muted-foreground relative h-9 w-9 shrink-0 justify-center px-0 font-normal sm:w-56 sm:justify-start sm:px-3 md:w-9 md:justify-center md:px-0 lg:w-64 lg:justify-start lg:px-3 dark:bg-background dark:hover:bg-accent"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline md:hidden lg:inline">
          {isGuide ? t.searchButton : "Search docs…"}
        </span>
        <kbd className="bg-muted pointer-events-none absolute top-1/2 right-1.5 hidden h-5 -translate-y-1/2 items-center gap-0.5 rounded border px-1.5 font-mono text-[10px] font-medium select-none sm:flex md:hidden lg:flex">
          <span className={modKey === "⌘" ? "text-xs" : undefined}>{modKey}</span>K
        </kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={isGuide ? t.searchLabel : "Search documentation"}
        description={isGuide ? t.searchDescription : "Jump to any page"}
      >
        <CommandInput
          placeholder={isGuide ? t.searchPlaceholder : "Search documentation…"}
        />
        <CommandList>
          <CommandEmpty>{isGuide ? t.noResults : "No results found."}</CommandEmpty>
          {sections.map((section) => (
            <CommandGroup key={section.title} heading={section.title}>
              {section.items.map((item) => (
                <CommandItem
                  key={item.slug}
                  // cmdk matches on this, not on the rendered children, so the
                  // section name has to be in here for "storage buckets" to
                  // find a page titled just "Buckets".
                  value={`${section.title} ${item.title} ${item.slug}`}
                  onSelect={() => go(item.slug)}
                >
                  <div className="flex min-w-0 flex-col">
                    <span>{item.title}</span>
                    {item.description ? (
                      <span className="text-muted-foreground truncate text-xs">
                        {item.description}
                      </span>
                    ) : null}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}

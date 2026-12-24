import { navigate } from "astro:transitions/client";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "~/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import { STRINGS, type Locale } from "~/lib/i18n";
import type { NavSection } from "~/lib/navigation";

type Result = {
  title: string;
  /** The section, plus the GraphQL name for an operation. */
  detail: string;
  /** Page slug, with the heading's hash for an operation. */
  target: string;
};

/**
 * Pages and operations that contain every word typed, best match first: title
 * starts with the words, then title has them all, then they are in the
 * section, GraphQL name or URL. Not left to cmdk: its fuzzy match put "Delete
 * Bucket" above "Delete Stack" for "delete stack", and it doesn't rank across
 * groups.
 */
function findResults(sections: NavSection[], query: string): Result[] {
  const words = query.toLowerCase().trim().split(/\s+/);
  const hasAll = (text: string) => words.every((word) => text.includes(word));

  const pages: Result[] = [];
  const operations: Result[] = [];
  for (const section of sections) {
    for (const item of section.items) {
      pages.push({ title: item.title, detail: section.title, target: item.slug });
      for (const { id, title, name } of item.operations ?? []) {
        operations.push({
          title,
          detail: `${section.title} · ${name}`,
          target: `${item.slug}#${id}`,
        });
      }
    }
  }

  function rank({ title, detail, target }: Result): number {
    const name = title.toLowerCase();
    if (name.startsWith(words.join(" "))) return 0;
    if (hasAll(name)) return 1;
    return hasAll(`${name} ${detail} ${target}`.toLowerCase()) ? 2 : 3;
  }
  // The sort is stable, so within a rank pages come before operations.
  return [...pages, ...operations]
    .map((result) => ({ result, rank: rank(result) }))
    .filter(({ rank }) => rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map(({ result }) => result);
}

/**
 * Title search over the current section's pages, and on the API docs over
 * their operations, by title or GraphQL name. It deliberately does not
 * index body text: that would mean shipping a separate index, and the site is
 * small enough that titles are enough.
 */
export function DocsSearch({
  sections,
  basePath,
  locale,
}: {
  sections: NavSection[];
  basePath: string;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const t = STRINGS[locale];
  const results = query.trim() ? findResults(sections, query) : undefined;

  // Every search starts empty.
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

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
    void navigate(`${basePath}/${slug}`);
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label={t.searchLabel}
        className="border-input text-muted-foreground relative h-9 w-9 shrink-0 justify-center px-0 font-normal sm:w-56 sm:justify-start sm:px-3 md:w-9 md:justify-center md:px-0 lg:w-64 lg:justify-start lg:px-3 dark:bg-background dark:hover:bg-accent"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline md:hidden lg:inline">
          {t.searchButton}
        </span>
        <kbd className="bg-muted pointer-events-none absolute top-1/2 right-1.5 hidden h-5 -translate-y-1/2 items-center gap-0.5 rounded border px-1.5 font-mono text-[10px] font-medium select-none sm:flex md:hidden lg:flex">
          <span className={modKey === "⌘" ? "text-xs" : undefined}>{modKey}</span>K
        </kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={t.searchLabel}
        description={t.searchDescription}
        shouldFilter={false}
      >
        <CommandInput
          placeholder={t.searchPlaceholder}
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>{t.noResults}</CommandEmpty>
          {results ? (
            <CommandGroup>
              {results.map(({ title, detail, target }) => (
                <CommandItem
                  key={target}
                  value={target}
                  onSelect={() => go(target)}
                >
                  <div className="flex min-w-0 flex-col">
                    <span>{title}</span>
                    <span className="text-muted-foreground truncate text-xs">
                      {detail}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : (
            sections.map((section) => (
              <CommandGroup key={section.title} heading={section.title}>
                {section.items.map((item) => (
                  <CommandItem
                    key={item.slug}
                    value={item.slug}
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
            ))
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}

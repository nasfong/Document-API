import { ScrollArea } from "~/components/ui/scroll-area";
import { useActiveHeading } from "~/lib/use-active-heading";
import { cn } from "~/lib/utils";

export type TocHeading = { id: string; text: string };

/** On-page navigation. DocArticle.astro passes the page's h2 headings. */
export function TableOfContents({
  title,
  headings,
}: {
  title: string;
  headings: TocHeading[];
}) {
  const { activeId, onHeadingClick } = useActiveHeading(headings);

  return (
    <nav className="text-sm">
      <p className="text-foreground mb-3 text-xs font-medium tracking-wider uppercase">
        {title}
      </p>
      <ScrollArea className="max-h-[calc(100vh-12rem)]">
        <ul className="border-border space-y-1.5 border-l">
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                onClick={(event) => onHeadingClick(event, heading.id)}
                className={cn(
                  "-ml-px block border-l py-0.5 pl-4 leading-snug transition-colors",
                  heading.id === activeId
                    ? "border-primary text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground border-transparent",
                )}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </nav>
  );
}

import { SidebarNav } from "~/components/docs/SidebarNav";
import { ScrollArea } from "~/components/ui/scroll-area";
import type { NavSection } from "~/lib/navigation";

/** Desktop sidebar: sticky, independently scrollable beside the article. */
export function Sidebar(props: {
  sections: NavSection[];
  basePath: string;
  pathname: string;
}) {
  return (
    <ScrollArea className="h-[calc(100vh-5rem)] py-8 pr-4 [&_[data-radix-scroll-area-viewport]>div]:!block">
      <SidebarNav {...props} />
    </ScrollArea>
  );
}

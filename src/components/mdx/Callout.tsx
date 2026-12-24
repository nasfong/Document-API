import { Info, TriangleAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { cn } from "~/lib/utils";

const KINDS = {
  note: {
    Icon: Info,
    className:
      "border-primary/50 bg-accent [&>svg]:text-accent-foreground",
  },
  warning: {
    Icon: TriangleAlert,
    className:
      "border-warning/40 border-l-warning bg-warning-bg [&>svg]:text-warning",
  },
};

/**
 * The box behind `<Note>` and `<Warning>`. The `[&>*:first-child]` resets
 * matter because the children come from MDX: they are always <p> elements
 * carrying prose margins that would otherwise push the text away from the box
 * edges.
 */
export function Callout({
  kind,
  label,
  children,
}: {
  kind: keyof typeof KINDS;
  label: string;
  children?: React.ReactNode;
}) {
  const { Icon, className } = KINDS[kind];
  return (
    <Alert className={cn("my-6 border-l-4", className)}>
      <Icon />
      <AlertTitle>{label}</AlertTitle>
      <AlertDescription className="text-foreground [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {/* AlertDescription is a grid: without this wrapper every bold word
            or link in a one-line callout lands on its own line. */}
        <div>{children}</div>
      </AlertDescription>
    </Alert>
  );
}

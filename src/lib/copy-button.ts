import { cn } from "~/lib/utils";

export type CopyState = "idle" | "copied" | "failed";

export const COPY_TEXT: Record<CopyState, { text: string; label: string }> = {
  idle: { text: "Copy", label: "Copy code" },
  copied: { text: "Copied", label: "Copied" },
  failed: { text: "Failed", label: "Copy failed" },
};

/** Classes of a code block's copy button. Shared by the markup in
 *  CodeBlock.astro and its script, which swaps them after a click. */
export function copyButtonClass(state: CopyState): string {
  return cn(
    "ml-auto inline-flex h-7 items-center gap-1.5 rounded-md border border-code-border bg-code-bar px-2 text-xs font-medium transition-colors",
    "hover:border-code-key hover:bg-code-hover",
    "focus-visible:ring-2 focus-visible:ring-code-key focus-visible:outline-none",
    state === "idle" && "text-code-key",
    state === "copied" && "text-emerald-400 hover:text-emerald-300",
    state === "failed" && "text-red-400 hover:text-red-300",
  );
}

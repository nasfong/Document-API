import { Check, Copy, X } from "lucide-react";
import { isValidElement, useEffect, useRef, useState } from "react";

import { cn } from "~/lib/utils";

/** Badge text per fence language. Unlisted languages show uppercased. */
const LANGUAGE_LABELS: Record<string, string> = {
  bash: "Bash",
  graphql: "GraphQL",
  http: "HTTP",
  json: "JSON",
  text: "Text",
};

/** Reads `language-xxx` off the <code> element MDX puts inside every fence. */
function languageLabel(children: React.ReactNode): string | undefined {
  if (!isValidElement<{ className?: unknown }>(children)) return undefined;
  const { className } = children.props;
  if (typeof className !== "string") return undefined;
  const language = /\blanguage-([\w-]+)/.exec(className)?.[1];
  if (!language) return undefined;
  return LANGUAGE_LABELS[language] ?? language.toUpperCase();
}

/**
 * The async clipboard API only exists on secure origins (https, localhost).
 * When the site is opened over plain http, e.g. by LAN IP, fall back to a
 * hidden textarea and the older `execCommand("copy")`.
 */
async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or document not focused: try the fallback.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  return copied;
}

type CopyState = "idle" | "copied" | "failed";

/**
 * Replaces MDX's <pre> so every fenced block gets a header row with a language
 * badge and a copy button. The row sits above the code rather than floating
 * over it: a floating button permanently hid the end of a long first line,
 * since it stays put while the code scrolls. The toolbar is a <span> because
 * <pre> only allows phrasing content.
 *
 * Copies the <code> element's text, so the badge and button labels are never
 * included. The trailing newline that MDX adds to every block is dropped.
 */
export function CodeBlock({ children, ...props }: React.ComponentProps<"pre">) {
  const preRef = useRef<HTMLPreElement>(null);
  const [state, setState] = useState<CopyState>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const label = languageLabel(children);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function handleCopy() {
    const code = preRef.current?.querySelector("code") ?? preRef.current;
    const text = (code?.textContent ?? "").replace(/\n$/, "");
    const copied = await copyText(text);
    setState(copied ? "copied" : "failed");
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <pre ref={preRef} {...props}>
      <span className="docs-code-toolbar">
        {label ? <span className="docs-code-language">{label}</span> : null}
        <button
          type="button"
          onClick={handleCopy}
          aria-label={
            state === "copied"
              ? "Copied"
              : state === "failed"
                ? "Copy failed"
                : "Copy code"
          }
          title="Copy code"
          className={cn(
            "ml-auto inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-medium text-slate-300 transition-colors",
            "hover:border-slate-600 hover:bg-slate-800 hover:text-slate-100",
            "focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none",
            "dark:border-border dark:bg-code-bar dark:hover:border-code-key dark:hover:bg-accent dark:focus-visible:ring-code-key",
            state === "idle" && "dark:text-code-key",
            state === "copied" && "border-emerald-700 text-emerald-400 hover:text-emerald-300",
            state === "failed" && "border-red-800 text-red-400 hover:text-red-300",
          )}
        >
          {state === "copied" ? (
            <Check className="size-3.5" aria-hidden />
          ) : state === "failed" ? (
            <X className="size-3.5" aria-hidden />
          ) : (
            <Copy className="size-3.5" aria-hidden />
          )}
          <span>
            {state === "copied"
              ? "Copied"
              : state === "failed"
                ? "Failed"
                : "Copy"}
          </span>
        </button>
      </span>
      {children}
    </pre>
  );
}

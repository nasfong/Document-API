import { Link } from "react-router";
import type { MDXComponents } from "mdx/types";

import { isModifiedClick, scrollToHash } from "~/lib/scroll-to-hash";

type CalloutProps = { children: React.ReactNode };

function Callout({
  tone,
  label,
  icon,
  children,
}: CalloutProps & { tone: string; label: string; icon: React.ReactNode }) {
  return (
    <div className={`my-6 rounded-lg border-l-4 px-4 py-3 text-sm ${tone}`}>
      <p className="mb-1 flex items-center gap-1.5 font-semibold">
        {icon}
        {label}
      </p>
      <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 11-2 0 1 1 0 012 0zm-2 3a1 1 0 011-1h.5a1 1 0 011 1v3a1 1 0 11-2 0v-3z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
      <path
        fillRule="evenodd"
        d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a1 1 0 011 1v3a1 1 0 11-2 0V7a1 1 0 011-1zm0 8a1 1 0 100-2 1 1 0 000 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Callout used in MDX as `<Note>...</Note>`. */
export function Note({ children }: CalloutProps) {
  return (
    <Callout
      tone="border-sky-400 bg-sky-50 text-sky-900"
      label="Note"
      icon={<InfoIcon />}
    >
      {children}
    </Callout>
  );
}

/** Callout used in MDX as `<Warning>...</Warning>`. */
export function Warning({ children }: CalloutProps) {
  return (
    <Callout
      tone="border-amber-400 bg-amber-50 text-amber-900"
      label="Heads up"
      icon={<AlertIcon />}
    >
      {children}
    </Callout>
  );
}

/**
 * Internal links use client-side navigation, in-page anchors scroll directly
 * (see `scrollToHash`), and external links stay plain. This also covers the
 * `#` anchors that rehype-autolink-headings adds to each heading.
 */
function Anchor({ href = "", ...props }: React.ComponentProps<"a">) {
  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        onClick={(event) => {
          if (isModifiedClick(event)) return;
          if (scrollToHash(href)) event.preventDefault();
        }}
        {...props}
      />
    );
  }
  if (href.startsWith("/")) {
    return <Link to={href} {...props} />;
  }
  return <a href={href} {...props} />;
}

export const mdxComponents: MDXComponents = {
  a: Anchor,
  Note,
  Warning,
};

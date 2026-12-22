import { Info, TriangleAlert } from "lucide-react";
import { Link } from "react-router";
import type { MDXComponents } from "mdx/types";

import { CodeBlock } from "~/components/docs/CodeBlock";
import { Screenshot, VideoGuide } from "~/components/docs/guide-components";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { useStrings } from "~/lib/i18n";
import { isModifiedClick, scrollToHash } from "~/lib/scroll-to-hash";
import { cn } from "~/lib/utils";

type CalloutProps = { children: React.ReactNode };

/**
 * Both callouts are shadcn `Alert`s. The `[&>*:first-child]` resets matter
 * because the children come from MDX: they are always <p> elements carrying
 * prose margins that would otherwise push the text away from the box edges.
 */
function Callout({
  className,
  label,
  icon,
  children,
}: CalloutProps & { className: string; label: string; icon: React.ReactNode }) {
  return (
    <Alert className={cn("my-6 border-l-4", className)}>
      {icon}
      <AlertTitle>{label}</AlertTitle>
      <AlertDescription className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {/* AlertDescription is a grid: without this wrapper every bold word
            or link in a one-line callout lands on its own line. */}
        <div>{children}</div>
      </AlertDescription>
    </Alert>
  );
}

/** Callout used in MDX as `<Note>...</Note>`. */
export function Note({ children }: CalloutProps) {
  const t = useStrings();
  return (
    <Callout
      className="border-primary/50 bg-primary/5 [&>svg]:text-primary"
      label={t.note}
      icon={<Info />}
    >
      {children}
    </Callout>
  );
}

/** Callout used in MDX as `<Warning>...</Warning>`. */
export function Warning({ children }: CalloutProps) {
  const t = useStrings();
  return (
    <Callout
      className="border-l-amber-500 bg-amber-500/5 [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400"
      label={t.warning}
      icon={<TriangleAlert />}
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

/**
 * Every MDX table sits in its own scroll container. A table with long type
 * names (e.g. `mysabay_chatbot_MongoObjectIdFilter`) is wider than the article
 * column; without the wrapper it spilled under the "On this page" sidebar.
 * Border and rounding live on the wrapper so they stay put while it scrolls.
 */
function Table(props: React.ComponentProps<"table">) {
  return (
    <div className="docs-table-wrap">
      <table {...props} />
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  a: Anchor,
  pre: CodeBlock,
  table: Table,
  Note,
  Warning,
  // User-guide components (content/guide).
  Screenshot,
  VideoGuide,
};

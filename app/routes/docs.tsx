import { useLoaderData } from "react-router";

import { DocsShell } from "~/components/docs/DocsShell";
import { getNavigation } from "~/lib/docs";

export function loader() {
  return { sections: getNavigation() };
}

export default function DocsLayout() {
  const { sections } = useLoaderData<typeof loader>();
  return (
    <DocsShell
      sections={sections}
      basePath="/docs"
      title="Cloud+ Service Docs"
    />
  );
}

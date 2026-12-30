import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { glob, type Loader } from "astro/loaders";

import { fetchSchema, type Schema } from "./schema";
import { operationMdx } from "./schema-mdx";

const GATEWAY = "https://cloud-gateway.testing.sabay.com/graphql";
const OUTPUT = ".astro/docs-v2/";

/** Section folder by the prefix of an operation's name. A new prefix needs no
 *  entry: its first word gets a section of its own. Add one to join a section or
 *  to name it in lib/docs.ts. */
const FOLDERS = new Map([
  ["s3", "storage"],
  ["storage_cache", "storage-cache"],
  ["streaming", "live-streaming"],
  ["container", "run-app"],
  ["db", "database"],
  ["sb", "subscriptions"],
  ["sso", "account"],
  ["api_key", "api-keys"],
  ["iam", "organizations"],
  ["instance", "vps"],
  ["campaign", "campaigns"],
  ["checkout", "payments"],
  ["invoice", "payments"],
  ["store", "payments"],
]);

const ACRONYMS =
  /^(api|cms|cors|db|dns|iam|id|ip|otp|sms|ssh|ssl|url|vm)(s?)$/i;

type NamedOperation = {
  /** The operation's key in the schema. */
  key: string;
  title: string;
  /** What it works on, in lowercase: "bucket policies" for
   *  s3_getBucketPolicies. */
  resource: string;
};

type Page = {
  frontmatter: { title: string; order: number };
  operations: NamedOperation[];
};

/** "listSshKeys" -> ["List", "SSH", "Keys"] */
function toWords(name: string): string[] {
  return name
    .replaceAll("_", " ")
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    // Not before a plural: "listPublicIPs" ends in "IPs".
    .replace(/([A-Z])([A-Z](?!s(?![a-z]))[a-z])/g, "$1 $2")
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      const [, acronym, plural] = word.match(ACRONYMS) ?? [];
      return acronym
        ? acronym.toUpperCase() + plural
        : word.charAt(0).toUpperCase() + word.slice(1);
    });
}

/** The words after the verb, up to a word like "By". */
function resourceOf(words: string[]): string {
  const end = words.findIndex(
    (word, index) => index > 0 && /^(By|For|From|To|With)$/.test(word),
  );
  const phrase = words.slice(0, end === -1 ? undefined : end);
  return (phrase.length > 1 ? phrase.slice(1) : phrase).join(" ").toLowerCase();
}

/** Makes a word singular only if the section uses its singular too, so
 *  "postgres" and "sms" stay whole. */
function singular(word: string, used: Set<string>): string {
  const forms = [
    word.replace(/ies$/, "y"),
    word.replace(/es$/, ""),
    word.replace(/s$/, ""),
  ];
  return forms.find((form) => form !== word && used.has(form)) ?? word;
}

/** "s3_transcoder_deleteTranscodeVideo" -> storage, "Delete Transcode Video" */
function readName(key: string, name: string) {
  const parts = name.split("_").filter(Boolean);
  const last = parts.at(-1) ?? name;
  const [service, second] = parts;
  // In an all lowercase name, "foo_get_bar", every part counts.
  const own = /[A-Z]/.test(last) ? last : parts.slice(1).join("_") || name;
  const words = toWords(own);
  const folder =
    parts.length > 1
      ? (FOLDERS.get(`${service}_${second}`) ??
        FOLDERS.get(service) ??
        service.toLowerCase())
      : "other";
  return {
    folder,
    operation: { key, title: words.join(" "), resource: resourceOf(words) },
  };
}

/** The resource whose page this one is on: "bucket" for "bucket policy" and for
 *  "user bucket". Goes one step at a time, "user profile picture" to "user
 *  profile" to "profile", so related resources end up together. */
function mainResource(resource: string, longestFirst: string[]): string {
  const parent = longestFirst.find(
    (other) =>
      resource.endsWith(` ${other}`) || resource.startsWith(`${other} `),
  );
  return parent ? mainResource(parent, longestFirst) : resource;
}

/** Every operation of the schema on a page: one page per resource, and one for
 *  the resources that have a single operation. Uses nothing but the names. */
function toPages(schema: Schema): Map<string, Page> {
  const sections = new Map<string, NamedOperation[]>();
  const byName = [...schema.operations].sort(([, a], [, b]) =>
    a.name.localeCompare(b.name),
  );
  for (const [key, { name }] of byName) {
    const { folder, operation } = readName(key, name);
    sections.set(folder, [...(sections.get(folder) ?? []), operation]);
  }

  const pages = new Map<string, Page>();
  for (const [folder, operations] of sections) {
    const used = new Set(operations.flatMap((item) => item.resource.split(" ")));
    const singularOf = ({ resource }: NamedOperation) =>
      resource
        .split(" ")
        .map((word) => singular(word, used))
        .join(" ");
    const resources = [...new Set(operations.map(singularOf))].sort(
      (a, b) => b.split(" ").length - a.split(" ").length || a.localeCompare(b),
    );
    const groups = new Map<string, NamedOperation[]>();
    for (const operation of operations) {
      const main = mainResource(singularOf(operation), resources);
      groups.set(main, [...(groups.get(main) ?? []), operation]);
    }

    const single: NamedOperation[] = [];
    for (const [resource, group] of groups) {
      if (group.length === 1) {
        single.push(...group);
        continue;
      }
      pages.set(`${folder}/${resource.replaceAll(" ", "-")}.mdx`, {
        frontmatter: { title: toWords(resource).join(" "), order: 1 },
        operations: group,
      });
    }
    if (single.length > 0) {
      pages.set(`${folder}/other-operations.mdx`, {
        frontmatter: { title: "Other Operations", order: 2 },
        operations: single,
      });
    }
  }
  return pages;
}

function pageMdx({ frontmatter, operations }: Page, schema: Schema): string {
  const fields = Object.entries(frontmatter).map(
    ([name, value]) => `${name}: ${JSON.stringify(value)}`,
  );
  return [
    ["---", ...fields, "---"].join("\n"),
    `# ${frontmatter.title}`,
    ...operations.map(({ key, title: heading }) =>
      operationMdx(heading, schema.operations.get(key)!, schema.types),
    ),
  ].join("\n\n");
}

/** Writes the pages, leaving unchanged files alone, and deletes old ones. */
async function writePages(output: string, pages: Map<string, string>) {
  for (const [file, content] of pages) {
    const path = join(output, file);
    const current = await readFile(path, "utf8").catch(() => undefined);
    if (current === content) continue;
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }
  for (const file of await readdir(output, { recursive: true })) {
    if (file.endsWith(".mdx") && !pages.has(file)) await rm(join(output, file));
  }
}

/**
 * Service Docs V2: MDX pages written from the gateway's schema alone, in the
 * per-operation structure from CLAUDE.md, so the normal layout renders them.
 * Must not read content/docs: V1 is to be removed.
 *
 * Runs when the dev server starts, and again on `s` + Enter in its terminal.
 * Everywhere else the collection is empty; see astro.config.mjs.
 */
export function schemaLoader(
  generateId: (options: { entry: string }) => string,
): Loader {
  return {
    name: "schema-loader",
    async load(context) {
      const { config, logger, store } = context;
      if (!process.env.DOCS_V2) {
        store.clear();
        return;
      }
      const root = fileURLToPath(config.root);
      const output = join(root, OUTPUT);
      try {
        const schema = await fetchSchema(GATEWAY);
        const pages = toPages(schema);
        await writePages(
          output,
          new Map([...pages].map(([file, page]) => [file, pageMdx(page, schema)])),
        );
        logger.info(
          `Service Docs V2: ${schema.operations.size} operations on ${pages.size} pages`,
        );
      } catch (error) {
        logger.warn(`Service Docs V2 keeps its last pages: ${error}`);
        if (!existsSync(output)) return;
      }
      await glob({ base: `./${OUTPUT}`, pattern: "**/*.mdx", generateId }).load(
        context,
      );
    },
  };
}

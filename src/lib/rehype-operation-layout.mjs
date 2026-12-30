import { OPERATIONS } from "./rehype-api-labels.mjs";

/** Headings whose first code block moves into the tabs, with the tab's name.
 *  "Response — `type`" counts as "Response". */
const CODE_TABS = {
  Request: "Query",
  Variables: "Variables",
  Response: "Response",
  "Event payload": "Event payload",
};
const TAB_ORDER = [
  "Query",
  "Variables",
  "Response",
  "Event payload",
  "cURL",
  "JavaScript",
];

/**
 * What the cURL and JavaScript samples use, in the API docs and in V2. Kept
 * here because the gateway's schema has no headers. An operation with its own
 * `### Headers` table uses the required ones from there instead.
 */
const GATEWAY_URL = "https://cloud-gateway.sabay.com/graphql";
const GATEWAY_HEADERS = {
  "service-code": "cloud_user",
  Authorization: "Bearer {token}",
};

const isElement = (node, tagName) =>
  node?.type === "element" && node.tagName === tagName;
const isHeading = (node) =>
  node?.type === "element" && /^h[2-6]$/.test(node.tagName);
const isBlank = (node) => node.type === "text" && !node.value.trim();

function el(tagName, className, children, properties = {}) {
  return {
    type: "element",
    tagName,
    properties: { ...properties, className: [className] },
    children,
  };
}

const text = (value) => ({ type: "text", value });
const slug = (value) => value.toLowerCase().replaceAll(" ", "-");

/** A component from components/mdx/index.ts, with string props. */
function component(name, props, children = []) {
  return {
    type: "mdxJsxFlowElement",
    name,
    attributes: Object.entries(props).map(([key, value]) => ({
      type: "mdxJsxAttribute",
      name: key,
      value,
    })),
    children,
  };
}

function textOf(node) {
  return node.value ?? (node.children ?? []).map(textOf).join("");
}

const titleOf = (heading) => textOf(heading).replace(/#$/, "").trim();

function findAll(node, tagName) {
  if (isElement(node, tagName)) return [node];
  return (node.children ?? []).flatMap((child) => findAll(child, tagName));
}

/** Splits nodes into groups that each start at a `tagName` heading. The first
 *  group holds what comes before any heading. */
function splitAt(nodes, tagName) {
  const groups = [[]];
  for (const node of nodes) {
    if (isElement(node, tagName)) groups.push([]);
    groups.at(-1).push(node);
  }
  return groups;
}

/** `**Mutation** · `name`` as { type, name, rest }, else undefined. */
function parseOperation(node) {
  if (!isElement(node, "p")) return;
  const [strong, , code, ...rest] = node.children;
  if (!isElement(strong, "strong") || !isElement(code, "code")) return;
  const type = textOf(strong).trim();
  if (OPERATIONS.includes(type)) return { type, name: textOf(code), rest };
}

/** Column names and body rows (as lists of cells) of a table. */
function readTable(table) {
  return {
    columns: findAll(table, "th").map((th) => textOf(th).trim()),
    rows: findAll(table, "tr")
      .map((row) => findAll(row, "td"))
      .filter((cells) => cells.length > 0),
  };
}

/** A field table as rows of name, type and required, with everything else
 *  underneath. Undefined for a table that doesn't list fields. */
function toParams(table) {
  const { columns, rows } = readTable(table);
  const at = (...names) => columns.findIndex((name) => names.includes(name));
  const name = at("Name", "Field", "Header");
  const type = columns[name] === "Header" ? at("Value") : at("Type");
  const required = at("Required");
  if (name !== 0 || type < 0) return;

  const items = rows.map((cells) => {
    const head = [
      el("span", "docs-param-name", cells[name].children),
      el("span", "docs-param-type", cells[type].children),
    ];
    if (required >= 0) {
      const value = textOf(cells[required]).trim();
      const label = { Yes: "required", No: "optional" }[value];
      head.push(
        el(
          "span",
          value === "Yes" ? "docs-param-required" : "docs-param-optional",
          label
            ? [text(label)]
            : [text("Required: "), ...cells[required].children],
        ),
      );
    }
    const children = [el("div", "docs-param-head", head)];
    columns.forEach((column, index) => {
      if ([name, type, required].includes(index)) return;
      if (!cells[index] || !textOf(cells[index]).trim()) return;
      children.push(
        el("div", "docs-param-description", [
          ...(column === "Description" ? [] : [text(`${column}: `)]),
          ...cells[index].children,
        ]),
      );
    });
    return el("div", "docs-param", children, { role: "listitem" });
  });
  return el("div", "docs-params", items, { role: "list" });
}

/** Field tables become cards, joined to the heading right above them. */
function withCards(nodes) {
  const result = [];
  for (const node of nodes) {
    const params = isElement(node, "table") && toParams(node);
    if (!params) {
      result.push(node);
    } else if (isHeading(result.at(-1))) {
      result.push(el("div", "docs-param-card", [result.pop(), params]));
    } else {
      result.push(el("div", "docs-param-card", [params]));
    }
  }
  return result;
}

function codeBlock(language, value) {
  return {
    type: "element",
    tagName: "pre",
    properties: {},
    children: [el("code", `language-${language}`, [text(`${value}\n`)])],
  };
}

function indent(value, spaces) {
  return value.replaceAll("\n", `\n${" ".repeat(spaces)}`);
}

/** The page's own query and variables, as a cURL and a fetch() call. */
function samples(gatewayHeaders, query, variables) {
  let parsed;
  try {
    parsed = variables && JSON.parse(variables);
  } catch {
    // The page shows the variables in a form that isn't JSON.
    return {};
  }
  const headers = { "Content-Type": "application/json", ...gatewayHeaders };

  // On one line, unless a comment or a string makes the spaces matter.
  const compact = /[#"]/.test(query) ? query : query.replace(/\s+/g, " ");
  const body = JSON.stringify(
    { query: compact, ...(parsed && { variables: parsed }) },
    null,
    2,
  );
  const curl = [
    `curl ${GATEWAY_URL}`,
    ...Object.entries(headers).map(([key, value]) => `  -H '${key}: ${value}'`),
    `  -d '${indent(body.replaceAll("'", `'\\''`), 2)}'`,
  ].join(" \\\n");

  const template = query.replace(/[\\`]|\$\{/g, "\\$&");
  const javascript = [
    `const query = \`${template}\`;`,
    ...(parsed ? [`const variables = ${JSON.stringify(parsed, null, 2)};`] : []),
    [
      `const response = await fetch("${GATEWAY_URL}", {`,
      `  method: "POST",`,
      `  headers: ${indent(JSON.stringify(headers, null, 2), 2)},`,
      `  body: JSON.stringify({ query${parsed ? ", variables" : ""} }),`,
      `});`,
      `const { data, errors } = await response.json();`,
    ].join("\n"),
  ].join("\n\n");

  return {
    cURL: [codeBlock("bash", curl)],
    JavaScript: [codeBlock("javascript", javascript)],
  };
}

/** The required headers of an operation's own `### Headers` table. */
function ownHeaders(nodes) {
  const table = nodes.find((node) => isElement(node, "table"));
  if (!table) return;
  const { columns, rows } = readTable(table);
  const required = columns.indexOf("Required");
  if (columns[0] !== "Header" || columns[1] !== "Value") return;
  return Object.fromEntries(
    rows
      .filter((cells) => required < 0 || textOf(cells[required]).trim() === "Yes")
      .map((cells) => [textOf(cells[0]).trim(), textOf(cells[1]).trim()]),
  );
}

/** `blocks` maps a tab's name to the nodes of its panel. */
function toTabs(id, blocks) {
  const labels = TAB_ORDER.filter((label) => blocks[label]);
  const panels = labels.map((label, index) =>
    el("div", "docs-tab-panel", blocks[label], {
      role: "tabpanel",
      id: `${id}-panel-${slug(label)}`,
      ariaLabelledBy: [`${id}-tab-${slug(label)}`],
      hidden: index > 0,
    }),
  );
  return component("CodeTabs", { id, labels: labels.join(",") }, panels);
}

/** Takes the first code block out of `content`, with the sentence above it if
 *  that introduces the code ("The sample below ..."). */
function takeCode(content) {
  const index = content.findIndex((node) => isElement(node, "pre"));
  if (index < 0) return;
  const before = content[index - 1];
  const isCaption =
    isElement(before, "p") &&
    (/:$/.test(textOf(before).trim()) || /\b(sample|below)\b/i.test(textOf(before)));
  if (!isCaption) return content.splice(index, 1);
  const [caption, code] = content.splice(index - 1, 2);
  return [el("p", "docs-tab-caption", caption.children), code];
}

/** One operation and its heading. Its parts sit under `partTag` headings.
 *  Undefined when the heading isn't followed by an operation line. */
function toOperation(nodes, partTag) {
  const [heading, first, ...body] = nodes.filter(
    (node) => !isBlank(node) && !isElement(node, "hr"),
  );
  const operation = first && parseOperation(first);
  if (!operation) return;

  const [main, ...groups] = splitAt(body, partTag);
  const blocks = {};
  let headers = GATEWAY_HEADERS;

  for (const [title, ...content] of groups) {
    const name = titleOf(title);
    if (name === "Headers") headers = ownHeaders(content) ?? headers;

    const tab = CODE_TABS[name.split(" — ")[0]];
    const code = tab && !blocks[tab] && takeCode(content);
    if (code) blocks[tab] = code;
    // Notes about a sample stay in the text, under their heading.
    if (!code || content.length > 0) main.push(title, ...content);
  }

  // Some operations show their code without headings: the query, then maybe
  // its response.
  if (groups.length === 0) {
    const isQuery = (node) =>
      isElement(node, "pre") &&
      node.children[0].properties?.className?.includes("language-graphql");
    const isResponse = (node) =>
      isElement(node, "pre") && /^\{\s*"data":/.test(textOf(node).trim());
    for (const [tab, test] of [
      ["Query", isQuery],
      ["Response", isResponse],
    ]) {
      const index = main.findIndex(test);
      if (index >= 0) blocks[tab] = main.splice(index, 1);
    }
  }

  // Without its required variables a sample could not work.
  const lacksVariables =
    !blocks.Variables && /\$\w+:[^,)$=]*!\s*[,)$]/.test(textOf(blocks.Query?.at(-1) ?? {}));
  if (blocks.Query && operation.type !== "Subscription" && !lacksVariables) {
    const source = (block) => block && textOf(block.at(-1)).trim();
    Object.assign(
      blocks,
      samples(headers, source(blocks.Query), source(blocks.Variables)),
    );
  }

  const id = heading.properties.id;
  const { type, name, rest } = operation;
  return {
    link: { id, type, name, title: titleOf(heading) },
    nodes: [
      heading,
      component("OperationBar", { type, name }, rest),
      el("div", "docs-op-grid", [
        el("div", "docs-op-main", withCards(main)),
        ...(Object.keys(blocks).length > 0
          ? [el("div", "docs-op-side", [toTabs(id, blocks)])]
          : []),
      ]),
    ],
  };
}

/** One `##` section: an operation, a group of `###` operations, or plain text.
 *  `links` are its entries in the page index. */
function toSection(nodes) {
  const operation = toOperation(nodes, "h3");
  if (operation) return { nodes: operation.nodes, links: [operation.link] };

  const [intro, ...groups] = splitAt(nodes, "h3");
  const parts = groups.map((group) => toOperation(group, "h4") ?? { nodes: group });
  const links = parts.flatMap(({ link }) => link ?? []);
  const heading = intro[0];
  return {
    nodes: [...intro, ...parts.flatMap((part) => part.nodes)],
    links:
      links.length > 0
        ? links
        : [{ id: heading.properties.id, title: titleOf(heading) }],
  };
}

/** The contents of the page: its operations, then its other sections. Stands
 *  in for the "On this page" column, whose place the code panel takes. */
function toIndex(links) {
  const operations = links.filter((link) => link.type);
  const others = links.filter((link) => !link.type);
  const children = [];
  if (operations.length > 0) {
    children.push(
      el(
        "div",
        "docs-op-links",
        operations.map(({ id, type, name, title }) =>
          el(
            "a",
            "docs-op-link",
            [
              el("span", `docs-op-badge docs-op-badge-${type.toLowerCase()}`, [
                text(type),
              ]),
              el("span", "docs-op-link-title", [text(title)]),
              el("span", "docs-op-link-name", [text(name)]),
            ],
            { href: `#${id}` },
          ),
        ),
      ),
    );
  }
  if (others.length > 0) {
    children.push(
      el(
        "div",
        "docs-op-others",
        others.map(({ id, title }) =>
          el("a", "docs-op-other", [text(title)], { href: `#${id}` }),
        ),
      ),
    );
  }
  return el("nav", "docs-op-index", children, { ariaLabel: "On this page" });
}

/**
 * Lays out the API pages that document operations: each one gets a bar with
 * its type and name, its arguments as rows on the left, and its code as tabs
 * on the right. The MDX keeps the standard per-operation structure from
 * CLAUDE.md; other pages are left alone. Must run before rehype-highlight,
 * which also highlights the generated samples.
 *
 * Sets `operations` in the page's frontmatter: DocArticle.astro checks it for
 * the wide layout, and docs.ts reads it for the sidebar and search.
 */
export function rehypeOperationLayout() {
  return function transform(tree, file) {
    // The second folder is Service Docs V2; see labs/schema-loader.ts.
    if (!/\/(content\/docs|\.astro\/docs-v2)\//.test(file.path ?? "")) return;

    const [intro, ...groups] = splitAt(tree.children, "h2");
    const sections = groups.map(toSection);
    const links = sections.flatMap((section) => section.links);
    const operations = links.filter((link) => link.type);
    if (operations.length === 0) return;

    file.data.astro.frontmatter.operations = operations.map(
      ({ id, name, title }) => ({ id, name, title }),
    );
    // The index is the divider now.
    while (intro.length > 0 && (isBlank(intro.at(-1)) || isElement(intro.at(-1), "hr"))) {
      intro.pop();
    }
    tree.children = [
      ...intro,
      ...(links.length > 1 ? [toIndex(links)] : []),
      ...sections.flatMap((section) => section.nodes),
    ];
  };
}

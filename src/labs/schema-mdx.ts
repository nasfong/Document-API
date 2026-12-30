/**
 * One operation of the schema as MDX, in the per-operation structure from
 * CLAUDE.md. Values in samples are type names, never made-up data.
 */
import {
  isList,
  namedType,
  printType,
  type Field,
  type Operation,
  type Types,
} from "./schema";

/** How deep a query selects. Deeper objects are left out of the samples. */
const MAX_DEPTH = 4;

type Json = string | Json[] | { [key: string]: Json };

/** Schema text is plain text: nothing in it may act as Markdown or JSX. */
function plain(text: string | null | undefined): string {
  return (text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\\`*_{}<>[\]|~&]/g, "\\$&")
    // Would start a heading, a list or an MDX import.
    .replace(
      /^(?=[#+=\d-]|(import|export)\b)./,
      (first) => `&#${first.charCodeAt(0)};`,
    );
}

const code = (text: string) => `\`${text}\``;
/** A default value, which can hold any character. */
const value = (text: string) =>
  `\`\` ${text.replace(/\s+/g, " ").replaceAll("|", "\\|")} \`\``;
const fence = (language: string, text: string) =>
  `\`\`\`${language}\n${text}\n\`\`\``;

function options(field: Field, types: Types): string {
  return (types.get(namedType(field.type))?.enumValues ?? [])
    .map(({ name, description }) =>
      description ? `${code(name)} (${plain(description)})` : code(name),
    )
    .join(", ");
}

function describe(field: Field): string {
  const deprecated = field.isDeprecated
    ? `**Deprecated.** ${plain(field.deprecationReason)} `
    : "";
  return deprecated + plain(field.description);
}

function table(columns: string[], rows: string[][]): string {
  return [columns, columns.map(() => "---"), ...rows]
    .map((cells) => `| ${cells.join(" | ")} |`)
    .join("\n");
}

function inputTable(fields: Field[], types: Types): string {
  return table(
    ["Name", "Type", "Required", "Description", "Default", "Options"],
    fields.map((field) => [
      code(field.name),
      code(printType(field.type)),
      isRequired(field) ? "Yes" : "No",
      describe(field),
      field.defaultValue == null ? "" : value(field.defaultValue),
      options(field, types),
    ]),
  );
}

function outputTable(fields: Field[], types: Types): string {
  return table(
    ["Field", "Type", "Description", "Options"],
    fields.map((field) => [
      code(field.name),
      code(printType(field.type)),
      describe(field),
      options(field, types),
    ]),
  );
}

function isRequired(field: Field): boolean {
  return field.type.kind === "NON_NULL" && field.defaultValue == null;
}

/** The input objects the arguments use, each once, with a table each. */
function inputObjects(args: Field[], types: Types): string[] {
  const seen = new Set<string>();
  const queue = [...args];
  const parts: string[] = [];
  for (const field of queue) {
    const name = namedType(field.type);
    const fields = types.get(name)?.inputFields;
    if (!fields || seen.has(name)) continue;
    seen.add(name);
    parts.push(`### ${code(field.name)}`, inputTable(fields, types));
    queue.push(...fields);
  }
  return parts;
}

/** A variable's value. Optional objects inside an input are left out, which
 *  also ends types that contain themselves. */
function variable(field: Field, types: Types): Json {
  const fields = types.get(namedType(field.type))?.inputFields;
  if (!fields) {
    return isList(field.type)
      ? [printType(field.type).replace(/^\[|\]!?$/g, "")]
      : printType(field.type);
  }
  const value = Object.fromEntries(
    fields
      .filter(
        (child) =>
          isRequired(child) || !types.get(namedType(child.type))?.inputFields,
      )
      .map((child) => [child.name, variable(child, types)]),
  );
  return isList(field.type) ? [value] : value;
}

/** A returned type's fields, or the types it can be. Empty for a plain value. */
function outputType(name: string, types: Types): string[] {
  const type = types.get(name);
  const oneOf = type?.possibleTypes?.map((possible) => code(possible.name));
  return [
    ...(oneOf ? [`One of ${oneOf.join(", ")}.`] : []),
    ...(type?.fields?.length ? [outputTable(type.fields, types)] : []),
  ];
}

/** Every object type a type leads to, itself first. Not limited to what the
 *  sample query selects. */
function outputObjects(name: string, types: Types): string[] {
  const found = new Set([name]);
  // A set also visits what is added while it is being read.
  for (const current of found) {
    const type = types.get(current);
    for (const field of type?.fields ?? []) found.add(namedType(field.type));
    for (const possible of type?.possibleTypes ?? []) found.add(possible.name);
  }
  return [...found].filter((object) => outputType(object, types).length > 0);
}

type Selection = { query: string; sample: Json };

/** Everything a query can select from a field, and the matching response. */
function select(field: Field, types: Types, path: string[] = []): Selection {
  const name = namedType(field.type);
  const type = types.get(name);
  if (!type || type.kind === "SCALAR" || type.kind === "ENUM") {
    const sample = isList(field.type)
      ? [printType(field.type).replace(/^\[|\]!?$/g, "")]
      : printType(field.type);
    return { query: "", sample };
  }

  const inside = [...path, name];
  const pad = "  ".repeat(inside.length + 1);
  const lines: string[] = [];
  const sample: { [key: string]: Json } = {};
  for (const child of type.fields ?? []) {
    const childName = namedType(child.type);
    const isObject = ["OBJECT", "INTERFACE", "UNION"].includes(
      types.get(childName)?.kind ?? "",
    );
    const tooDeep =
      isObject && (inside.includes(childName) || inside.length >= MAX_DEPTH);
    if (tooDeep || child.args?.some(isRequired)) continue;
    const selection = select(child, types, inside);
    lines.push(`${pad}${child.name}${selection.query}`);
    sample[child.name] = selection.sample;
  }
  if (lines.length === 0) {
    lines.push(`${pad}__typename`);
    sample.__typename = "String!";
  }
  return {
    query: ` {\n${lines.join("\n")}\n${pad.slice(2)}}`,
    sample: isList(field.type) ? [sample] : sample,
  };
}

function request(operation: Operation, selection: string): string {
  const { name, kind, args = [] } = operation;
  const label = name.charAt(0).toUpperCase() + name.slice(1);
  const list = (items: string[], indent: string) => {
    if (items.length === 0) return "";
    if (items.length === 1) return `(${items[0]})`;
    return `(\n${items.map((item) => `${indent}  ${item}`).join("\n")}\n${indent})`;
  };
  const variables = args.map((arg) => `$${arg.name}: ${printType(arg.type)}`);
  const values = args.map((arg) => `${arg.name}: $${arg.name}`);
  return [
    `${kind.toLowerCase()} ${label}${list(variables, "")} {`,
    `  ${name}${list(values, "  ")}${selection}`,
    "}",
  ].join("\n");
}

export function operationMdx(
  title: string,
  operation: Operation,
  types: Types,
): string {
  const { name, kind, args = [], type } = operation;
  const { query, sample } = select(operation, types);
  const [returned, ...nested] = outputObjects(namedType(type), types);
  const json = (value: Json) => fence("json", JSON.stringify(value, null, 2));
  const about = describe(operation);
  const response = kind === "Subscription" ? "Event payload" : "Response";

  return [
    `## ${title}`,
    `**${kind}** · ${code(name)}`,
    ...(about ? [about] : []),
    ...(args.length > 0
      ? [
          "### Arguments",
          inputTable(args, types),
          ...inputObjects(args, types),
          "### Variables",
          json(
            Object.fromEntries(
              args.map((arg) => [arg.name, variable(arg, types)]),
            ),
          ),
        ]
      : []),
    "### Request",
    fence("graphql", request(operation, query)),
    ...(returned
      ? [
          `### ${response} — ${code(printType(type))}`,
          ...outputType(returned, types),
        ]
      : [`### ${response}`, `Returns ${code(printType(type))}.`]),
    "Each value below is the field's type, not real data.",
    json({ data: { [name]: sample } }),
    ...nested.flatMap((object) => [
      `#### ${code(object)}`,
      ...outputType(object, types),
    ]),
  ].join("\n\n");
}

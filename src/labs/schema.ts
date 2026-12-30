/** Reads a GraphQL schema by introspection. */

export type TypeRef = { kind: string; name: string | null; ofType?: TypeRef };

export type Field = {
  name: string;
  description: string | null;
  type: TypeRef;
  /** Inputs and arguments only. */
  defaultValue?: string | null;
  /** Output fields only. */
  args?: Field[];
  isDeprecated: boolean;
  deprecationReason: string | null;
};

export type SchemaType = {
  kind: string;
  name: string;
  description: string | null;
  fields: Field[] | null;
  inputFields: Field[] | null;
  enumValues: { name: string; description: string | null }[] | null;
  /** What a union or an interface can be. */
  possibleTypes: { name: string }[] | null;
};

export type Types = Map<string, SchemaType>;

export type Operation = Field & {
  kind: "Query" | "Mutation" | "Subscription";
};

/** `operations` is keyed by kind and name, "Query s3_getUserBuckets": a
 *  mutation and a subscription can share a name. */
export type Schema = { operations: Map<string, Operation>; types: Types };

// Six levels cover a list of lists: [[T!]!]!
const TYPE_REF = "kind name ofType { ".repeat(5) + "kind name" + " }".repeat(5);
const INPUT = `name description defaultValue isDeprecated deprecationReason
  type { ${TYPE_REF} }`;

const QUERY = `query DocsSchema {
  __schema {
    queryType { name }
    mutationType { name }
    subscriptionType { name }
    types {
      kind name description
      fields(includeDeprecated: true) {
        name description isDeprecated deprecationReason
        type { ${TYPE_REF} }
        args(includeDeprecated: true) { ${INPUT} }
      }
      inputFields(includeDeprecated: true) { ${INPUT} }
      enumValues { name description }
      possibleTypes { name }
    }
  }
}`;

export async function fetchSchema(url: string): Promise<Schema> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY }),
    // The dev server waits for this when it starts.
    signal: AbortSignal.timeout(15_000),
  });
  const body = await response.json().catch(() => null);
  const raw = body?.data?.__schema;
  if (!raw) {
    throw new Error(
      body?.errors?.[0]?.message ?? `the gateway answered ${response.status}`,
    );
  }

  const types: Types = new Map(
    raw.types.map((type: SchemaType) => [type.name, type]),
  );
  const operations: Schema["operations"] = new Map();
  for (const kind of ["Query", "Mutation", "Subscription"] as const) {
    const root = raw[`${kind.toLowerCase()}Type`]?.name;
    for (const field of types.get(root)?.fields ?? []) {
      operations.set(`${kind} ${field.name}`, { ...field, kind });
    }
  }
  return { operations, types };
}

/** The type as written in GraphQL, e.g. "[String!]!". */
export function printType(type: TypeRef): string {
  if (type.kind === "NON_NULL") return `${printType(type.ofType!)}!`;
  if (type.kind === "LIST") return `[${printType(type.ofType!)}]`;
  return type.name ?? "";
}

/** The type's name without list and non-null marks. */
export function namedType(type: TypeRef): string {
  return type.ofType ? namedType(type.ofType) : (type.name ?? "");
}

export function isList(type: TypeRef): boolean {
  return type.kind === "LIST" || (!!type.ofType && isList(type.ofType));
}

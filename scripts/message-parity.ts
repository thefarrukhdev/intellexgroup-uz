type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Flattens a message catalogue to "a.b.c" leaf paths; arrays contribute their shape. */
export function leafPaths(value: Json, prefix = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => leafPaths(item, `${prefix}[${index}]`));
  }
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      leafPaths(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

export interface ParityReport {
  locale: string;
  missing: string[];
  extra: string[];
}

/** Compares every catalogue against the reference; empty arrays mean parity. */
export function compareCatalogues(
  reference: Json,
  catalogues: Record<string, Json>,
): ParityReport[] {
  const expected = new Set(leafPaths(reference));
  return Object.entries(catalogues).map(([locale, messages]) => {
    const actual = new Set(leafPaths(messages));
    return {
      locale,
      missing: [...expected].filter((path) => !actual.has(path)),
      extra: [...actual].filter((path) => !expected.has(path)),
    };
  });
}

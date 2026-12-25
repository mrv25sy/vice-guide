export const SECTION_ORDER_KEY = "homepage_order_json";

/** Hero stays first; all other blocks retain their original order until saved. */
export function defaultHomepageOrder(names: string[]): string[] {
  return [
    "banner-after-hero", "drops", "banner-after-drops", "singles", "banner-after-singles",
    ...[...new Set(names)].map((name) => `section:${name}`),
    "banner-after-sections", "bundles", "banner-after-bundles", "community", "banner-after-community", "instagram",
  ];
}

export function normalizeHomepageOrder(raw: unknown, names: string[]): string[] {
  const defaults = defaultHomepageOrder(names);
  const saved = Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string" && defaults.includes(id)) : [];
  return [...new Set([...saved, ...defaults])];
}

export function moveHomepageSection(order: string[], id: string, direction: -1 | 1): string[] {
  const next = [...order];
  const index = next.indexOf(id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= next.length) return next;
  const other = next[target];
  if (other === undefined) return next;
  next[index] = other;
  next[target] = id;
  return next;
}
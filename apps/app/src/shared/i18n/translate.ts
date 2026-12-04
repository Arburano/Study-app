import type { Locale, PluralForms } from "./types";

export type Params = Record<string, string | number>;
type Dict = { [key: string]: string | PluralForms | Dict };

const pluralRules = new Map<Locale, Intl.PluralRules>();
function rulesFor(locale: Locale) {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRules.set(locale, rules);
  }
  return rules;
}

function lookup(dict: Dict, key: string): string | PluralForms | undefined {
  let node: string | PluralForms | Dict | undefined = dict;
  for (const part of key.split(".")) {
    if (node === undefined || typeof node === "string") return undefined;
    node = (node as Dict)[part];
  }
  if (node === undefined || typeof node === "string" || "other" in node) {
    return node as string | PluralForms | undefined;
  }
  return undefined;
}

/** Повертає перекладений рядок; невідомий ключ повертається як є (видно в UI, не падає). */
export function translate(
  dict: Dict,
  locale: Locale,
  key: string,
  params?: Params,
  fallback?: Dict,
): string {
  const entry = lookup(dict, key) ?? (fallback ? lookup(fallback, key) : undefined);
  if (entry === undefined) return key;
  let text: string;
  if (typeof entry === "string") {
    text = entry;
  } else {
    const count = Number(params?.count ?? 0);
    const form = rulesFor(locale).select(count) as keyof PluralForms;
    text = entry[form] ?? entry.other;
  }
  if (!params) return text;
  const numberFormat = new Intl.NumberFormat(locale);
  return text.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    if (value === undefined) return match;
    return typeof value === "number" ? numberFormat.format(value) : value;
  });
}

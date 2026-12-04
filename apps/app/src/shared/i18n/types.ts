export type Locale = "uk" | "en";

export const LOCALES: ReadonlyArray<{ value: Locale; nativeName: string }> = [
  { value: "uk", nativeName: "Українська" },
  { value: "en", nativeName: "English" },
];

/** Форми множини за Intl.PluralRules (uk: one/few/many/other, en: one/other). */
export interface PluralForms {
  one?: string;
  few?: string;
  many?: string;
  other: string;
}

/** Робить з літеральних типів словника `uk` загальну форму, якій мусять відповідати інші мови. */
export type Widen<T> = T extends string
  ? string
  : T extends { other: string }
    ? PluralForms
    : { [K in keyof T]: Widen<T[K]> };

/** Усі шляхи до рядків: `nav.home`, `home.stats.streak` … */
export type KeyPaths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string | { other: string }
    ? `${P}${K}`
    : KeyPaths<T[K], `${P}${K}.`>;
}[keyof T & string];

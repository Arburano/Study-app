import type { KeyPaths, Widen } from "./types";
import type { uk } from "./uk";

export type Messages = Widen<typeof uk>;
export type MessageKey = KeyPaths<typeof uk>;
export { I18nProvider, type TFunction, useI18n, useT } from "./I18nProvider";
export { translate } from "./translate";
export { LOCALES, type Locale, type PluralForms } from "./types";

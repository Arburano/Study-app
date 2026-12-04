import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo } from "react";
import { useSettings } from "../settings/store";
import { en } from "./en";
import type { MessageKey } from "./index";
import { type Params, translate } from "./translate";
import type { Locale } from "./types";
import { uk } from "./uk";

const dictionaries = { uk, en } as const;

export type TFunction = (key: MessageKey, params?: Params) => string;

interface I18nValue {
  locale: Locale;
  t: TFunction;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useSettings((s) => s.uiLocale);
  const t = useCallback<TFunction>(
    (key, params) => translate(dictionaries[locale], locale, key, params, uk),
    [locale],
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = uk.app.name;
  }, [locale]);

  const value = useMemo(() => ({ locale, t }), [locale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}

export const useT = () => useI18n().t;

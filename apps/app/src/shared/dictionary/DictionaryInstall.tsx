import { Button, ProgressBar } from "@study/ui";
import { useEffect } from "react";
import { useI18n } from "../i18n";
import { DICTIONARY_SIZE_MB, useDictionary } from "./index";

/**
 * Стан і керування офлайн-словником: кнопка завантаження, прогрес, помилка; `manage` — ще
 * «Оновити» / «Видалити» і дата збірки (для Налаштувань).
 */
export function DictionaryInstall({ manage = false }: { manage?: boolean }) {
  const { t, locale } = useI18n();
  const { info, progress, error, refresh, install, remove } = useDictionary();

  useEffect(() => {
    if (useDictionary.getState().info === undefined) void refresh();
  }, [refresh]);

  if (progress) {
    return (
      <div className="flex flex-col gap-2" aria-live="polite">
        <p className="t-body-md">{t("dictionary.installing")}</p>
        <ProgressBar value={progress.fraction ?? 0} label={t("dictionary.installing")} />
        <p className="t-body-md text-on-surface-variant">
          {t("dictionary.imported", { count: progress.entries })}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {error && (
        <p className="t-body-md text-on-surface" role="alert">
          {t("dictionary.error", { message: error })}
        </p>
      )}
      {info ? (
        manage && (
          <>
            <p className="t-body-md text-on-surface-variant">
              {t("dictionary.installed", {
                count: info.entries,
                date: new Date(info.built).toLocaleDateString(locale),
              })}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button icon="refresh" onClick={() => void install()}>
                {t("dictionary.update")}
              </Button>
              <Button variant="ghost" icon="delete" onClick={() => void remove()}>
                {t("dictionary.remove")}
              </Button>
            </div>
          </>
        )
      ) : info === null ? (
        <>
          {!manage && (
            <p className="t-body-md text-on-surface-variant">{t("dictionary.notInstalled")}</p>
          )}
          <div>
            <Button variant="primary" icon="download" onClick={() => void install()}>
              {t("dictionary.install", { size: String(DICTIONARY_SIZE_MB) })}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}

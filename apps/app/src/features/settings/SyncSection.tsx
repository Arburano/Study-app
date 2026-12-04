import { Button, Icon, Input, MetaLabel, useLayoutClass } from "@study/ui";
import { type FormEvent, useEffect, useState } from "react";
import { useI18n } from "../../shared/i18n";
import { isValidSyncUrl, useSync } from "../../shared/sync/syncStore";

/** Налаштування конектора Google Apps Script + ручний запуск (docs/ARCHITECTURE.md §5). */
export function SyncSection() {
  const { t, locale } = useI18n();
  const sync = useSync();
  const stacked = useLayoutClass() === "compact";
  const [url, setUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!sync.loaded) void sync.load();
  }, [sync.loaded, sync.load]);
  useEffect(() => setUrl(sync.url), [sync.url]);

  const configured = Boolean(sync.url && sync.hasKey);
  const urlOk = isValidSyncUrl(url.trim());
  const canSave =
    urlOk && (apiKey.trim() !== "" || sync.hasKey) && (url.trim() !== sync.url || apiKey !== "");

  async function save(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!canSave) return;
    await sync.configure(url, apiKey === "" ? null : apiKey);
    setApiKey("");
    void sync.syncNow();
  }

  const lastSync = sync.lastSyncAt
    ? t("settings.sync.lastSync", {
        time: new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(
          sync.lastSyncAt,
        ),
      })
    : t("settings.sync.never");

  return (
    <>
      <form onSubmit={save} className="flex flex-col gap-3 py-3">
        <span className="t-body-md text-on-surface-variant">{t("settings.sync.hint")}</span>
        <Field label={t("settings.sync.url")}>
          <Input
            icon="link"
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={url}
            placeholder={t("settings.sync.urlPlaceholder")}
            aria-invalid={touched && !urlOk}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={() => setTouched(true)}
          />
          {touched && url !== "" && !urlOk && (
            <span className="t-body-md text-error">{t("settings.sync.urlInvalid")}</span>
          )}
        </Field>
        <Field label={t("settings.sync.apiKey")}>
          <Input
            icon="key"
            type="password"
            autoComplete="off"
            value={apiKey}
            placeholder={
              sync.hasKey ? t("settings.sync.apiKeySaved") : t("settings.sync.apiKeyPlaceholder")
            }
            onChange={(e) => setApiKey(e.target.value)}
          />
        </Field>
        <div className={stacked ? "flex flex-col-reverse gap-2" : "flex justify-end gap-2"}>
          {configured && (
            <Button
              type="button"
              variant="ghost"
              block={stacked}
              onClick={() => void sync.disconnect()}
            >
              {t("settings.sync.disconnect")}
            </Button>
          )}
          <Button type="submit" variant="secondary" block={stacked} disabled={!canSave}>
            {t("settings.sync.save")}
          </Button>
        </div>
      </form>

      <div
        className={
          stacked ? "flex flex-col gap-3 py-3" : "flex items-center justify-between gap-6 py-3"
        }
      >
        <div className="flex min-w-0 items-start gap-3">
          <Icon
            name={!configured ? "cloud_off" : sync.error ? "sync_problem" : "cloud_done"}
            className={sync.error ? "text-error" : "text-on-surface-variant"}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="t-title-md">
              {!configured
                ? t("settings.sync.notConfigured")
                : sync.error
                  ? t(`settings.sync.errors.${sync.error}`)
                  : lastSync}
            </span>
            {configured && (
              <MetaLabel>
                {sync.error ? lastSync : t("settings.sync.pending", { count: sync.pending })}
              </MetaLabel>
            )}
          </div>
        </div>
        <Button
          icon="sync"
          variant="primary"
          block={stacked}
          disabled={!configured || sync.syncing}
          onClick={() => void sync.syncNow()}
        >
          {sync.syncing ? t("settings.sync.syncing") : t("settings.sync.syncNow")}
        </Button>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="t-label-lg text-on-surface">{label}</span>
      {children}
    </div>
  );
}

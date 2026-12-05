import { Button, Input, useLayoutClass } from "@study/ui";
import { type FormEvent, useEffect, useState } from "react";
import { useT } from "../../shared/i18n";
import { getServiceKey, type ServiceKey, setServiceKey } from "../../shared/services/keys";

const KEYS: ServiceKey[] = ["tmdb", "wyzie"];

/** Ключі TMDB і Wyzie для пошуку субтитрів: лише в системному сховищі секретів. */
export function ServiceKeysSection() {
  const t = useT();
  const stacked = useLayoutClass() === "compact";
  const [saved, setSaved] = useState<Record<ServiceKey, boolean>>({ tmdb: false, wyzie: false });
  const [draft, setDraft] = useState<Record<ServiceKey, string>>({ tmdb: "", wyzie: "" });

  useEffect(() => {
    void Promise.all(KEYS.map((k) => getServiceKey(k))).then(([tmdb, wyzie]) =>
      setSaved({ tmdb: Boolean(tmdb), wyzie: Boolean(wyzie) }),
    );
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    for (const k of KEYS) {
      if (draft[k].trim()) await setServiceKey(k, draft[k]);
    }
    setSaved((s) => ({
      tmdb: s.tmdb || Boolean(draft.tmdb.trim()),
      wyzie: s.wyzie || Boolean(draft.wyzie.trim()),
    }));
    setDraft({ tmdb: "", wyzie: "" });
  }

  async function clear(k: ServiceKey) {
    await setServiceKey(k, null);
    setSaved((s) => ({ ...s, [k]: false }));
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3 py-3">
      <span className="t-body-md text-on-surface-variant">{t("settings.keys.hint")}</span>
      {KEYS.map((k) => (
        <div key={k} className="flex flex-col gap-1.5">
          <span className="t-label-lg text-on-surface">{t(`settings.keys.${k}.label`)}</span>
          <div className="flex gap-2">
            <Input
              icon="key"
              type="password"
              autoComplete="off"
              className="flex-1"
              aria-label={t(`settings.keys.${k}.label`)}
              value={draft[k]}
              placeholder={
                saved[k] ? t("settings.keys.saved") : t(`settings.keys.${k}.placeholder`)
              }
              onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
            />
            {saved[k] && (
              <Button type="button" variant="ghost" onClick={() => void clear(k)}>
                {t("settings.keys.remove")}
              </Button>
            )}
          </div>
          <span className="t-body-md text-on-surface-variant">{t(`settings.keys.${k}.where`)}</span>
        </div>
      ))}
      <div className={stacked ? "flex flex-col" : "flex justify-end"}>
        <Button
          type="submit"
          variant="secondary"
          block={stacked}
          disabled={!draft.tmdb.trim() && !draft.wyzie.trim()}
        >
          {t("settings.keys.save")}
        </Button>
      </div>
    </form>
  );
}

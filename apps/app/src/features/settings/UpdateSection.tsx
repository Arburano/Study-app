import { Button, MetaLabel, ProgressBar, useLayoutClass } from "@study/ui";
import { useEffect, useState } from "react";
import { type AppUpdate, platform } from "../../platform";
import { useT } from "../../shared/i18n";

type State =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "latest" }
  | { kind: "available"; update: AppUpdate }
  | { kind: "installing"; update: AppUpdate; progress: number | null }
  | { kind: "error" };

/**
 * Оновлення з GitHub Releases: перевірити → «Оновити» (ПК — встановлення й перезапуск,
 * Android — завантаження APK). У браузері й локальних збірках — лише версія та пояснення.
 */
export function UpdateSection() {
  const t = useT();
  const { updater } = platform;
  const stacked = useLayoutClass() === "compact";
  const [version, setVersion] = useState(__APP_VERSION__);
  const [state, setState] = useState<State>({ kind: "idle" });

  useEffect(() => {
    void platform.updater.currentVersion().then(setVersion);
  }, []);

  async function check() {
    setState({ kind: "checking" });
    try {
      const update = await updater.check();
      setState(update ? { kind: "available", update } : { kind: "latest" });
    } catch {
      setState({ kind: "error" });
    }
  }

  async function install(update: AppUpdate) {
    setState({ kind: "installing", update, progress: null });
    try {
      await updater.install((progress) => setState({ kind: "installing", update, progress }));
      // Android: APK відкрито в браузері — далі системний інсталятор.
      if (updater.mode === "download") setState({ kind: "available", update });
    } catch {
      setState({ kind: "error" });
    }
  }

  const status =
    updater.mode === null
      ? t("settings.update.unavailable")
      : state.kind === "checking"
        ? t("settings.update.checking")
        : state.kind === "latest"
          ? t("settings.update.latest")
          : state.kind === "available"
            ? t("settings.update.available", { version: state.update.version })
            : state.kind === "installing"
              ? t(
                  updater.mode === "download"
                    ? "settings.update.downloading"
                    : "settings.update.installing",
                  { version: state.update.version },
                )
              : state.kind === "error"
                ? t("settings.update.error")
                : t(
                    updater.mode === "download"
                      ? "settings.update.hintAndroid"
                      : "settings.update.hintDesktop",
                  );

  const action =
    updater.mode === null ? null : state.kind === "available" ? (
      <Button
        variant="primary"
        icon={updater.mode === "download" ? "download" : "system_update_alt"}
        block={stacked}
        onClick={() => install(state.update)}
      >
        {updater.mode === "download" ? t("settings.update.download") : t("settings.update.install")}
      </Button>
    ) : (
      <Button
        variant="outline"
        icon="refresh"
        block={stacked}
        disabled={state.kind === "checking" || state.kind === "installing"}
        onClick={check}
      >
        {t("settings.update.check")}
      </Button>
    );

  return (
    <div className="flex flex-col gap-3 py-3">
      <div className={stacked ? "flex flex-col gap-3" : "flex items-center justify-between gap-6"}>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="t-title-md">{t("settings.update.title")}</span>
          <MetaLabel>{t("settings.about.version", { version })}</MetaLabel>
          <span
            className={
              state.kind === "error" ? "t-body-md text-error" : "t-body-md text-on-surface-variant"
            }
            role="status"
          >
            {status}
          </span>
        </div>
        {action && <div className={stacked ? undefined : "shrink-0"}>{action}</div>}
      </div>
      {state.kind === "installing" && state.progress !== null && (
        <ProgressBar value={state.progress} label={t("settings.update.progress")} />
      )}
      {(state.kind === "available" || state.kind === "installing") && state.update.notes && (
        <p className="t-body-md whitespace-pre-line text-on-surface-variant">
          {state.update.notes}
        </p>
      )}
    </div>
  );
}

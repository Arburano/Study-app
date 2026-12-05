import { Card, MetaLabel, ScreenShell, SegmentedControl, useLayoutClass } from "@study/ui";
import type { ReactNode } from "react";
import { platform } from "../../platform";
import { DictionaryInstall } from "../../shared/dictionary/DictionaryInstall";
import { LOCALES, useT } from "../../shared/i18n";
import {
  type ThemePreference,
  type TranslationLang,
  useSettings,
} from "../../shared/settings/store";
import { ServiceKeysSection } from "./ServiceKeysSection";
import { SyncSection } from "./SyncSection";
import { UpdateSection } from "./UpdateSection";

/** Налаштування (docs/SCREENS.md, «Бракує макетів»): мова, вигляд, синхронізація, про програму й оновлення. */
export function SettingsScreen() {
  const t = useT();
  const settings = useSettings();
  // На вузькому екрані контроли під підписом і на всю ширину.
  const block = useLayoutClass() === "compact";

  return (
    <ScreenShell
      header={{ title: t("settings.title"), meta: t("settings.meta"), large: true }}
      primaryMaxWidth="reading"
      primary={
        <div className="flex flex-col gap-6">
          <Section title={t("settings.language.section")}>
            <Row label={t("settings.language.ui")} hint={t("settings.language.uiHint")}>
              <SegmentedControl
                block={block}
                label={t("settings.language.ui")}
                value={settings.uiLocale}
                onChange={settings.setUiLocale}
                // Назви мов — завжди рідною мовою, щоб їх знайшов той, хто не розуміє поточної.
                options={LOCALES.map((l) => ({ value: l.value, label: l.nativeName }))}
              />
            </Row>
            <Row
              label={t("settings.language.translation")}
              hint={t("settings.language.translationHint")}
            >
              <SegmentedControl<TranslationLang>
                block={block}
                label={t("settings.language.translation")}
                value={settings.translationLang}
                onChange={settings.setTranslationLang}
                options={[
                  { value: "uk", label: t("settings.language.translationUk") },
                  { value: "en", label: t("settings.language.translationEn") },
                ]}
              />
            </Row>
          </Section>

          <Section title={t("settings.appearance.section")}>
            <Row label={t("settings.appearance.theme")}>
              <SegmentedControl<ThemePreference>
                block={block}
                label={t("settings.appearance.theme")}
                value={settings.theme}
                onChange={settings.setTheme}
                options={[
                  { value: "dark", label: t("settings.appearance.dark"), icon: "dark_mode" },
                  { value: "light", label: t("settings.appearance.light"), icon: "light_mode" },
                  { value: "system", label: t("settings.appearance.system"), icon: "contrast" },
                ]}
              />
            </Row>
          </Section>

          <Section title={t("settings.sync.section")}>
            <SyncSection />
          </Section>

          <Section title={t("dictionary.title")}>
            <div className="flex flex-col gap-3 py-3">
              <p className="t-body-md text-on-surface-variant">{t("dictionary.hint")}</p>
              <DictionaryInstall manage />
              <p className="t-body-md text-on-surface-muted">{t("dictionary.attribution")}</p>
            </div>
          </Section>

          <Section title={t("settings.keys.section")}>
            <ServiceKeysSection />
          </Section>

          <Section title={t("settings.about.section")}>
            <div className="flex flex-col gap-1 py-3">
              <span className="t-title-md">{t("app.name")}</span>
              <MetaLabel>{t("settings.about.platform", { platform: platform.kind })}</MetaLabel>
            </div>
            <UpdateSection />
          </Section>
        </div>
      }
    />
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <MetaLabel>{title}</MetaLabel>
      <Card className="flex flex-col divide-y divide-outline-variant py-1">{children}</Card>
    </section>
  );
}

/** Рядок налаштування: підпис і підказка зліва, контрол справа (на телефоні — під підписом). */
function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const stacked = useLayoutClass() === "compact";
  return (
    <div
      className={
        stacked ? "flex flex-col gap-3 py-3" : "flex items-center justify-between gap-6 py-3"
      }
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="t-title-md">{label}</span>
        {hint && <span className="t-body-md text-on-surface-variant">{hint}</span>}
      </div>
      <div className={stacked ? undefined : "shrink-0"}>{children}</div>
    </div>
  );
}

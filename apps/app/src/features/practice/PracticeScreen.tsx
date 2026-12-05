import { ScreenShell } from "@study/ui";
import { useT } from "../../shared/i18n";
import { PlannedSection } from "../../shared/ui/PlannedList";

/**
 * Практика — усе, що закріплює знання, з усіх курсів: повторення й контрольні.
 * Вправи на увагу/пам'ять/логіку — окремий розділ «Тренування».
 * Тут «робимо»; результати дивимось у «Прогресі».
 */
export function PracticeScreen() {
  const t = useT();
  return (
    <ScreenShell
      header={{ title: t("practice.title"), meta: t("practice.meta"), large: true }}
      primary={
        <div className="flex flex-col gap-8">
          <PlannedSection
            title={t("practice.review.title")}
            hint={t("practice.review.hint")}
            items={[
              { id: "due", icon: "style", stage: 2, label: t("practice.modules.dueCards") },
              { id: "mixed", icon: "shuffle", stage: 5, label: t("practice.modules.mixedReview") },
            ]}
          />
          <PlannedSection
            title={t("practice.checks.title")}
            hint={t("practice.checks.hint")}
            items={[
              {
                id: "pending",
                icon: "fact_check",
                stage: 5,
                label: t("practice.modules.pendingChecks"),
              },
              { id: "retakes", icon: "replay", stage: 5, label: t("practice.modules.retakes") },
            ]}
          />
        </div>
      }
    />
  );
}

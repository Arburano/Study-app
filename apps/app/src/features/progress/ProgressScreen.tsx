import { ScreenShell } from "@study/ui";
import { useT } from "../../shared/i18n";
import { PlannedSection } from "../../shared/ui/PlannedList";

/** Прогрес — звіт за тиждень, оцінки, прогалини й білі плями по всіх курсах. */
export function ProgressScreen() {
  const t = useT();
  return (
    <ScreenShell
      header={{ title: t("progress.title"), meta: t("progress.meta"), large: true }}
      primary={
        <div className="flex flex-col gap-8">
          <PlannedSection
            title={t("progress.week.title")}
            hint={t("progress.week.hint")}
            items={[
              { id: "week", icon: "bar_chart", stage: 2, label: t("progress.modules.weekChart") },
            ]}
          />
          <PlannedSection
            title={t("progress.grades.title")}
            hint={t("progress.grades.hint")}
            items={[
              {
                id: "grades",
                icon: "grading",
                stage: 5,
                label: t("progress.modules.gradeHistory"),
              },
            ]}
          />
          <PlannedSection
            title={t("progress.gaps.title")}
            hint={t("progress.gaps.hint")}
            items={[{ id: "gaps", icon: "report", stage: 5, label: t("progress.modules.gapList") }]}
          />
          <PlannedSection
            title={t("progress.whiteSpots.title")}
            hint={t("progress.whiteSpots.hint")}
            items={[
              {
                id: "coverage",
                icon: "blur_on",
                stage: 5,
                label: t("progress.modules.whiteSpotMap"),
              },
            ]}
          />
        </div>
      }
    />
  );
}

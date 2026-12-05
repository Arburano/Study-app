import type { ExerciseInfo } from "@study/core";
import type { TFunction } from "../../shared/i18n";

/** Результат у одиницях вправи: «23,4 с», «Обсяг 6», «12 правильних». */
export function formatScore(
  t: TFunction,
  locale: string,
  info: ExerciseInfo,
  score: number,
): string {
  switch (info.unit) {
    case "seconds":
      return t("training.score.seconds", {
        value: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(score),
      });
    case "span":
      return t("training.score.span", { value: score });
    case "correct":
      return t("training.score.correct", { count: score });
  }
}

export const SKILL_ICONS = {
  attention: "center_focus_strong",
  memory: "grid_view",
  logic: "extension",
  speed: "bolt",
} as const;

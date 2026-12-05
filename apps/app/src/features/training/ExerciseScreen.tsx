import { DEFAULT_LEVEL, type ExerciseId, findExercise } from "@study/core";
import { Button, Card, EmptyState, MetaLabel, ScreenShell } from "@study/ui";
import { type ComponentType, useCallback, useEffect, useState } from "react";
import { useI18n } from "../../shared/i18n";
import { formatLevel, formatScore } from "../../shared/training/format";
import { ButtonLink, IconLink } from "../../shared/ui/ButtonLink";
import { CorsiGame } from "./games/CorsiGame";
import { DifferencesGame } from "./games/DifferencesGame";
import { MatrixGame } from "./games/MatrixGame";
import { NbackGame } from "./games/NbackGame";
import { SchulteGame } from "./games/SchulteGame";
import { SeriesGame } from "./games/SeriesGame";
import { SprintGame } from "./games/SprintGame";
import type { GameProps } from "./games/types";
import { type ExerciseStats, type GameResult, loadStats, saveResult } from "./results";

const GAMES: Record<ExerciseId, ComponentType<GameProps>> = {
  schulte: SchulteGame,
  differences: DifferencesGame,
  corsi: CorsiGame,
  nback: NbackGame,
  series: SeriesGame,
  matrix: MatrixGame,
  sprint: SprintGame,
};

/** Вправи з фіксованою складністю — рівень не показуємо. */
const FIXED_LEVEL: ReadonlySet<ExerciseId> = new Set(["schulte"]);

type Phase =
  | { kind: "intro" }
  | { kind: "play"; run: number }
  | { kind: "result"; result: GameResult; record: boolean; saveFailed: boolean };

/** Екран вправи: правила → гра (режим занурення, без навігації) → результат і рекорд. */
export function ExerciseScreen({ exerciseId }: { exerciseId: string }) {
  const { t, locale } = useI18n();
  const info = findExercise(exerciseId);
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [stats, setStats] = useState<ExerciseStats | null>(null);
  const [run, setRun] = useState(0);

  const refreshStats = useCallback(() => {
    if (!info) return;
    loadStats()
      .then((all) => setStats(all[info.id]))
      .catch(() => setStats(null));
  }, [info]);

  useEffect(refreshStats, [refreshStats]);

  const finish = useCallback(
    (result: GameResult) => {
      if (!info) return;
      saveResult(info.id, result)
        .then((record) => setPhase({ kind: "result", result, record, saveFailed: false }))
        .catch(() => setPhase({ kind: "result", result, record: false, saveFailed: true }))
        .finally(refreshStats);
    },
    [info, refreshStats],
  );

  if (!info) {
    return (
      <ScreenShell
        header={{ title: t("training.notFound") }}
        primary={
          <EmptyState
            icon="search_off"
            title={t("training.notFound")}
            action={<ButtonLink to="/training">{t("training.backToList")}</ButtonLink>}
          />
        }
      />
    );
  }

  const Game = GAMES[info.id];
  const level = stats?.nextLevel ?? DEFAULT_LEVEL[info.id];
  const showLevel = !FIXED_LEVEL.has(info.id);
  const start = () => {
    setRun((r) => r + 1);
    setPhase({ kind: "play", run: run + 1 });
  };

  return (
    <ScreenShell
      immersive={phase.kind === "play"}
      primaryMaxWidth="reading"
      header={{
        title: t(`training.exercises.${info.id}.title`),
        meta: t(`training.skills.${info.skill}`),
        back: <IconLink to="/training" icon="arrow_back" label={t("training.backToList")} />,
      }}
      primary={
        phase.kind === "play" ? (
          <Game key={phase.run} startLevel={level} onFinish={finish} />
        ) : phase.kind === "intro" ? (
          <Card className="flex flex-col gap-4">
            <p className="t-body-lg">{t(`training.exercises.${info.id}.rules`)}</p>
            <div className="flex flex-col gap-1">
              {showLevel && (
                <MetaLabel strong>
                  {formatLevel(t, info, level)}
                  {stats?.last ? ` · ${t("training.adaptive")}` : ""}
                </MetaLabel>
              )}
              {stats?.best !== undefined && (
                <MetaLabel>
                  {t("training.best")} · {formatScore(t, locale, info, stats.best)}
                </MetaLabel>
              )}
            </div>
            <Button variant="primary" icon="play_arrow" onClick={start} className="self-start">
              {t("training.start")}
            </Button>
          </Card>
        ) : (
          <Card className="flex flex-col items-center gap-4 py-8 text-center">
            <MetaLabel>{phase.record ? t("training.newRecord") : t("training.result")}</MetaLabel>
            <span className="t-display-lg lining-nums tabular-nums">
              {formatScore(t, locale, info, phase.result.score)}
            </span>
            <MetaLabel>
              {t("training.mistakes")} · {phase.result.mistakes}
              {stats?.best !== undefined && !phase.record
                ? ` · ${t("training.best")} · ${formatScore(t, locale, info, stats.best)}`
                : ""}
            </MetaLabel>
            {showLevel && stats && stats.attempts > 0 && !phase.saveFailed && (
              <span className="t-body-md text-on-surface-variant">
                {t("training.nextStart", { level: formatLevel(t, info, stats.nextLevel) })}
              </span>
            )}
            {phase.saveFailed && (
              <span className="t-body-md text-error">{t("training.saveFailed")}</span>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink to="/training" variant="ghost">
                {t("training.backToList")}
              </ButtonLink>
              <Button variant="primary" icon="replay" onClick={start}>
                {t("training.again")}
              </Button>
            </div>
          </Card>
        )
      }
    />
  );
}

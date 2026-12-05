import { type ExerciseInfo, exercisesOf, SKILLS } from "@study/core";
import {
  Card,
  Icon,
  MetaLabel,
  ScreenShell,
  SectionHeader,
  Skeleton,
  useLayoutClass,
} from "@study/ui";
import { useEffect, useState } from "react";
import { useI18n } from "../../shared/i18n";
import { formatLevel, formatScore, SKILL_ICONS } from "../../shared/training/format";
import { ButtonLink } from "../../shared/ui/ButtonLink";
import { type ExerciseStats, loadStats, type StatsMap } from "./results";

/** Тренування: вправи, згруповані за навичками — увага, пам'ять, логіка, швидкість. */
export function TrainingScreen() {
  const { t } = useI18n();
  const compact = useLayoutClass() === "compact";
  const [stats, setStats] = useState<StatsMap | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadStats()
      .then(setStats)
      .catch(() => setFailed(true));
  }, []);

  return (
    <ScreenShell
      header={{ title: t("training.title"), meta: t("training.meta"), large: true }}
      primary={
        <div className="flex flex-col gap-8">
          <p className="t-body-md text-on-surface-variant">{t("training.hint")}</p>
          {SKILLS.map((skill) => (
            <section key={skill} className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Icon name={SKILL_ICONS[skill]} className="text-on-surface-variant" />
                <SectionHeader title={t(`training.skills.${skill}`)} />
              </div>
              <ul
                className={
                  compact
                    ? "flex flex-col gap-3"
                    : "grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4"
                }
              >
                {exercisesOf(skill).map((info) => (
                  <li key={info.id}>
                    <ExerciseCard
                      info={info}
                      stats={stats?.[info.id]}
                      loading={!stats && !failed}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      }
    />
  );
}

function ExerciseCard({
  info,
  stats,
  loading,
}: {
  info: ExerciseInfo;
  stats?: ExerciseStats;
  loading: boolean;
}) {
  const { t, locale } = useI18n();
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="t-title-md">{t(`training.exercises.${info.id}.title`)}</span>
        <span className="t-body-md text-on-surface-variant">
          {t(`training.exercises.${info.id}.short`)}
        </span>
      </div>
      <div className="mt-auto flex items-end justify-between gap-3">
        {loading ? (
          <Skeleton className="h-8 w-32" />
        ) : stats?.best !== undefined ? (
          <div className="flex flex-col gap-0.5">
            <MetaLabel>
              {t("training.best")} · {t("training.attempts", { count: stats.attempts })}
            </MetaLabel>
            <span className="t-title-lg tabular-nums">
              {formatScore(t, locale, info, stats.best)}
            </span>
            {info.id !== "schulte" && (
              <MetaLabel>{formatLevel(t, info, stats.nextLevel)}</MetaLabel>
            )}
          </div>
        ) : (
          <MetaLabel>{t("training.never")}</MetaLabel>
        )}
        <ButtonLink to={`/training/${info.id}`} variant="primary" icon="play_arrow">
          {t("training.start")}
        </ButtonLink>
      </div>
    </Card>
  );
}

import { EXERCISES, SKILLS } from "@study/core";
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
import { ButtonLink } from "../../shared/ui/ButtonLink";
import { formatScore, SKILL_ICONS } from "./format";
import { loadStats, type StatsMap } from "./results";

/** Тренування: по вправі на навичку — увага, пам'ять, логіка, швидкість мислення. */
export function TrainingScreen() {
  const { t, locale } = useI18n();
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
        <div className="flex flex-col gap-6">
          <p className="t-body-md text-on-surface-variant">{t("training.hint")}</p>
          <ul
            className={
              compact
                ? "flex flex-col gap-3"
                : "grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4"
            }
          >
            {SKILLS.map((skill) => {
              const info = EXERCISES.find((e) => e.skill === skill);
              if (!info) return null;
              const s = stats?.[info.id];
              return (
                <li key={skill}>
                  <Card className="flex h-full flex-col gap-4">
                    <SectionHeader title={t(`training.skills.${skill}`)} />
                    <div className="flex items-start gap-3">
                      <Icon name={SKILL_ICONS[skill]} className="mt-0.5 text-on-surface-variant" />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="t-title-md">
                          {t(`training.exercises.${info.id}.title`)}
                        </span>
                        <span className="t-body-md text-on-surface-variant">
                          {t(`training.exercises.${info.id}.short`)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-3">
                      {!stats && !failed ? (
                        <Skeleton className="h-8 w-32" />
                      ) : s?.best !== undefined ? (
                        <div className="flex flex-col gap-0.5">
                          <MetaLabel>
                            {t("training.best")} · {t("training.attempts", { count: s.attempts })}
                          </MetaLabel>
                          <span className="t-title-lg tabular-nums">
                            {formatScore(t, locale, info, s.best)}
                          </span>
                        </div>
                      ) : (
                        <MetaLabel>{t("training.never")}</MetaLabel>
                      )}
                      <ButtonLink to={`/training/${info.id}`} variant="primary" icon="play_arrow">
                        {t("training.start")}
                      </ButtonLink>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </div>
      }
    />
  );
}

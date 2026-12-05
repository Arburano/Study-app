import { Card, Chip, Icon, MetaLabel, ProgressBar, ScreenShell, useLayoutClass } from "@study/ui";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { COURSE_AREAS, COURSES, type CourseArea, courseUrl } from "../../shared/courses/catalog";
import { useT } from "../../shared/i18n";

/** Усі курси: мови, техніка, природничі, гуманітарні (docs/SCREENS.md, «Курси»). */
export function CoursesScreen() {
  const t = useT();
  const compact = useLayoutClass() === "compact";
  const [area, setArea] = useState<CourseArea | "all">("all");
  const visible = COURSES.filter((c) => area === "all" || c.area === area);

  return (
    <ScreenShell
      header={{ title: t("courses.title"), meta: t("courses.meta"), large: true }}
      primary={
        <div className="flex flex-col gap-4">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none]">
            {(["all", ...COURSE_AREAS] as const).map((a) => (
              <Chip
                key={a}
                label={t(`courses.areas.${a}`)}
                selected={area === a}
                onClick={() => setArea(a)}
              />
            ))}
          </div>
          <ul
            className={
              compact
                ? "flex flex-col gap-3"
                : "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4"
            }
          >
            {visible.map((course) => (
              <li key={course.id}>
                <Link to={courseUrl(course.id)} className="group block h-full rounded-lg">
                  <Card className="flex h-full flex-col gap-3 transition-state group-hover:border-outline">
                    <div className="flex items-start gap-3">
                      <Icon name={course.icon} className="mt-0.5 text-on-surface-variant" />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="t-title-md">{t(`courses.list.${course.id}.title`)}</span>
                        <MetaLabel>
                          {t(`courses.areas.${course.area}`)} ·{" "}
                          {t(`courses.list.${course.id}.meta`)}
                        </MetaLabel>
                      </div>
                      <Icon name="chevron_right" className="text-on-surface-variant" />
                    </div>
                    <div className="flex items-center gap-3">
                      <ProgressBar value={0} label={t("courses.progress")} className="flex-1" />
                      <MetaLabel>0%</MetaLabel>
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
            <li>
              <Card tone="muted" className="flex h-full items-start gap-3">
                <Icon name="add" className="mt-0.5 text-on-surface-variant" />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="t-title-md">{t("courses.add")}</span>
                  <span className="t-body-md text-on-surface-variant">{t("courses.addHint")}</span>
                </div>
              </Card>
            </li>
          </ul>
        </div>
      }
    />
  );
}

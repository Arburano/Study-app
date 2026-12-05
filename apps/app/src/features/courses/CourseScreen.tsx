import { Card, EmptyState, Icon, ScreenShell, TabNav, useLayoutClass } from "@study/ui";
import { RouterLink } from "../../app/RouterLink";
import {
  type CourseTab,
  courseTabs,
  courseUrl,
  findCourse,
  isCourseTab,
  TAB_ICONS,
  tabModules,
} from "../../shared/courses/catalog";
import { useT } from "../../shared/i18n";
import { ButtonLink, IconLink } from "../../shared/ui/ButtonLink";
import { PlannedList } from "../../shared/ui/PlannedList";

/**
 * Сторінка курсу: однаковий набір вкладок для всіх курсів
 * (Огляд · Уроки · Матеріали · Практика · [Словник] · Мапа · Тести).
 */
export function CourseScreen({ courseId, tab = "overview" }: { courseId: string; tab?: string }) {
  const t = useT();
  const layout = useLayoutClass();
  const course = findCourse(courseId);
  const tabs = course ? courseTabs(course) : [];

  if (!course || !isCourseTab(tab) || !tabs.includes(tab)) {
    return (
      <ScreenShell
        header={{ title: t("courses.notFound") }}
        primary={
          <EmptyState
            icon="search_off"
            title={t("courses.notFound")}
            action={<ButtonLink to="/courses">{t("courses.title")}</ButtonLink>}
          />
        }
      />
    );
  }

  const active: CourseTab = tab;
  const modules = tabModules(course, active);

  return (
    <ScreenShell
      header={{
        title: t(`courses.list.${course.id}.title`),
        meta: `${t(`courses.areas.${course.area}`)} · ${t(`courses.list.${course.id}.meta`)}`,
        back:
          layout === "expanded" ? undefined : (
            <IconLink to="/courses" icon="arrow_back" label={t("common.back")} />
          ),
        tabs: (
          <TabNav
            label={t("courses.title")}
            LinkComponent={RouterLink}
            items={tabs.map((id) => ({
              id,
              to: courseUrl(course.id, id),
              label: t(`courses.tabs.${id}`),
              icon: TAB_ICONS[id],
              active: id === active,
            }))}
          />
        ),
      }}
      primary={
        <div className="flex flex-col gap-4">
          <p className="t-body-md text-on-surface-variant">{t(`courses.tabHints.${active}`)}</p>
          {course.area === "languages" && (active === "overview" || active === "materials") && (
            <Card className="flex flex-wrap items-center gap-3">
              <Icon name="smart_display" className="text-on-surface-variant" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="t-title-md">{t("player.entry.title")}</span>
                <span className="t-body-md text-on-surface-variant">{t("player.entry.hint")}</span>
              </div>
              <ButtonLink to={`/courses/${course.id}/watch`} variant="primary" icon="play_arrow">
                {t("player.entry.open")}
              </ButtonLink>
            </Card>
          )}
          <PlannedList
            items={modules.map((mod) => ({
              id: mod.key,
              icon: mod.icon,
              stage: mod.stage,
              label: t(`courses.modules.${mod.key}`),
            }))}
          />
        </div>
      }
    />
  );
}

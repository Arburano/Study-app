import {
  Button,
  Card,
  EmptyState,
  MetaLabel,
  ProgressBar,
  ScreenShell,
  SectionHeader,
  StatTile,
  useLayoutClass,
} from "@study/ui";
import { useI18n } from "../../shared/i18n";
import { ButtonLink, IconLink } from "../../shared/ui/ButtonLink";

type TrackId = "lang" | "learn" | "lab";

const TRACKS: ReadonlyArray<{ id: TrackId; icon: string; to: string }> = [
  { id: "lang", icon: "play_circle", to: "/lang" },
  { id: "learn", icon: "school", to: "/learn" },
  { id: "lab", icon: "memory", to: "/lab" },
];

/** Головна (docs/SCREENS.md §1). Дані активності з'являться з БД на етапі 2 — поки порожній стан. */
export function HomeScreen() {
  const { t, locale } = useI18n();
  const layout = useLayoutClass();
  const compact = layout === "compact";

  const stats = { hours: 0, cardsDue: 0, nodes: 0, streak: 0 };
  const today = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const tiles = compact ? (
    <div className="grid grid-cols-3 gap-2">
      <StatTile
        dense
        label={t("home.stats.weekShort")}
        value={t("home.stats.weekValue", { hours: stats.hours })}
      />
      <StatTile dense label={t("home.stats.retentionShort")} value="—" />
      <StatTile dense label={t("home.stats.nodesShort")} value={stats.nodes} />
    </div>
  ) : (
    <div className="grid grid-cols-2 gap-4 expanded:grid-cols-4 landscape:grid-cols-4">
      <StatTile
        label={t("home.stats.week")}
        value={t("home.stats.weekValue", { hours: stats.hours })}
      />
      <StatTile
        label={t("home.stats.retention")}
        value="—"
        caption={t("home.stats.cardsDue", { count: stats.cardsDue })}
      />
      <StatTile label={t("home.stats.nodes")} value={stats.nodes} />
      <StatTile
        label={t("home.stats.streak")}
        value={t("home.stats.streakValue", { count: stats.streak })}
      />
    </div>
  );

  const schedule = (
    <section className="flex flex-col gap-3">
      <SectionHeader title={t("home.schedule")} />
      <EmptyState
        icon="event_available"
        title={t("home.scheduleEmpty")}
        description={t("home.scheduleEmptyHint")}
      />
    </section>
  );

  const tracks = (
    <section className="flex flex-col gap-3">
      <SectionHeader
        title={t("home.learningState")}
        aside={compact ? undefined : t("home.lastDays")}
      />
      {TRACKS.map((track) => (
        <Card key={track.id} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="truncate t-title-md">{t(`home.tracks.${track.id}.title`)}</h2>
            <MetaLabel>0%</MetaLabel>
          </div>
          <ProgressBar value={0} label={t(`home.tracks.${track.id}.title`)} />
          <div className="flex items-center justify-between gap-3">
            <p className="t-body-md text-on-surface-variant">
              {t(`home.tracks.${track.id}.empty`)}
            </p>
            {!compact && (
              <ButtonLink to={track.to} icon={track.icon}>
                {t("common.open")}
              </ButtonLink>
            )}
          </div>
        </Card>
      ))}
    </section>
  );

  const body =
    layout === "expanded" ? (
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] items-start gap-6">
        {tracks}
        <Card className="flex flex-col gap-3">{schedule}</Card>
      </div>
    ) : layout === "compact-landscape" ? (
      <div className="grid grid-cols-2 items-start gap-6">
        {schedule}
        {tracks}
      </div>
    ) : (
      // Телефон / планшет: спершу «що робити зараз», потім стан навчання.
      <div className="flex flex-col gap-6">
        {schedule}
        {tracks}
      </div>
    );

  return (
    <ScreenShell
      header={{
        title: compact ? t("home.titleShort") : t("home.title"),
        meta: compact ? `${today} · ${t("goal.progress", { done: 0, total: 45 })}` : today,
        large: true,
        // На телефоні вертикально налаштувань немає в нижній навігації — вхід тут.
        actions: compact ? (
          <IconLink to="/settings" icon="settings" label={t("nav.settings")} />
        ) : (
          <Button variant="primary" icon="play_arrow" disabled>
            {t("home.startSession")}
          </Button>
        ),
      }}
      primary={
        <div className="flex flex-col gap-6">
          {tiles}
          {body}
        </div>
      }
    />
  );
}

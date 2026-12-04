import { AppShell, MetaLabel, type NavItem, ProgressBar } from "@study/ui";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { useT } from "../shared/i18n";
import { useAutoSync } from "../shared/sync/useAutoSync";
import { RouterLink } from "./RouterLink";

const SECTIONS = [
  { id: "home", to: "/", icon: "space_dashboard", match: (p: string) => p === "/" },
  { id: "lang", to: "/lang", icon: "play_circle", match: (p: string) => p.startsWith("/lang") },
  { id: "learn", to: "/learn", icon: "school", match: (p: string) => p.startsWith("/learn") },
  { id: "lab", to: "/lab", icon: "memory", match: (p: string) => p.startsWith("/lab") },
] as const;

export function AppLayout() {
  const t = useT();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useAutoSync();

  const items: NavItem[] = SECTIONS.map((s) => ({
    id: s.id,
    to: s.to,
    icon: s.icon,
    label: t(`nav.${s.id}`),
    active: s.match(pathname),
  }));
  const footerItems: NavItem[] = [
    {
      id: "settings",
      to: "/settings",
      icon: "settings",
      label: t("nav.settings"),
      active: pathname.startsWith("/settings"),
    },
  ];

  // Ціль дня: поки немає даних активності (етап 2) — 0 хв.
  const goal = { done: 0, total: 45 };

  return (
    <AppShell
      brand={
        <span className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="size-7" />
          {t("app.name")}
        </span>
      }
      brandBadge={t("app.sectionHub")}
      items={items}
      footerItems={footerItems}
      navLabel={t("nav.label")}
      LinkComponent={RouterLink}
      sidebarFooter={
        <div className="flex flex-col gap-2">
          <MetaLabel>{t("goal.title")}</MetaLabel>
          <div className="flex items-baseline justify-between">
            <span className="t-mono-md">{t("goal.progress", goal)}</span>
            <MetaLabel>{Math.round((goal.done / goal.total) * 100)}%</MetaLabel>
          </div>
          <ProgressBar value={goal.done / goal.total} label={t("goal.title")} />
        </div>
      }
    >
      <Outlet />
    </AppShell>
  );
}

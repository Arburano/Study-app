import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { AppLayout } from "../app/AppLayout";
import { UiKitScreen } from "../features/dev/UiKitScreen";
import { HomeScreen } from "../features/home/HomeScreen";
import { NotFoundScreen } from "../features/sections/NotFoundScreen";
import { SectionHubScreen } from "../features/sections/SectionHubScreen";
import { SettingsScreen } from "../features/settings/SettingsScreen";

// Маршрути тонкі: лише зв'язують URL з екранами фіч.
const rootRoute = createRootRoute({ component: AppLayout, notFoundComponent: NotFoundScreen });

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/", component: HomeScreen }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/lang",
    component: () => <SectionHubScreen section="lang" />,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/learn",
    component: () => <SectionHubScreen section="learn" />,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/lab",
    component: () => <SectionHubScreen section="lab" />,
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/settings", component: SettingsScreen }),
  createRoute({ getParentRoute: () => rootRoute, path: "/dev/ui", component: UiKitScreen }),
]);

export const router = createRouter({ routeTree, defaultPreload: "intent" });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

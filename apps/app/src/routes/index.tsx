import { createRootRoute, createRoute, createRouter, useParams } from "@tanstack/react-router";
import { AppLayout } from "../app/AppLayout";
import { CourseScreen } from "../features/courses/CourseScreen";
import { CoursesScreen } from "../features/courses/CoursesScreen";
import { UiKitScreen } from "../features/dev/UiKitScreen";
import { HomeScreen } from "../features/home/HomeScreen";
import { PlayerScreen } from "../features/player/PlayerScreen";
import { PracticeScreen } from "../features/practice/PracticeScreen";
import { ProgressScreen } from "../features/progress/ProgressScreen";
import { NotFoundScreen } from "../features/sections/NotFoundScreen";
import { SettingsScreen } from "../features/settings/SettingsScreen";
import { ExerciseScreen } from "../features/training/ExerciseScreen";
import { TrainingScreen } from "../features/training/TrainingScreen";

// Маршрути тонкі: лише зв'язують URL з екранами фіч.
const rootRoute = createRootRoute({ component: AppLayout, notFoundComponent: NotFoundScreen });

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/", component: HomeScreen }),
  createRoute({ getParentRoute: () => rootRoute, path: "/courses", component: CoursesScreen }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/courses/$courseId",
    component: function CourseOverviewRoute() {
      const { courseId } = useParams({ from: "/courses/$courseId" });
      return <CourseScreen courseId={courseId} />;
    },
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/courses/$courseId/watch",
    component: function PlayerRoute() {
      const { courseId } = useParams({ from: "/courses/$courseId/watch" });
      return <PlayerScreen courseId={courseId} />;
    },
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/courses/$courseId/$tab",
    component: function CourseTabRoute() {
      const { courseId, tab } = useParams({ from: "/courses/$courseId/$tab" });
      return <CourseScreen courseId={courseId} tab={tab} />;
    },
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/practice", component: PracticeScreen }),
  createRoute({ getParentRoute: () => rootRoute, path: "/training", component: TrainingScreen }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/training/$exerciseId",
    component: function ExerciseRoute() {
      const { exerciseId } = useParams({ from: "/training/$exerciseId" });
      return <ExerciseScreen exerciseId={exerciseId} />;
    },
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/progress", component: ProgressScreen }),
  createRoute({ getParentRoute: () => rootRoute, path: "/settings", component: SettingsScreen }),
  createRoute({ getParentRoute: () => rootRoute, path: "/dev/ui", component: UiKitScreen }),
]);

export const router = createRouter({ routeTree, defaultPreload: "intent" });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

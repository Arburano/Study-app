import { LayoutProvider } from "@study/ui";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "../routes";
import { I18nProvider } from "../shared/i18n";
import { ThemeController } from "../shared/settings/ThemeController";

export function App() {
  return (
    <LayoutProvider>
      <I18nProvider>
        <ThemeController />
        <RouterProvider router={router} />
      </I18nProvider>
    </LayoutProvider>
  );
}

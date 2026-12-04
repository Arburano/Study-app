import { EmptyState, ScreenShell } from "@study/ui";
import { useT } from "../../shared/i18n";
import { ButtonLink } from "../../shared/ui/ButtonLink";

export function NotFoundScreen() {
  const t = useT();
  return (
    <ScreenShell
      header={{ title: t("notFound.title") }}
      primary={
        <EmptyState
          icon="explore_off"
          title={t("notFound.title")}
          action={<ButtonLink to="/">{t("notFound.action")}</ButtonLink>}
        />
      }
    />
  );
}

import { type Cue, formatTimecode } from "@study/core";
import { Button, IconButton, MetaLabel } from "@study/ui";
import { useT } from "../../shared/i18n";
import type { SelectedWord } from "./SubtitleLine";

/**
 * Інспектор слова (перший зріз): слово, репліка, таймкод. Лема, IPA, переклад у контексті
 * й «+ В словник» з'являться з офлайн-словником і ШІ (етапи 1–2).
 */
export function WordInspector({
  word,
  cue,
  offsetMs,
  onRepeat,
  onResume,
  dense = false,
}: {
  word: SelectedWord | null;
  cue: Cue | undefined;
  offsetMs: number;
  onRepeat: () => void;
  onResume: () => void;
  /** Телефон: без контексту репліки (її й так видно над шторкою / поруч). */
  dense?: boolean;
}) {
  const t = useT();
  if (!word || !cue) {
    return (
      <div className="flex flex-col gap-2">
        <MetaLabel>{t("player.inspector.title")}</MetaLabel>
        <p className="t-body-md text-on-surface-variant">{t("player.inspector.empty")}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {!dense && (
        <MetaLabel>
          {t("player.inspector.title")} · {t("player.paused")}
        </MetaLabel>
      )}
      <span className="t-headline-md break-words" lang="en">
        {word.norm}
      </span>
      {!dense && (
        <div className="flex flex-col gap-1 rounded-md border border-outline-variant p-3">
          <MetaLabel>
            {t("player.inspector.inCue")} · {formatTimecode(cue.start + offsetMs)}
          </MetaLabel>
          <p className="t-body-md whitespace-pre-line" lang="en">
            {cue.text}
          </p>
        </div>
      )}
      {!dense && <p className="t-body-md text-on-surface-variant">{t("player.inspector.soon")}</p>}
      <div className="flex flex-wrap gap-2">
        {dense ? (
          <IconButton
            icon="replay"
            label={t("player.repeat")}
            variant="secondary"
            onClick={onRepeat}
          />
        ) : (
          <Button icon="replay" onClick={onRepeat}>
            {t("player.repeat")}
          </Button>
        )}
        <Button variant="primary" icon="play_arrow" onClick={onResume}>
          {t("player.resume")}
        </Button>
      </div>
    </div>
  );
}

import { type Cue, formatTimecode } from "@study/core";
import { Button, IconButton, MetaLabel } from "@study/ui";
import { useT } from "../../shared/i18n";
import { DictionaryCard } from "./DictionaryCard";
import type { SelectedWord } from "./SubtitleLine";

/**
 * Інспектор слова: стаття офлайн-словника (лема, IPA, переклад, тлумачення), репліка й таймкод.
 * Переклад у контексті від ШІ й «+ В словник» — наступні зрізи.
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
  // Телефон: дії першими — шторка низька, стаття прокручується під ними.
  const actions = (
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
  );
  return (
    <div className="flex flex-col gap-4">
      {dense && actions}
      {!dense && (
        <MetaLabel>
          {t("player.inspector.title")} · {t("player.paused")}
        </MetaLabel>
      )}
      <DictionaryCard word={word} cue={cue} dense={dense} />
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
      {!dense && actions}
    </div>
  );
}

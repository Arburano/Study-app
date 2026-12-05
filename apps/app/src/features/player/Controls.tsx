import { formatTimecode } from "@study/core";
import { cn, IconButton, Keycap, MetaLabel } from "@study/ui";
import { useT } from "../../shared/i18n";
import type { Playback } from "./usePlayback";

const OFFSET_STEP = 250;

/** Прогрес, відтворення, «Повторити», репліка назад/вперед, зміщення субтитрів. */
export function Controls({
  playback,
  offsetMs,
  onOffset,
  hasSubtitles,
  className,
}: {
  playback: Playback;
  offsetMs: number;
  onOffset: (ms: number) => void;
  hasSubtitles: boolean;
  className?: string;
}) {
  const t = useT();
  const { playing, second, duration } = playback;
  const status = `${playing ? t("player.playing") : t("player.paused")} · ${formatTimecode(second * 1000)}${
    duration ? ` / ${formatTimecode(duration)}` : ""
  }`;
  const seconds = new Intl.NumberFormat(undefined, {
    signDisplay: "exceptZero",
    minimumFractionDigits: 2,
  }).format(offsetMs / 1000);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <input
        type="range"
        min={0}
        max={Math.max(1, Math.round(duration / 1000))}
        step={1}
        value={second}
        onChange={(e) => playback.seek(Number(e.target.value) * 1000)}
        aria-label={t("player.seek")}
        className="h-6 w-full cursor-pointer accent-on-surface"
      />
      <div className="flex flex-wrap items-center gap-1">
        <IconButton
          icon={playing ? "pause" : "play_arrow"}
          label={playing ? t("player.pause") : t("player.play")}
          variant="secondary"
          filled
          onClick={playback.toggle}
        />
        {hasSubtitles && (
          <>
            <IconButton
              icon="skip_previous"
              label={t("player.prevCue")}
              onClick={() => playback.step(-1)}
            />
            <IconButton icon="replay" label={t("player.repeat")} onClick={playback.repeat} />
            <IconButton
              icon="skip_next"
              label={t("player.nextCue")}
              onClick={() => playback.step(1)}
            />
          </>
        )}
        <MetaLabel className="ml-2 tabular-nums" aria-live="off">
          {status}
        </MetaLabel>
        <span className="inline-flex gap-1">
          <Keycap>␣</Keycap>
          <Keycap>←</Keycap>
          <Keycap>R</Keycap>
          <Keycap>→</Keycap>
        </span>
        {hasSubtitles && (
          <div className="ml-auto flex items-center gap-1">
            <IconButton
              icon="remove"
              label={t("player.offsetEarlier")}
              onClick={() => onOffset(offsetMs - OFFSET_STEP)}
            />
            <MetaLabel className="min-w-20 text-center tabular-nums">
              {t("player.offset", { value: seconds })}
            </MetaLabel>
            <IconButton
              icon="add"
              label={t("player.offsetLater")}
              onClick={() => onOffset(offsetMs + OFFSET_STEP)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

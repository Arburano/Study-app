import { formatTimecode } from "@study/core";
import {
  Button,
  Card,
  cn,
  EmptyState,
  IconButton,
  MetaLabel,
  ScreenShell,
  Sheet,
  useLayoutClass,
  useShell,
} from "@study/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { courseUrl, findCourse } from "../../shared/courses/catalog";
import { useT } from "../../shared/i18n";
import { ButtonLink, IconLink } from "../../shared/ui/ButtonLink";
import { Controls } from "./Controls";
import { SourcePicker } from "./SourcePicker";
import { type SelectedWord, SubtitleLine } from "./SubtitleLine";
import { usePlayerSource } from "./sourceStore";
import { usePlayback } from "./usePlayback";
import { WordInspector } from "./WordInspector";

/** Мовний плеєр курсу: вибір джерела → відео з клікабельними субтитрами (docs/SCREENS.md §2). */
export function PlayerScreen({ courseId }: { courseId: string }) {
  const t = useT();
  const course = findCourse(courseId);
  const video = usePlayerSource((s) => s.video);
  const [picking, setPicking] = useState(!video);
  const back = courseUrl(courseId, "materials");

  if (course?.area !== "languages") {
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

  if (picking || !video) {
    return (
      <ScreenShell
        primaryMaxWidth="reading"
        header={{
          title: t("player.title"),
          meta: t(`courses.list.${course.id}.title`),
          back: <IconLink to={back} icon="arrow_back" label={t("common.back")} />,
        }}
        primary={<SourcePicker onReady={() => setPicking(false)} />}
      />
    );
  }

  return <PlayerView back={back} onPickFiles={() => setPicking(true)} />;
}

function PlayerView({ back, onPickFiles }: { back: string; onPickFiles: () => void }) {
  const t = useT();
  const layout = useLayoutClass();
  const { video, subtitles, offsetMs, setOffset } = usePlayerSource();
  const cues = subtitles?.cues ?? EMPTY;
  const ref = useRef<HTMLVideoElement>(null);
  const [autopause, setAutopause] = useState(false);
  const playback = usePlayback(ref, cues, offsetMs, autopause);
  const [selected, setSelected] = useState<SelectedWord | null>(null);
  const pausedByTap = useRef(false);

  // Відтворення знову пішло (кнопкою чи пробілом) — вибір слова знімається.
  useEffect(() => {
    if (playback.playing) {
      setSelected(null);
      pausedByTap.current = false;
    }
  }, [playback.playing]);

  const onWord = useCallback(
    (word: SelectedWord) => {
      if (playback.playing) {
        pausedByTap.current = true;
        playback.pause();
      }
      setSelected(word);
    },
    [playback.playing, playback.pause],
  );

  const resume = useCallback(() => {
    setSelected(null);
    playback.play();
  }, [playback.play]);

  const closeInspector = useCallback(() => {
    setSelected(null);
    if (pausedByTap.current) playback.play();
    pausedByTap.current = false;
  }, [playback.play]);

  useHotkeys({
    toggle: playback.toggle,
    repeat: playback.repeat,
    step: playback.step,
    autopause: () => setAutopause((v) => !v),
    escape: closeInspector,
  });

  // На паузі показуємо останню репліку, щоб у ній можна було натиснути слово.
  const shownIndex =
    selected?.cueIndex ??
    (playback.cueIndex >= 0 ? playback.cueIndex : playback.playing ? -1 : playback.lastCueIndex);
  const cue = shownIndex >= 0 ? cues[shownIndex] : undefined;
  const selectedCue = selected ? cues[selected.cueIndex] : undefined;

  const videoEl = (
    // biome-ignore lint/a11y/useMediaCaption: субтитри показує власний клікабельний рядок
    <video
      ref={ref}
      src={video?.url}
      playsInline
      preload="metadata"
      onClick={playback.toggle}
      className="h-full w-full bg-surface-lowest object-contain"
    />
  );

  const autopauseButton = (
    <Button
      variant="outline"
      icon={autopause ? "pause_circle" : "play_circle"}
      aria-pressed={autopause}
      onClick={() => setAutopause((v) => !v)}
    >
      {autopause ? t("player.autopauseOn") : t("player.autopauseOff")}
    </Button>
  );

  const subtitleBody = !subtitles ? (
    <p className="t-body-md text-on-surface-variant">{t("player.noSubtitles")}</p>
  ) : cue ? (
    <SubtitleLine
      key={cue.index}
      cue={cue}
      selected={selected}
      onWord={onWord}
      size={layout === "compact" ? "lg" : "md"}
    />
  ) : (
    <p className="t-body-md text-on-surface-muted" aria-hidden="true">
      …
    </p>
  );

  const inspector = (
    <WordInspector
      word={selected}
      cue={selectedCue}
      offsetMs={offsetMs}
      onRepeat={playback.repeat}
      onResume={resume}
      dense={layout === "compact" || layout === "compact-landscape"}
    />
  );

  const errorNote = playback.error && (
    <p className="t-body-md text-error" role="alert">
      {t("player.videoError")}
    </p>
  );

  if (layout === "compact-landscape") {
    return (
      <Immersive
        back={back}
        title={video?.name ?? ""}
        timecode={formatTimecode(playback.second * 1000)}
        actions={autopauseButton}
        video={videoEl}
        subtitle={subtitles ? subtitleBody : null}
        inspector={selected ? inspector : null}
        onCloseInspector={closeInspector}
        controls={
          <Controls
            playback={playback}
            offsetMs={offsetMs}
            onOffset={setOffset}
            hasSubtitles={Boolean(subtitles)}
          />
        }
        error={errorNote}
      />
    );
  }

  const header = {
    title: video?.name ?? "",
    meta: formatTimecode(playback.second * 1000),
    back: <IconLink to={back} icon="arrow_back" label={t("common.back")} />,
    actions: (
      <>
        {autopauseButton}
        <IconButton icon="folder_open" label={t("player.changeFiles")} onClick={onPickFiles} />
      </>
    ),
  };

  const subtitleCard = (
    <div className="flex flex-col gap-3">
      <MetaLabel>{t("player.subtitlesHint")}</MetaLabel>
      <div className="min-h-16">{subtitleBody}</div>
    </div>
  );

  if (layout === "compact") {
    return (
      <ScreenShell
        immersive
        header={header}
        primary={
          <div className="flex flex-col gap-4">
            {/* Відео sticky вгорі; шторка інспектора не перекриває його */}
            <div className="sticky top-0 z-10 -mx-4 -mt-4 flex flex-col gap-2 bg-bg pb-2">
              <div className="aspect-video w-full">{videoEl}</div>
              <Controls
                className="px-4"
                playback={playback}
                offsetMs={offsetMs}
                onOffset={setOffset}
                hasSubtitles={Boolean(subtitles)}
              />
            </div>
            {errorNote}
            {subtitleCard}
            <Sheet
              open={Boolean(selected)}
              onOpenChange={(open) => !open && closeInspector()}
              title={t("player.inspector.title")}
              closeLabel={t("common.close")}
              modal={false}
            >
              {inspector}
            </Sheet>
          </div>
        }
      />
    );
  }

  return (
    <ScreenShell
      header={header}
      primary={
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3 p-0! overflow-hidden">
            <div className="aspect-video w-full">{videoEl}</div>
            <Controls
              className="px-4 pb-3"
              playback={playback}
              offsetMs={offsetMs}
              onOffset={setOffset}
              hasSubtitles={Boolean(subtitles)}
            />
          </Card>
          {errorNote}
          <Card>{subtitleCard}</Card>
        </div>
      }
      tertiary={<Card>{inspector}</Card>}
      tabs={{ tertiary: { label: t("player.inspector.title"), icon: "dictionary" } }}
    />
  );
}

const EMPTY: never[] = [];

/** Телефон горизонтально: відео на весь екран, оверлеї, інспектор — плаваюча картка справа. */
function Immersive({
  back,
  title,
  timecode,
  actions,
  video,
  subtitle,
  inspector,
  onCloseInspector,
  controls,
  error,
}: {
  back: string;
  title: string;
  timecode: string;
  actions: React.ReactNode;
  video: React.ReactNode;
  subtitle: React.ReactNode;
  inspector: React.ReactNode;
  onCloseInspector: () => void;
  controls: React.ReactNode;
  error: React.ReactNode;
}) {
  const t = useT();
  const { setNavHidden } = useShell();
  useEffect(() => {
    setNavHidden(true);
    return () => setNavHidden(false);
  }, [setNavHidden]);

  return (
    <div className="fixed inset-0 z-30 bg-surface-lowest">
      <div className="absolute inset-0">{video}</div>
      <div className="absolute inset-x-0 top-0 flex items-center gap-3 bg-bg/70 px-[calc(var(--s-4)+var(--safe-left))] py-2">
        <IconLink to={back} icon="arrow_back" label={t("common.back")} />
        <span className="min-w-0 flex-1 truncate t-title-md">{title}</span>
        <MetaLabel className="tabular-nums">{timecode}</MetaLabel>
        {actions}
      </div>
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex flex-col gap-2 px-[calc(var(--s-4)+var(--safe-left))] pb-[calc(var(--s-2)+var(--safe-bottom))]",
          // інспектор праворуч — субтитри зсуваються ліворуч, щоб їх не перекривати
          inspector ? "items-start" : "items-center",
        )}
      >
        {subtitle && (
          <div
            className={cn(
              "rounded-lg bg-surface/85 px-4 py-2",
              inspector ? "max-w-[56%]" : "max-w-[80%] text-center",
            )}
          >
            {subtitle}
          </div>
        )}
        {error}
        <div className="w-full rounded-lg bg-bg/70 px-2 py-1">{controls}</div>
      </div>
      {inspector && (
        <Card className="absolute top-16 right-[calc(var(--s-4)+var(--safe-right))] max-h-[calc(100dvh-12rem)] w-[40%] overflow-y-auto">
          <div className="-mt-2 -mr-2 mb-1 flex items-center justify-between">
            <MetaLabel>{t("player.inspector.title")}</MetaLabel>
            <IconButton icon="close" label={t("common.close")} onClick={onCloseInspector} />
          </div>
          {inspector}
        </Card>
      )}
    </div>
  );
}

/** Хоткеї плеєра (поза полями вводу): пробіл, ← / →, R, A, Esc. */
function useHotkeys(actions: {
  toggle: () => void;
  repeat: () => void;
  step: (d: 1 | -1) => void;
  autopause: () => void;
  escape: () => void;
}) {
  const ref = useRef(actions);
  ref.current = actions;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]") || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const a = ref.current;
      switch (e.key) {
        case " ":
          a.toggle();
          break;
        case "ArrowLeft":
          a.step(-1);
          break;
        case "ArrowRight":
          a.step(1);
          break;
        case "r":
        case "R":
        case "к":
        case "К":
          a.repeat();
          break;
        case "a":
        case "A":
        case "ф":
        case "Ф":
          a.autopause();
          break;
        case "Escape":
          a.escape();
          return;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

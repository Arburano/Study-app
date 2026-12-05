import { type Cue, cueAt, cueBefore, cueStartTime } from "@study/core";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

export interface Playback {
  playing: boolean;
  /** Поточна репліка (-1 — між репліками). Оновлюється лише при зміні. */
  cueIndex: number;
  /** Остання репліка, що вже почалась (для «повторити» в паузі між репліками). */
  lastCueIndex: number;
  /** Час, округлений до секунди, — для таймкоду й прогресу (не на кожен кадр). */
  second: number;
  duration: number;
  error: boolean;
  toggle: () => void;
  pause: () => void;
  play: () => void;
  seek: (ms: number) => void;
  repeat: () => void;
  step: (delta: 1 | -1) => void;
}

/**
 * Стан відео для субтитрів. Репліку відстежує цикл requestAnimationFrame під час
 * відтворення (≈16 мс, а не 250 мс `timeupdate`), але React-стан змінюється лише
 * при переході на іншу репліку або іншу секунду — рядок субтитрів не ререндериться щокадру.
 * `autopause` — пауза в кінці кожної репліки.
 */
export function usePlayback(
  video: RefObject<HTMLVideoElement | null>,
  cues: readonly Cue[],
  offsetMs: number,
  autopause: boolean,
): Playback {
  const [playing, setPlaying] = useState(false);
  const [cueIndex, setCueIndex] = useState(-1);
  const [lastCueIndex, setLastCueIndex] = useState(-1);
  const [second, setSecond] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  // Репліка, після якої вже спрацювала автопауза (щоб не зупинятись двічі).
  const pausedAfter = useRef(-1);
  const settings = useRef({ cues, offsetMs, autopause });
  settings.current = { cues, offsetMs, autopause };

  const sync = useCallback(() => {
    const el = video.current;
    if (!el) return;
    const { cues, offsetMs, autopause } = settings.current;
    const ms = el.currentTime * 1000;
    const before = cueBefore(cues, ms, offsetMs);
    const cue = before >= 0 ? cues[before] : undefined;
    if (autopause && !el.paused && cue && pausedAfter.current !== before) {
      // кінець репліки — з невеликим запасом на крок кадру
      if (ms >= cue.end + offsetMs - 40) {
        pausedAfter.current = before;
        el.pause();
      }
    }
    setCueIndex(cueAt(cues, ms, offsetMs));
    setLastCueIndex(before);
    setSecond(Math.floor(el.currentTime));
  }, [video]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let frame = 0;
    const loop = () => {
      sync();
      frame = requestAnimationFrame(loop);
    };
    const onPlay = () => {
      setPlaying(true);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    };
    const onPause = () => {
      setPlaying(false);
      cancelAnimationFrame(frame);
      sync();
    };
    const onMeta = () => {
      setDuration(Number.isFinite(el.duration) ? el.duration * 1000 : 0);
      setError(false);
    };
    const onError = () => setError(true);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onPause);
    el.addEventListener("seeked", sync);
    el.addEventListener("loadedmetadata", onMeta);
    el.addEventListener("error", onError);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onPause);
      el.removeEventListener("seeked", sync);
      el.removeEventListener("loadedmetadata", onMeta);
      el.removeEventListener("error", onError);
    };
  }, [video, sync]);

  // Нові субтитри чи зміщення — перерахувати репліку одразу, навіть на паузі.
  // biome-ignore lint/correctness/useExhaustiveDependencies: тригер — зміна треку чи зміщення
  useEffect(() => sync(), [cues, offsetMs, sync]);

  const play = useCallback(() => {
    void video.current?.play().catch(() => setPlaying(false));
  }, [video]);
  const pause = useCallback(() => video.current?.pause(), [video]);
  const toggle = useCallback(() => {
    const el = video.current;
    if (!el) return;
    if (el.paused) play();
    else el.pause();
  }, [video, play]);

  const seek = useCallback(
    (ms: number) => {
      const el = video.current;
      if (!el) return;
      pausedAfter.current = -1;
      el.currentTime = Math.max(0, ms) / 1000;
      sync();
    },
    [video, sync],
  );

  const playCue = useCallback(
    (index: number) => {
      const { cues, offsetMs } = settings.current;
      const cue = cues[index];
      if (!cue) return;
      seek(cueStartTime(cue, offsetMs));
      play();
    },
    [seek, play],
  );

  const repeat = useCallback(() => {
    const el = video.current;
    if (!el) return;
    const { cues, offsetMs } = settings.current;
    const index = cueBefore(cues, el.currentTime * 1000, offsetMs);
    playCue(Math.max(0, index));
  }, [video, playCue]);

  const step = useCallback(
    (delta: 1 | -1) => {
      const el = video.current;
      if (!el) return;
      const { cues, offsetMs } = settings.current;
      const current = cueBefore(cues, el.currentTime * 1000, offsetMs);
      playCue(Math.min(cues.length - 1, Math.max(0, current + delta)));
    },
    [video, playCue],
  );

  return {
    playing,
    cueIndex,
    lastCueIndex,
    second,
    duration,
    error,
    toggle,
    pause,
    play,
    seek,
    repeat,
    step,
  };
}

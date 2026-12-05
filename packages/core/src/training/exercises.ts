/** Каталог тренувань. Нова вправа — сюди + компонент у features/training + рядки i18n. */
export type Skill = "attention" | "memory" | "logic" | "speed";
export const SKILLS: readonly Skill[] = ["attention", "memory", "logic", "speed"];

export type ExerciseId =
  | "schulte"
  | "differences"
  | "corsi"
  | "nback"
  | "series"
  | "matrix"
  | "sprint";

export interface ExerciseInfo {
  id: ExerciseId;
  skill: Skill;
  /** Чи кращий більший результат (span, правильні) чи менший (секунди). */
  better: "higher" | "lower";
  unit: "seconds" | "span" | "correct" | "percent";
}

export const EXERCISES: readonly ExerciseInfo[] = [
  { id: "schulte", skill: "attention", better: "lower", unit: "seconds" },
  { id: "differences", skill: "attention", better: "lower", unit: "seconds" },
  { id: "corsi", skill: "memory", better: "higher", unit: "span" },
  { id: "nback", skill: "memory", better: "higher", unit: "percent" },
  { id: "series", skill: "logic", better: "higher", unit: "correct" },
  { id: "matrix", skill: "logic", better: "higher", unit: "correct" },
  { id: "sprint", skill: "speed", better: "higher", unit: "correct" },
];

export function findExercise(id: string): ExerciseInfo | undefined {
  return EXERCISES.find((e) => e.id === id);
}

export function bestScore(info: ExerciseInfo, scores: readonly number[]): number | undefined {
  if (scores.length === 0) return undefined;
  return info.better === "higher" ? Math.max(...scores) : Math.min(...scores);
}

/** Чи новий результат — особистий рекорд (з урахуванням напрямку). */
export function isRecord(info: ExerciseInfo, score: number, previous: readonly number[]): boolean {
  const best = bestScore(info, previous);
  if (best === undefined) return true;
  return info.better === "higher" ? score > best : score < best;
}

export function exercisesOf(skill: Skill): ExerciseInfo[] {
  return EXERCISES.filter((e) => e.skill === skill);
}

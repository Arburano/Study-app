import {
  type DayBucket,
  minutesByDay,
  recentScores,
  type ScorePoint,
  streakDays,
} from "@study/core";
import { createRepository, schema } from "@study/db";
import { getLocalStore } from "../../shared/data/localStore";

export interface ProgressData {
  week: DayBucket[];
  weekMinutes: number;
  streak: number;
  /** Спроби тренувань по вправах (останні 20, хронологічно). */
  training: Record<string, ScorePoint[]>;
}

/** Тиждень активності й тренди тренувань — з локальної БД (журнали append-only). */
export async function loadProgress(now = Date.now()): Promise<ProgressData> {
  const store = await getLocalStore();
  const activity = await createRepository(store, schema.activityLog).list();
  const attempts = await createRepository(store, schema.trainingAttempt).list();
  const entries = activity.map((a) => ({ minutes: a.minutes, at: a.at }));
  const week = minutesByDay(entries, now, 7);
  const training: Record<string, ScorePoint[]> = {};
  for (const id of new Set(attempts.map((a) => a.exercise))) {
    training[id] = recentScores(attempts, id, 20);
  }
  return {
    week,
    weekMinutes: Math.round(week.reduce((s, d) => s + d.minutes, 0) * 10) / 10,
    streak: streakDays(entries, now),
    training,
  };
}

import { type Rng, shuffle } from "./random";

/** Таблиця Шульте: числа 1…size² у випадковому порядку; знайти по черзі якнайшвидше. */
export function schulteGrid(rng: Rng, size = 5): number[] {
  return shuffle(
    rng,
    Array.from({ length: size * size }, (_, i) => i + 1),
  );
}

export interface SchulteState {
  next: number;
  mistakes: number;
  total: number;
}

export function schulteStart(size = 5): SchulteState {
  return { next: 1, mistakes: 0, total: size * size };
}

/** Натиск на число: правильне — далі, інше — помилка. */
export function schulteTap(state: SchulteState, value: number): SchulteState {
  if (state.next > state.total) return state;
  return value === state.next
    ? { ...state, next: state.next + 1 }
    : { ...state, mistakes: state.mistakes + 1 };
}

export function schulteDone(state: SchulteState): boolean {
  return state.next > state.total;
}

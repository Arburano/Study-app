import { type Rng, randInt } from "./random";

/**
 * Блоки Корсі (зорово-просторова пам'ять): показуємо послідовність клітинок, людина повторює.
 * Довжина росте після успіху; дві невдачі поспіль на одній довжині — кінець.
 */
export const CORSI_CELLS = 9;
export const CORSI_START = 3;

export function corsiSequence(rng: Rng, length: number, cells = CORSI_CELLS): number[] {
  const seq: number[] = [];
  while (seq.length < length) {
    const cell = randInt(rng, 0, cells - 1);
    if (cell !== seq[seq.length - 1]) seq.push(cell); // без двох однакових поспіль
  }
  return seq;
}

export type CorsiCheck = "continue" | "correct" | "wrong";

/** Перевірка введеного префікса. */
export function corsiCheck(expected: readonly number[], input: readonly number[]): CorsiCheck {
  for (let i = 0; i < input.length; i++) if (input[i] !== expected[i]) return "wrong";
  return input.length === expected.length ? "correct" : "continue";
}

export interface CorsiState {
  length: number;
  failsAtLength: number;
  /** Найдовша правильно повторена послідовність — результат вправи. */
  span: number;
  over: boolean;
}

export function corsiStart(length = CORSI_START): CorsiState {
  // Старт із довшої послідовності (адаптивно) зараховує попередню довжину як пройдену.
  return { length, failsAtLength: 0, span: length > CORSI_START ? length - 1 : 0, over: false };
}

export function corsiRound(state: CorsiState, correct: boolean): CorsiState {
  if (state.over) return state;
  if (correct)
    return { length: state.length + 1, failsAtLength: 0, span: state.length, over: false };
  const fails = state.failsAtLength + 1;
  return { ...state, failsAtLength: fails, over: fails >= 2 };
}

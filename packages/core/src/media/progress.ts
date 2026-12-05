/**
 * Позиція перегляду: коли вважати відео переглянутим і з якого місця продовжувати.
 * Усі значення — мс.
 */

/** Ближче за це до початку — немає сенсу продовжувати, починаємо з нуля. */
export const RESUME_MIN_MS = 5_000;
/** Відкотитися трохи назад, щоб згадати контекст репліки. */
export const RESUME_REWIND_MS = 3_000;

/** Переглянуто: ≥ 95% тривалості, а для відео від 10 хв — і коли лишились останні 30 с (титри). */
export function isFinished(positionMs: number, durationMs: number): boolean {
  if (durationMs <= 0) return false;
  if (positionMs >= durationMs * 0.95) return true;
  return durationMs >= 600_000 && durationMs - positionMs < 30_000;
}

/** Звідки продовжити: null — з початку (нове, щойно почате або вже переглянуте). */
export function resumePosition(
  positionMs: number,
  durationMs: number | null,
  finished: boolean,
): number | null {
  if (finished || positionMs < RESUME_MIN_MS) return null;
  if (durationMs && isFinished(positionMs, durationMs)) return null;
  return Math.max(0, positionMs - RESUME_REWIND_MS);
}

/** Частка переглянутого 0..1 для смужки прогресу (0, якщо тривалість невідома). */
export function watchedFraction(positionMs: number, durationMs: number | null, finished: boolean) {
  if (finished) return 1;
  if (!durationMs) return 0;
  return Math.min(1, Math.max(0, positionMs / durationMs));
}

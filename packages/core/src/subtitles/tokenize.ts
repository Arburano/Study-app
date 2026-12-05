/**
 * Розбиття репліки на токени для клікабельних субтитрів. Слово — літери (будь-якої
 * абетки), цифри, внутрішні апострофи й дефіси: `don't`, `well-known`, `rock'n'roll`.
 * Лематизація й фразові дієслова — окремий крок (пізніше), тут лише нормалізація.
 */
export interface Token {
  kind: "word" | "other";
  /** Текст як у репліці (з пробілами й розділовими для `other`). */
  text: string;
  /** Для слів — нижній регістр, апострофи уніфіковані (’ → '). */
  norm: string;
}

const WORD = /[\p{L}\p{N}]+(?:['’\-‐][\p{L}\p{N}]+)*/gu;

export function normalizeWord(word: string): string {
  return word.toLocaleLowerCase("en").replace(/[’‘]/g, "'").replace(/‐/g, "-");
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const m of text.matchAll(WORD)) {
    const at = m.index ?? 0;
    if (at > last) tokens.push({ kind: "other", text: text.slice(last, at), norm: "" });
    tokens.push({ kind: "word", text: m[0], norm: normalizeWord(m[0]) });
    last = at + m[0].length;
  }
  if (last < text.length) tokens.push({ kind: "other", text: text.slice(last), norm: "" });
  return tokens;
}

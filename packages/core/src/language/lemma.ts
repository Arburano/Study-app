/**
 * Кандидати лем для англійського слова — запасний шлях, коли словник не знає форму
 * (у пакеті є явні форми з Wiktionary: caught → catch). Порядок — від найімовірнішого;
 * перевіряє їх словник, тому зайві кандидати безпечні.
 */
const VOWEL = /[aeiouy]/;

export function lemmaCandidates(word: string): string[] {
  const w = word.toLowerCase().replace(/[’‘]/g, "'");
  const out: string[] = [w];
  const add = (s: string) => {
    if (s.length >= 2 && VOWEL.test(s) && !out.includes(s)) out.push(s);
  };

  // Присвійні й стягнення: John's, dogs', we're, I'll, can't → залишається основа.
  const apos = w.match(/^(.+?)'(s|re|ve|ll|d|m|t)?$/);
  if (apos?.[1]) {
    const base = apos[2] === "t" && apos[1].endsWith("n") ? apos[1].slice(0, -1) : apos[1];
    add(base);
    if (base === "ca") add("can");
    if (base === "wo") add("will");
  }

  const stem = (suffix: string) => w.slice(0, w.length - suffix.length);
  const undouble = (s: string) =>
    /([bdfgklmnprtvz])\1$/.test(s) && !/(ll|ss|zz|ff)$/.test(s) ? s.slice(0, -1) : null;

  if (w.endsWith("ies") && w.length > 4) add(`${stem("ies")}y`);
  if (w.endsWith("ves") && w.length > 4) {
    add(`${stem("ves")}f`);
    add(`${stem("ves")}fe`);
  }
  if (/(ses|xes|zes|ches|shes|oes)$/.test(w)) add(stem("es"));
  if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is"))
    add(stem("s"));

  for (const suffix of ["ing", "ed"]) {
    if (!w.endsWith(suffix) || w.length <= suffix.length + 1) continue;
    const s = stem(suffix);
    if (suffix === "ed" && s.endsWith("i")) add(`${s.slice(0, -1)}y`); // tried → try
    const single = undouble(s);
    if (single) add(single); // stopped → stop
    add(s); // walked → walk
    add(`${s}e`); // made → make, hoping → hope
    if (suffix === "ing" && s.endsWith("y")) add(`${s.slice(0, -1)}ie`); // lying → lie
  }
  for (const suffix of ["est", "er"]) {
    if (!w.endsWith(suffix) || w.length <= suffix.length + 2) continue;
    const s = stem(suffix);
    if (s.endsWith("i")) add(`${s.slice(0, -1)}y`); // happier → happy
    const single = undouble(s);
    if (single) add(single); // bigger → big
    add(s);
    add(`${s}e`); // nicer → nice
  }

  if (w.endsWith("ly") && w.length > 4) {
    const s = stem("ly");
    if (s.endsWith("i")) add(`${s.slice(0, -1)}y`); // happily → happy
    add(s); // quickly → quick
  }
  return out;
}

/** Службові слова, з яких складаються фразові дієслова (give up, look forward to). */
const PARTICLES = new Set([
  "about",
  "across",
  "after",
  "against",
  "ahead",
  "along",
  "apart",
  "around",
  "aside",
  "at",
  "away",
  "back",
  "by",
  "down",
  "for",
  "forth",
  "forward",
  "from",
  "in",
  "into",
  "of",
  "off",
  "on",
  "onto",
  "out",
  "over",
  "past",
  "round",
  "through",
  "to",
  "together",
  "under",
  "up",
  "upon",
  "with",
  "without",
]);

/**
 * Можливі фрази, що починаються з вибраного слова: «gave» + «up on» → give up on, give up.
 * `next` — наступні слова репліки (нормалізовані). Довші — першими. Фраза має бути в словнику.
 */
export function phraseCandidates(word: string, next: readonly string[]): string[] {
  const out: string[] = [];
  const heads = lemmaCandidates(word);
  const [a, b] = next;
  if (!a) return out;
  for (const head of heads) {
    if (b && PARTICLES.has(b)) out.push(`${head} ${a} ${b}`);
    out.push(`${head} ${a}`);
  }
  return [...new Set(out)].sort((x, y) => y.split(" ").length - x.split(" ").length);
}

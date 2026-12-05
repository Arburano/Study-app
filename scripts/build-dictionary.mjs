// Словниковий пакет EN → UK з Wiktionary (wiktextract / kaikki.org, CC BY-SA 4.0 + GFDL).
// Читає JSONL Kaikki зі stdin, пише компактний JSONL.gz:
//   1-й рядок — {"v":1,"source":…,"built":…}
//   статті:    {"w":"catch","p":"verb","i":"/kæt͡ʃ/","g":["To capture…"],"t":["ловити"],"f":["caught","catches"]}
//   форми:     {"w":"caught","of":["catch"]}  (статті Wiktionary виду «past tense of catch»)
// Використання (CI, .github/workflows/dictionary.yml):
//   curl -sL https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz \
//     | gunzip | node scripts/build-dictionary.mjs dist/en-uk.jsonl.gz words.txt
// words.txt — частотний список (wordfreq, CC BY-SA 4.0), слово на рядок від найчастішого:
// лишаються лише слова з нього (і фрази з таких слів), у статтю пишеться ранг `r`.
import { createWriteStream, readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { createGzip } from "node:zlib";

const [out, wordsFile] = process.argv.slice(2);
if (!out || !wordsFile) {
  throw new Error("usage: node scripts/build-dictionary.mjs <out.jsonl.gz> <words.txt>");
}
const rank = new Map(
  readFileSync(wordsFile, "utf8")
    .split("\n")
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean)
    .map((w, i) => [w, i + 1]),
);
const known = (phrase) => phrase.split(" ").every((w) => rank.has(w));

const SKIP_POS = new Set(["name", "character", "symbol", "punct", "romanization"]);
const SKIP_SENSE = new Set([
  "obsolete",
  "archaic",
  "rare",
  "dated",
  "dialectal",
  "nonstandard",
  "misspelling",
  "eye-dialect",
  "pronunciation-spelling",
]);
const JUNK_FORM_TAGS = new Set([
  "table-tags",
  "inflection-template",
  "class",
  "romanization",
  ...SKIP_SENSE,
]);
const WORD = /^[a-z][a-z'-]*( [a-z][a-z'-]*){0,3}$/; // до 4 слів: фразові дієслова й ідіоми
const MAX_GLOSSES = 3;
const MAX_TRANSLATIONS = 6;

/** Наголос у перекладах (лови́ти) — прибрати, решту залишити як є. */
const clean = (s) => s.normalize("NFD").replace(/́/g, "").normalize("NFC").trim();

const gzip = createGzip({ level: 9 });
gzip.pipe(createWriteStream(out));
gzip.write(
  `${JSON.stringify({ v: 1, source: "Wiktionary via kaikki.org (CC BY-SA 4.0, GFDL); frequencies: wordfreq (CC BY-SA 4.0)", built: new Date().toISOString() })}\n`,
);

let entries = 0;
let forms = 0;
for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
  if (!line) continue;
  let e;
  try {
    e = JSON.parse(line);
  } catch {
    continue;
  }
  if (e.lang_code !== "en" || SKIP_POS.has(e.pos)) continue;
  const word = String(e.word ?? "").toLowerCase();
  if (!WORD.test(word) || word.length > 40 || !known(word)) continue;

  const senses = (e.senses ?? []).filter((s) => !(s.tags ?? []).some((t) => SKIP_SENSE.has(t)));
  // Стаття-форма: усі значення — «form of X» (caught → catch).
  const formOf = new Set();
  let real = 0;
  for (const s of senses) {
    const of = (s.form_of ?? s.alt_of ?? []).map((f) => String(f.word ?? "").toLowerCase());
    if (of.length) {
      for (const w of of) if (WORD.test(w) && w !== word) formOf.add(w);
    } else real++;
  }
  if (real === 0) {
    if (formOf.size) {
      gzip.write(`${JSON.stringify({ w: word, of: [...formOf] })}\n`);
      forms++;
    }
    continue;
  }

  const glosses = senses
    .filter((s) => !(s.form_of ?? s.alt_of))
    .map((s) => (s.glosses ?? []).at(-1))
    .filter((g) => typeof g === "string" && g.length > 0)
    .slice(0, MAX_GLOSSES)
    .map((g) => (g.length > 200 ? `${g.slice(0, 199)}…` : g));
  if (glosses.length === 0) continue;

  const translations = [...(e.translations ?? []), ...senses.flatMap((s) => s.translations ?? [])]
    .filter((t) => t.lang_code === "uk" && typeof t.word === "string")
    .map((t) => clean(t.word));
  const ipa = (e.sounds ?? []).find((s) => typeof s.ipa === "string")?.ipa ?? null;
  const inflections = (e.forms ?? [])
    .filter((f) => !(f.tags ?? []).some((t) => JUNK_FORM_TAGS.has(t)))
    .map((f) => String(f.form ?? "").toLowerCase())
    .filter((f) => /^[a-z][a-z'-]*$/.test(f) && f !== word);

  const row = { w: word, p: e.pos, g: glosses };
  if (!word.includes(" ")) row.r = rank.get(word);
  if (ipa) row.i = ipa;
  const t = [...new Set(translations)].slice(0, MAX_TRANSLATIONS);
  if (t.length) row.t = t;
  const f = [...new Set(inflections)];
  if (f.length) row.f = f;
  gzip.write(`${JSON.stringify(row)}\n`);
  entries++;
}
gzip.end();
console.error(`entries ${entries}, form entries ${forms}`);

import { type Cue, tokenize } from "@study/core";
import { MetaLabel, Skeleton } from "@study/ui";
import { useEffect, useState } from "react";
import { type DictionaryHit, lookup, useDictionary } from "../../shared/dictionary";
import { DictionaryInstall } from "../../shared/dictionary/DictionaryInstall";
import { type MessageKey, useT } from "../../shared/i18n";
import type { SelectedWord } from "./SubtitleLine";

const POS = new Set([
  "noun",
  "verb",
  "adj",
  "adv",
  "pron",
  "prep",
  "conj",
  "article",
  "det",
  "num",
  "intj",
  "particle",
  "phrase",
  "prep_phrase",
  "contraction",
  "prefix",
  "suffix",
  "proverb",
]);

/** Наступні два слова після вибраного (для фразових дієслів: gave → up on). */
export function nextWords(cue: Cue, tokenIndex: number): string[] {
  const tokens = cue.text.split("\n").flatMap((line) => tokenize(line));
  return tokens
    .slice(tokenIndex + 1)
    .filter((tk) => tk.kind === "word")
    .slice(0, 2)
    .map((tk) => tk.norm);
}

/** Значення з українським перекладом — першими (у стабільному порядку статті). */
function withTranslationsFirst<T extends { translations: string[] }>(senses: T[]): T[] {
  return [...senses].sort(
    (a, b) => Number(b.translations.length > 0) - Number(a.translations.length > 0),
  );
}

type Lookup = { key: string; hits: DictionaryHit[] } | null;

/**
 * Статті офлайн-словника для вибраного слова: лема, вимова, переклад і тлумачення за частинами
 * мови; інші кандидати (saw → see, saw) — коротко під заголовком «Також».
 */
export function DictionaryCard({
  word,
  cue,
  dense,
}: {
  word: SelectedWord;
  cue: Cue;
  dense: boolean;
}) {
  const t = useT();
  const info = useDictionary((s) => s.info);
  const refresh = useDictionary((s) => s.refresh);
  const [result, setResult] = useState<Lookup>(null);
  const key = `${cue.index}:${word.tokenIndex}:${info?.built ?? ""}`;

  useEffect(() => {
    if (info === undefined) void refresh();
  }, [info, refresh]);

  useEffect(() => {
    if (!info) return;
    let alive = true;
    lookup(word.norm, nextWords(cue, word.tokenIndex)).then(
      (hits) => alive && setResult({ key, hits }),
      () => alive && setResult({ key, hits: [] }),
    );
    return () => {
      alive = false;
    };
  }, [info, key, word.norm, word.tokenIndex, cue]);

  if (info === null) return <DictionaryInstall />;
  if (info === undefined || result?.key !== key) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }
  const [main, ...more] = result.hits;
  if (!main) return <p className="t-body-md text-on-surface-variant">{t("dictionary.notFound")}</p>;

  const pos = (p: string) => (POS.has(p) ? t(`dictionary.pos.${p}` as MessageKey) : p);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="t-headline-md break-words" lang="en">
            {main.word}
          </span>
          {main.ipa && <span className="t-mono-md text-on-surface-variant">{main.ipa}</span>}
        </div>
        {main.word !== word.norm && (
          <MetaLabel>
            {main.via === "phrase"
              ? t("player.inspector.phrase")
              : t("player.inspector.formOf", { word: word.norm, lemma: main.word })}
          </MetaLabel>
        )}
      </div>
      <ul className="flex flex-col gap-3">
        {withTranslationsFirst(main.senses)
          .slice(0, dense ? 2 : 4)
          .map((sense, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: порядок значень статті фіксований
            <li key={i} className="flex flex-col gap-1">
              <MetaLabel>{pos(sense.pos)}</MetaLabel>
              {sense.translations.length > 0 && (
                <p className="t-title-md" lang="uk">
                  {sense.translations.join(", ")}
                </p>
              )}
              <ol className="flex flex-col gap-0.5">
                {sense.glosses.slice(0, dense ? 1 : 3).map((g) => (
                  <li key={g} className="t-body-md text-on-surface-variant" lang="en">
                    {g}
                  </li>
                ))}
              </ol>
            </li>
          ))}
      </ul>
      {more.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-outline-variant pt-3">
          <MetaLabel>{t("player.inspector.also")}</MetaLabel>
          {more.map((hit) => {
            const first = hit.senses[0];
            return (
              <p key={hit.word} className="t-body-md">
                <span className="t-label-lg" lang="en">
                  {hit.word}
                </span>
                {first && (
                  <span className="text-on-surface-variant">
                    {" · "}
                    {pos(first.pos)}
                    {" · "}
                    {first.translations.length
                      ? first.translations.slice(0, 3).join(", ")
                      : first.glosses[0]}
                  </span>
                )}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}

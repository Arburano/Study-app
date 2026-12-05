import { type Cue, tokenize } from "@study/core";
import { cn } from "@study/ui";
import { memo, useMemo } from "react";

export interface SelectedWord {
  cueIndex: number;
  tokenIndex: number;
  text: string;
  norm: string;
}

/**
 * Клікабельна репліка. memo: перемальовується лише при зміні репліки чи вибраного слова,
 * а не на кожне оновлення часу відео.
 */
export const SubtitleLine = memo(function SubtitleLine({
  cue,
  selected,
  onWord,
  size = "md",
}: {
  cue: Cue;
  selected: SelectedWord | null;
  onWord: (word: SelectedWord) => void;
  /** md — телефон, lg — ПК і телефон горизонтально, xl — на весь екран. */
  size?: "md" | "lg" | "xl";
}) {
  const lines = useMemo(() => cue.text.split("\n").map((line) => tokenize(line)), [cue.text]);
  let counter = 0;
  return (
    <p
      className={cn(
        "flex flex-col gap-1",
        size === "xl" ? "t-subtitle-xl" : size === "lg" ? "t-subtitle-lg" : "t-subtitle",
      )}
      lang="en"
    >
      {lines.map((tokens, li) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: рядки репліки — фіксовані позиції
        <span key={li} className="flex flex-wrap items-baseline">
          {tokens.map((token) => {
            const tokenIndex = counter++;
            if (token.kind !== "word") {
              return (
                <span key={tokenIndex} className="whitespace-pre">
                  {token.text}
                </span>
              );
            }
            const isSelected =
              selected?.cueIndex === cue.index && selected.tokenIndex === tokenIndex;
            return (
              <button
                key={tokenIndex}
                type="button"
                onClick={() =>
                  onWord({ cueIndex: cue.index, tokenIndex, text: token.text, norm: token.norm })
                }
                className={cn(
                  "-mx-0.5 rounded-sm border px-0.5 transition-state touch:min-h-11",
                  isSelected
                    ? "border-on-surface bg-on-surface/10"
                    : "border-transparent mouse:hover:bg-surface-high",
                )}
              >
                {token.text}
              </button>
            );
          })}
        </span>
      ))}
    </p>
  );
});

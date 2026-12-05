import { describe, expect, it } from "vitest";
import { lemmaCandidates, phraseCandidates } from "./lemma";

const has = (word: string, lemma: string) => expect(lemmaCandidates(word)).toContain(lemma);

describe("lemmaCandidates", () => {
  it("starts with the word itself", () => {
    expect(lemmaCandidates("Running")[0]).toBe("running");
  });

  it.each([
    ["cats", "cat"],
    ["boxes", "box"],
    ["watches", "watch"],
    ["cities", "city"],
    ["wolves", "wolf"],
    ["knives", "knife"],
    ["walked", "walk"],
    ["stopped", "stop"],
    ["tried", "try"],
    ["made", "made"],
    ["hoped", "hope"],
    ["used", "use"],
    ["running", "run"],
    ["making", "make"],
    ["lying", "lie"],
    ["bigger", "big"],
    ["happier", "happy"],
    ["nicest", "nice"],
    ["quickly", "quick"],
    ["happily", "happy"],
    ["john's", "john"],
    ["we're", "we"],
    ["can't", "can"],
    ["won't", "will"],
    ["don't", "do"],
    ["it’s", "it"],
  ])("%s → %s", (word, lemma) => has(word, lemma));

  it("keeps words that only look inflected", () => {
    expect(lemmaCandidates("bus")).toEqual(["bus"]);
    expect(lemmaCandidates("this")).toEqual(["this"]);
    expect(lemmaCandidates("glass")).toEqual(["glass"]);
  });

  it("does not produce vowel-less junk", () => {
    for (const c of lemmaCandidates("sing")) expect(c).toMatch(/[aeiouy]/);
  });
});

describe("phraseCandidates", () => {
  it("builds longest phrases first from lemma candidates", () => {
    const p = phraseCandidates("gave", ["up", "on"]);
    expect(p[0]?.split(" ")).toHaveLength(3);
    expect(p).toContain("gave up on");
    expect(phraseCandidates("looking", ["forward", "to"])).toContain("look forward to");
    expect(phraseCandidates("gives", ["up"])).toContain("give up");
  });

  it("third word only if it is a particle", () => {
    expect(phraseCandidates("give", ["up", "smoking"])).not.toContain("give up smoking");
  });

  it("is empty at the end of a line", () => {
    expect(phraseCandidates("go", [])).toEqual([]);
  });
});

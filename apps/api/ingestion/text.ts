// Only the Porter stemmer: the "natural" entry point loads the whole library, including
// sentiment data that require()s an ES module (which Vercel's runtime rejects).
import PorterStemmer from "natural/lib/natural/stemmers/porter_stemmer.js";
import { ben, eng, removeStopwords } from "stopword";

const WORD_PATTERN = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu;
const BENGALI_SCRIPT = /\p{Script=Bengali}/u;

export function normalizeWhitespace(value: string): string {
  return value.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function isBengali(value: string): boolean {
  return BENGALI_SCRIPT.test(value);
}

export function words(value: string): string[] {
  return value.match(WORD_PATTERN) ?? [];
}

export function countWords(value: string): number {
  return words(value).length;
}

export function tokenize(value: string): string[] {
  const lowered = words(value.toLowerCase());
  const stems = removeStopwords(lowered, [...eng, ...ben]).filter((word) => word.length > 1);
  return stems.map((word) => (isBengali(word) ? word : PorterStemmer.stem(word)));
}

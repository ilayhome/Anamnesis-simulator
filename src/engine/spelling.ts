import { tokenize } from './tokenize';

/**
 * Fixes words typed wrongly on a phone: letters that sound the same, a key next
 * to the right one, a letter missing, doubled or swapped, no space between two
 * words, or the keyboard left in English. Each mistake has a price, and a short
 * word allows only a cheap one, because short words are easily confused.
 */

const ENGLISH_KEYS = "qwertyuiopasdfghjkl;'zxcvbnm,./";
const HEBREW_KEYS = "/'קראטוןםפשדגכעיחלךף,זסבהנמצתץ.";
/** Each row starts a little further to the right. Final letters stand for the key of their own. */
const ROWS = [
  ['  קראטוןםפ', 0],
  ['שדגכעיחלךף', 0.25],
  ['זסבהנמצתץ', 0.75],
] as const;
const position = new Map(ROWS.flatMap(([row, offset], y) => [...row].map((letter, x) => [letter, { x: x + offset, y }] as const)));
const areNeighbours = (a: string, b: string) => {
  const [from, to] = [position.get(a), position.get(b)];
  return !!from && !!to && Math.abs(from.x - to.x) <= 1 && Math.abs(from.y - to.y) <= 1;
};

const SOUND_ALIKE = ['אעה', 'טת', 'כק', 'כח', 'בו', 'סש', 'צס'];
const soundsAlike = (a: string, b: string) => SOUND_ALIKE.some((group) => group.includes(a) && group.includes(b));
/** Letters that Hebrew spelling often leaves out or adds. */
const OPTIONAL = 'אהוי';

function replaceCost(a: string, b: string): number {
  if (soundsAlike(a, b)) return 0.3;
  return areNeighbours(a, b) ? 0.6 : 1;
}

/** The price of turning what was typed into `word`, or Infinity once it is above `limit`. */
function distance(typed: string, word: string, limit: number): number {
  let beforeLast: number[] = [];
  let last = [0];
  for (let j = 1; j <= word.length; j++) last[j] = last[j - 1] + (OPTIONAL.includes(word[j - 1]) ? 0.35 : 0.9);
  for (let i = 1; i <= typed.length; i++) {
    const letter = typed[i - 1];
    const extra = letter === typed[i - 2] ? 0.3 : OPTIONAL.includes(letter) ? 0.4 : 0.9;
    const row = [last[0] + extra];
    for (let j = 1; j <= word.length; j++) {
      const wanted = word[j - 1];
      const missing = wanted === word[j - 2] ? 0.3 : OPTIONAL.includes(wanted) ? 0.35 : 0.9;
      row[j] = Math.min(last[j] + extra, row[j - 1] + missing, last[j - 1] + (letter === wanted ? 0 : replaceCost(letter, wanted)));
      if (i > 1 && j > 1 && letter === word[j - 2] && typed[i - 2] === wanted) row[j] = Math.min(row[j], beforeLast[j - 2] + 0.5);
    }
    if (Math.min(...row) > limit) return Infinity;
    [beforeLast, last] = [last, row];
  }
  return last[word.length] <= limit ? last[word.length] : Infinity;
}

const limitFor = (length: number) => (length <= 3 ? 0.5 : length <= 6 ? 0.95 : 1.3);
/** Words of two letters that are often stuck to the next word. */
const SHORT_WORDS = new Set(tokenize('יש לך לי זה מה את על של לא כן'));
const PREFIX = /^[ושהבלמכ]/;

/** A final letter inside a word is a slip of the finger to the key beside it. */
const fixFinals = (text: string) => text.replace(/[ןםךץ](?=[א-ת])/g, (letter) => ({ ן: 'ו', ם: 'פ', ך: 'ל', ץ: 'ת' })[letter]!);

export interface Speller {
  /** The words of a question, with the unknown ones corrected where it is clear what was meant. */
  correct(words: readonly string[]): string[];
  /** The message as it was meant to be typed: in Hebrew letters, and with no final letter inside a word. */
  fixKeys(message: string): string;
}

/** `phrases` are the texts whose words may be meant; `ordinary` words are only left alone. */
export function createSpeller(phrases: readonly string[], ordinary: readonly string[]): Speller {
  const uses = new Map<string, number>();
  for (const word of phrases.flatMap(tokenize)) uses.set(word, (uses.get(word) ?? 0) + 1);
  const words = [...uses.keys()].filter((word) => word.length >= 2 && /^[א-ת]+$/.test(word));
  const leftAlone = new Set(ordinary.flatMap(tokenize));
  const isListed = (word: string) => uses.has(word) || leftAlone.has(word) || (word.length > 4 && /(ימ|ות)$/.test(word) && uses.has(word.slice(0, -2)));
  const isKnown = (word: string) => {
    if (isListed(word)) return true;
    for (let rest = word, i = 0; i < 2 && PREFIX.test(rest) && rest.length > 3; i++) {
      rest = rest.slice(1);
      if (isListed(rest)) return true;
    }
    return false;
  };

  const closest = (typed: string): { word: string; cost: number } | undefined => {
    const limit = limitFor(typed.length);
    let best: { word: string; cost: number } | undefined;
    let equals = 0;
    for (const word of words) {
      if (Math.abs(word.length - typed.length) > 2) continue;
      const cost = distance(typed, word, limit);
      if (cost === Infinity) continue;
      if (best && Math.abs(cost - best.cost) < 0.01) equals++;
      else if (!best || cost < best.cost) equals = 0;
      const isBetter = !best || cost < best.cost - 0.01 || (cost < best.cost + 0.01 && uses.get(word)! > uses.get(best.word)!);
      if (isBetter) best = { word, cost };
    }
    // A whole letter missing from a short word is a guess, so it must have only one answer.
    return best && best.cost > 0.65 && typed.length <= 4 && equals > 0 ? undefined : best;
  };

  /** Two known words written together, e.g. "ישלך". */
  const split = (typed: string): string[] | undefined => {
    for (let at = 2; at <= typed.length - 2; at++) {
      const parts = [typed.slice(0, at), typed.slice(at)];
      if (parts.every((part) => (part.length === 2 ? SHORT_WORDS.has(part) : uses.has(part)))) return parts;
    }
    return undefined;
  };

  const corrected = new Map<string, string[]>();
  const correctWord = (typed: string): string[] => {
    if (typed.length < 3 || !/^[א-ת]+$/.test(typed) || isKnown(typed)) return [typed];
    const whole = closest(typed);
    // The mistake may be in a word that has a letter attached to it, e.g. "בחזא".
    const rest = PREFIX.test(typed) && typed.length > 3 ? closest(typed.slice(1)) : undefined;
    const options = [
      ...(whole ? [{ words: [whole.word], cost: whole.cost }] : []),
      ...(rest ? [{ words: [typed[0] + rest.word], cost: rest.cost + 0.1 }] : []),
    ].sort((a, b) => a.cost - b.cost);
    const two = typed.length >= 5 && (options[0]?.cost ?? 1) > 0.3 ? split(typed) : undefined;
    return two ?? options[0]?.words ?? [typed];
  };

  return {
    correct: (typed) =>
      typed.flatMap((word) => {
        const known = corrected.get(word);
        if (known) return known;
        const result = correctWord(word);
        corrected.set(word, result);
        return result;
      }),
    fixKeys(message) {
      if (/[א-ת]/.test(message) || !/[a-z]/i.test(message)) return fixFinals(message);
      const hebrew = [...message.toLowerCase()].map((key) => HEBREW_KEYS[ENGLISH_KEYS.indexOf(key)] ?? key).join('');
      const typed = tokenize(hebrew);
      // Real English, such as "appendicitis", makes no Hebrew words.
      return typed.filter(isKnown).length > typed.length / 2 ? hebrew : message;
    },
  };
}

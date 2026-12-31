import type { MedicalTerm } from '@/types/medicalCase';

import { keywordsOf, topicIds, type TopicId } from './topics';

const FINAL_LETTERS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Splits Hebrew text into comparable words: no niqqud, quotes, punctuation or final forms. */
export function tokenize(text: string): string[] {
  return text
    .normalize('NFKD')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/["'״׳]/g, '')
    .replace(/[ךםןףץ]/g, (letter) => FINAL_LETTERS[letter])
    .toLowerCase()
    .split(/[^\u05D0-\u05EAa-z0-9]+/)
    .filter(Boolean);
}

/** Matches a word exactly or after up to two attached Hebrew prefixes, e.g. "והתרופות". */
function wordMatches(word: string, keyword: string): boolean {
  if (word === keyword) return true;
  if (keyword.length < 3 || !word.endsWith(keyword)) return false;
  return /^[ושהבלמכ]{1,2}$/.test(word.slice(0, word.length - keyword.length));
}

/** Shortest word that may contain a typo; shorter words are too easily confused. */
const MIN_FUZZY_LENGTH = 5;

/** True if one added, missing or replaced letter separates the words, e.g. "שילשולים". */
function differsByOneLetter(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  const skipA = a.length >= b.length ? 1 : 0;
  const skipB = b.length >= a.length ? 1 : 0;
  return a.slice(start + skipA) === b.slice(start + skipB);
}

function wordResembles(word: string, keyword: string): boolean {
  if (wordMatches(word, keyword)) return true;
  if (Math.min(word.length, keyword.length) < MIN_FUZZY_LENGTH) return false;
  return differsByOneLetter(word, keyword);
}

interface Phrase {
  topic: TopicId;
  words: string[];
}

function buildPhrases(strength: 'strong' | 'weak'): Phrase[] {
  return topicIds
    .flatMap((topic) =>
      (keywordsOf(topic)[strength] ?? []).map((phrase) => ({ topic, words: tokenize(phrase) })),
    )
    .sort((a, b) => b.words.length - a.words.length || b.words.join('').length - a.words.join('').length);
}

const strongPhrases = buildPhrases('strong');
const weakPhrases = buildPhrases('weak');

function findTopics(words: string[], phrases: Phrase[], matches = wordMatches): TopicId[] {
  const used = new Array<boolean>(words.length).fill(false);
  const found: { topic: TopicId; position: number }[] = [];

  // Longest phrases claim their words first, so specific questions beat generic ones.
  for (const { topic, words: phrase } of phrases) {
    for (let start = 0; start + phrase.length <= words.length; start++) {
      const isMatch = phrase.every((keyword, i) => !used[start + i] && matches(words[start + i], keyword));
      if (!isMatch) continue;
      used.fill(true, start, start + phrase.length);
      found.push({ topic, position: start });
    }
  }

  return [...new Set(found.sort((a, b) => a.position - b.position).map(({ topic }) => topic))];
}

/** True if the text contains any of the phrases, allowing small typos. */
export function containsPhrase(text: string, phrases: readonly string[], matches = wordResembles): boolean {
  const words = tokenize(text);
  return phrases.some((phrase) => {
    const phraseWords = tokenize(phrase);
    return words.some((_, start) =>
      phraseWords.every((keyword, i) => start + i < words.length && matches(words[start + i], keyword)),
    );
  });
}

/** True if the text mentions the condition under any of its names. `others` are conditions it may be confused with. */
export function mentionsTerm(text: string, term: MedicalTerm, others: readonly MedicalTerm[] = []): boolean {
  // "Allergic conjunctivitis" is more specific than "conjunctivitis", so it names only the former.
  const moreSpecific = others.some(
    (other) =>
      other !== term &&
      [...other.names, ...other.variants].some((name) => namesExactly(name, term) && containsPhrase(text, [name], wordMatches)),
  );
  if (moreSpecific) return false;
  if (namesExactly(text, term)) return true;
  // Opposite conditions may differ by one letter (hypo- and hyperglycemia), so
  // the exact name of another condition is never treated as a typo.
  if (others.some((other) => other !== term && namesExactly(text, other))) return false;
  return containsPhrase(text, [...term.names, ...term.variants]);
}

function namesExactly(text: string, { names, variants }: MedicalTerm): boolean {
  return containsPhrase(text, [...names, ...variants], wordMatches);
}

/** Returns the topics a question asks about, in the order they appear. */
export function matchTopics(question: string): TopicId[] {
  const words = tokenize(question);
  const attempts = [
    () => findTopics(words, strongPhrases),
    () => findTopics(words, strongPhrases, wordResembles),
    () => findTopics(words, weakPhrases),
  ];
  for (const attempt of attempts) {
    const found = attempt();
    if (found.length > 0) return found;
  }
  return [];
}

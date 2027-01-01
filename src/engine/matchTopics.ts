import type { MedicalTerm } from '@/types/medicalCase';

import { cleanMessage, normalizeQuestion } from './normalizeQuestion';
import { questionExamples } from './questionExamples';
import { hasNewWord, similarTopics } from './similarQuestion';
import { tokenize } from './tokenize';
import { keywordsOf, topicIds, type TopicId } from './topics';

/** Matches a word exactly or after up to two attached Hebrew prefixes, e.g. "והתרופות". */
export function wordMatches(word: string, keyword: string): boolean {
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

/** Verbs that also open questions about something else, e.g. "שתית קפה?" is about coffee and not about drinking enough. */
const CARRIERS = new Set(tokenize('שתית שותה אכלת אוכל אוכלת לאכול נחשפת חשיפה'));

function findTopics(words: string[], phrases: Phrase[], matches = wordMatches): TopicId[] {
  const used = new Array<boolean>(words.length).fill(false);
  const found: { topic: TopicId; position: number; carrier: boolean }[] = [];

  // Longest phrases claim their words first, so specific questions beat generic ones.
  for (const { topic, words: phrase } of phrases) {
    for (let start = 0; start + phrase.length <= words.length; start++) {
      const isMatch = phrase.every((keyword, i) => !used[start + i] && matches(words[start + i], keyword));
      if (!isMatch) continue;
      used.fill(true, start, start + phrase.length);
      found.push({ topic, position: start, carrier: phrase.length === 1 && CARRIERS.has(phrase[0]) });
    }
  }

  const subjects = found.filter(({ carrier }) => !carrier);
  return [...new Set((subjects.length > 0 ? subjects : found).sort((a, b) => a.position - b.position).map(({ topic }) => topic))];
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

/** Words that players really use, so they are never treated as a typo of another word. */
const realWords = new Set(
  topicIds.flatMap((topic) => [...keywordsOf(topic).strong, ...(keywordsOf(topic).weak ?? []), ...questionExamples[topic].examples]).flatMap(tokenize),
);
const typoOf = (word: string, keyword: string) => (realWords.has(word) ? wordMatches(word, keyword) : wordResembles(word, keyword));

/** So similar to a known question that it means the same. */
const SAME_QUESTION = 0.8;
/** Similar enough to answer. A word never seen before may change the subject, so then it takes more. */
const CLEAR = 0.5;
const CLEAR_WITH_NEW_WORD = 0.6;
/** Similar enough to ask "did you mean…?", but not to answer. */
const POSSIBLE = 0.3;

/** Where one message goes on to another question, e.g. "מתי זה התחיל ואיפה כואב?". */
const NEXT_QUESTION = /[?!.,;\n]+|\s+(?=ו(?:מתי|ממתי|גם|אתה|לאן|איפה|כמה|האם|מה|איך|יש|למה|איזה|איזו)(?:\s|$))/;

/** "I didn't ask about the fever, I asked about the pain": only what comes after the correction counts. */
const CORRECTION = /^\s*(?:לא,?\s+)?לא (?:שאלתי|התכוונתי|דיברתי) .+?(?:,?\s+(?:אלא|שאלתי|התכוונתי|דיברתי)|,)\s+(.+)$/;
const QUESTION_START = /^ו?(?:מתי|ממתי|איפה|כמה|האם|מה|איך|יש|למה|איזה|איזו|מי|לאן)(?:\s|$)/;

/** Returns the topics a message asks about, in the order they appear. */
export const matchTopics = (message: string): TopicId[] => readQuestions(message).topics;

/** The separate questions of a message. */
export const splitQuestions = (message: string) =>
  (cleanMessage(message).match(CORRECTION)?.[1] ?? cleanMessage(message)).split(NEXT_QUESTION).filter((part) => tokenize(part).length > 0);

/** `unclear` is a question that was not understood although others in the message were. */
export function readQuestions(message: string): { topics: TopicId[]; unclear?: string } {
  const parts = splitQuestions(message);
  const isGreeting = (topics: TopicId[]) => topics.length === 1 && topics[0] === 'greeting';
  const all = parts.map(matchQuestion);
  // "Hello, what happened?" asks only what happened.
  const matched = all.some((topics) => !isGreeting(topics)) ? all.filter((topics) => !isGreeting(topics)) : all;
  // A part that means nothing alone may still matter, so then the message is read as one question.
  const understood = [...new Set(matched.flat())];
  if (matched.every(({ length }) => length > 0)) return { topics: understood };
  const whole = matchQuestion(parts.join(' '));
  if (understood.length < 2 || whole.length > understood.length) return { topics: whole };
  return { topics: understood, unclear: parts.find((part, i) => all[i].length === 0 && QUESTION_START.test(part.trim()))?.trim() };
}

function matchQuestion(asked: string): TopicId[] {
  const question = normalizeQuestion(asked);
  const words = tokenize(question);
  const exact = findTopics(words, strongPhrases);
  // "During effort or at rest?" resembles a question about only one of them.
  if (exact.includes('duringExertion') && exact.includes('atRest')) return exact;
  const similar = similarTopics(question)[0];
  const atLeast = (score: number) => (similar && similar.score >= score ? [similar.topic] : []);
  const attempts = [
    () => atLeast(SAME_QUESTION),
    () => exact,
    () => atLeast(hasNewWord(question) ? CLEAR_WITH_NEW_WORD : CLEAR),
    () => findTopics(words, strongPhrases, typoOf),
    () => findTopics(words, weakPhrases),
  ];
  for (const attempt of attempts) {
    const found = attempt();
    if (found.length > 0) return found;
  }
  return [];
}

/** What an unclear question may have been about. */
export function possibleTopic(question: string): TopicId | undefined {
  const similar = similarTopics(normalizeQuestion(question))[0];
  return similar && similar.score >= POSSIBLE ? similar.topic : undefined;
}

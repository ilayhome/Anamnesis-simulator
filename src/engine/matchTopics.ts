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

function findTopics(words: string[], phrases: Phrase[]): TopicId[] {
  const used = new Array<boolean>(words.length).fill(false);
  const found: { topic: TopicId; position: number }[] = [];

  // Longest phrases claim their words first, so specific questions beat generic ones.
  for (const { topic, words: phrase } of phrases) {
    for (let start = 0; start + phrase.length <= words.length; start++) {
      const matches = phrase.every(
        (keyword, i) => !used[start + i] && wordMatches(words[start + i], keyword),
      );
      if (!matches) continue;
      used.fill(true, start, start + phrase.length);
      found.push({ topic, position: start });
    }
  }

  return [...new Set(found.sort((a, b) => a.position - b.position).map(({ topic }) => topic))];
}

/** Returns the topics a question asks about, in the order they appear. */
export function matchTopics(question: string): TopicId[] {
  const words = tokenize(question);
  const strong = findTopics(words, strongPhrases);
  return strong.length > 0 ? strong : findTopics(words, weakPhrases);
}

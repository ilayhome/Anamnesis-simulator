import { questionExamples } from './questionExamples';
import { FILLER_WORDS } from './similarQuestion';
import { chatter, ordinaryWords, quotedOnly, slang } from './slang';
import { createSpeller } from './spelling';
import { tokenize } from './tokenize';
import { keywordsOf, topicIds } from './topics';

const replacements = slang
  .flatMap(([plain, ...said]) => said.map((text) => ({ said: tokenize(text), plain: tokenize(plain) })))
  .sort((a, b) => b.said.length - a.said.length);
const dropped = chatter.map(tokenize).sort((a, b) => b.length - a.length);

const phrases = topicIds.flatMap((topic) => [...keywordsOf(topic).strong, ...(keywordsOf(topic).weak ?? []), ...questionExamples[topic].examples]);
const speller = createSpeller([...phrases, FILLER_WORDS, ...slang.map(([plain]) => plain)], [ordinaryWords, ...slang.flatMap(([, ...said]) => said), ...chatter]);

/** Marks an abbreviation until the slang is looked up, so "מח״ר" differs from "מחר". */
const MARK = 'q';
const markAbbreviations = (text: string) => text.replace(/([א-ת])["״׳']{1,2}([א-ת])(?![א-ת])/g, `$1$2${MARK}`);

/**
 * The whole message, before it is divided into questions: the keyboard left in
 * English is undone, and "ת.ז" becomes one word, so its dot ends no question.
 */
export const cleanMessage = (message: string) =>
  speller.fixKeys(message).replace(/(^|[^א-ת])(ה?[א-ת])\.\s?([א-ת])\.?(?![א-ת])/g, '$1$2״$3');

function expand(words: string[]): string[] {
  const marked = words.map((word) => (word.endsWith(MARK) && /[א-ת]/.test(word) ? { word: word.slice(0, -1), quoted: true } : { word, quoted: false }));
  const startsWith = (phrase: string[], at: number) =>
    phrase.every((part, i) => {
      const found = marked[at + i];
      if (!found) return false;
      const hasPrefix = i === 0 && (found.quoted || part.length > 3) && /^[בהלמכו]{1,2}$/.test(found.word.slice(0, -part.length)) && found.word.endsWith(part);
      return (found.word === part || hasPrefix) && (found.quoted || !quotedOnly.has(part));
    });
  const result: string[] = [];
  for (let at = 0; at < marked.length; ) {
    const match = replacements.find(({ said }) => startsWith(said, at));
    if (match) {
      // "בשדאות" keeps its first letter: "בשטח".
      const prefix = marked[at].word === match.said[0] ? '' : marked[at].word.slice(0, -match.said[0].length);
      result.push(prefix + match.plain[0], ...match.plain.slice(1));
    } else result.push(marked[at].word);
    at += match ? match.said.length : 1;
  }
  return result;
}

function withoutChatter(words: string[]): string[] {
  let rest = words;
  for (let changed = true; changed && rest.length > 1; ) {
    changed = false;
    for (const phrase of dropped) {
      if (phrase.length >= rest.length) continue;
      const [start, end] = [rest.slice(0, phrase.length), rest.slice(-phrase.length)].map((part) => part.join(' ') === phrase.join(' '));
      if (!start && !end) continue;
      rest = start ? rest.slice(phrase.length) : rest.slice(0, -phrase.length);
      changed = true;
    }
  }
  return rest;
}

/** One question in plain words: slang and abbreviations spelled out, and typing mistakes fixed. */
export function normalizeQuestion(question: string): string {
  const expanded = expand(tokenize(markAbbreviations(cleanMessage(question))));
  const corrected = speller.correct(expanded);
  return withoutChatter(expand(corrected)).join(' ');
}

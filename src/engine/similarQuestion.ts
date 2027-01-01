import { questionExamples } from './questionExamples';
import { tokenize } from './tokenize';
import { topicIds, type TopicId } from './topics';

/**
 * Finds the known question most like the one asked. Runs on the device: words
 * are reduced to their core, rare words count more than common ones, and pieces
 * of words let other forms and small typos match too.
 */

/** Words that appear in any question and say nothing about its subject. */
export const FILLER_WORDS =
  'אתה את אני הוא היא אנחנו אתם לך לי שלך שלי אותך אותי זה זאת זו הזה הזאת יש האם אם של על עם או גם כבר בכלל בעצם אז נו תגיד תגידי אחי בבקשה היה הייתה היו היית להיות יכול יכולה תוכל תוכלי אפשר רוצה צריך לדעת איזה איזו כלשהו כלשהי משהו כן לא כאילו ממש קצת טוב בסדר';
const FILLERS = new Set(tokenize(FILLER_WORDS));
/** Kept when nothing else is left, or where they carry the meaning. */
const FILLER_WEIGHT = 0.25;

/** A word without attached prefixes and common endings, e.g. "והתרופות" and "תרופה". */
export function core(word: string): string {
  let base = word;
  for (let i = 0; i < 2 && base.length > 4 && /^[ושהבלמכ]/.test(base); i++) base = base.slice(1);
  for (const ending of ['ימ', 'ות', 'תי', 'ית', 'ה', 'ת', 'י']) {
    if (base.length - ending.length >= 3 && base.endsWith(ending)) return base.slice(0, -ending.length);
  }
  return base;
}

type Features = Map<string, number>;

function featuresOf(question: string): Features {
  const features: Features = new Map();
  const add = (feature: string, weight: number) => features.set(feature, (features.get(feature) ?? 0) + weight);
  const words = tokenize(question);
  for (const [index, word] of words.entries()) {
    const weight = FILLERS.has(word) ? FILLER_WEIGHT : 1;
    const base = core(word);
    add(base, weight);
    if (index > 0) add(`${core(words[index - 1])} ${base}`, 0.5 * weight);
    const padded = `^${base}$`;
    if (weight === 1) for (let i = 0; i + 3 <= padded.length; i++) add(`#${padded.slice(i, i + 3)}`, 0.35);
  }
  return features;
}

const known = topicIds.flatMap((topic) => questionExamples[topic].examples.map((example) => ({ topic, features: featuresOf(example) })));

const frequency = new Map<string, number>();
for (const { features } of known) for (const feature of features.keys()) frequency.set(feature, (frequency.get(feature) ?? 0) + 1);
const rarity = (feature: string) => Math.log((known.length + 1) / ((frequency.get(feature) ?? 0) + 1)) + 0.5;

function weigh(features: Features): Features {
  const weighted: Features = new Map([...features].map(([feature, value]) => [feature, value * rarity(feature)]));
  const length = Math.hypot(...weighted.values()) || 1;
  return new Map([...weighted].map(([feature, value]) => [feature, value / length]));
}
/** Which known questions have each feature, so a question is compared only with those it has something in common with. */
const index = new Map<string, [example: number, value: number][]>();
known.forEach(({ features }, example) => {
  for (const [feature, value] of weigh(features)) {
    const entries = index.get(feature);
    if (entries) entries.push([example, value]);
    else index.set(feature, [[example, value]]);
  }
});

const knownWords = new Set([...frequency.keys()].filter((feature) => !feature.startsWith('#')));
/** True if the question has a word that no known question has. */
export const hasNewWord = (question: string) => tokenize(question).some((word) => !knownWords.has(core(word)));

export interface Similarity {
  topic: TopicId;
  /** From 0, nothing in common, to 1, the same question. */
  score: number;
}

/** The best example of each topic that has anything in common with the question, best first. */
export function similarTopics(question: string): Similarity[] {
  const scores = new Map<number, number>();
  for (const [feature, value] of weigh(featuresOf(question))) {
    for (const [example, other] of index.get(feature) ?? []) scores.set(example, (scores.get(example) ?? 0) + value * other);
  }
  const best = new Map<TopicId, number>();
  for (const [example, score] of scores) {
    const { topic } = known[example];
    if (score > (best.get(topic) ?? 0)) best.set(topic, score);
  }
  return [...best].map(([topic, score]) => ({ topic, score })).sort((a, b) => b.score - a.score);
}

import { matchTopics, possibleTopic } from './matchTopics';
import { normalizeQuestion } from './normalizeQuestion';
import { questionExamples } from './questionExamples';
import { tokenize } from './tokenize';
import type { TopicId } from './topics';

export interface PatientReply {
  text: string;
  /** Topics revealed by this reply; recorded for scoring. */
  topics: TopicId[];
}

/**
 * Boundary between the game and whatever plays the patient. It is async so a
 * server-side AI responder can replace the local one without changing screens.
 */
export interface PatientResponder {
  reply(question: string): Promise<PatientReply>;
}

/** A patient answers a couple of things at once, not a whole checklist. */
const MAX_TOPICS_PER_REPLY = 2;

const UNCLEAR_REPLIES = [
  'לא כל כך הבנתי, אפשר לשאול אחרת?',
  'סליחה, למה הכוונה?',
  'לא הבנתי את השאלה.',
];

/** Questions that are complete only after the one before, e.g. "ומתי?". */
const FOLLOW_UPS: readonly (readonly [words: string, topic: TopicId])[] = [
  ['מתי', 'onset'],
  ['ממתי', 'onset'],
  ['מאז', 'onset'],
  ['כמה ימים', 'onset'],
  ['איפה', 'location'],
  ['איפה בדיוק', 'location'],
  ['איך', 'character'],
  ['למה', 'triggers'],
  ['ממה', 'triggers'],
  ['עכשיו', 'progress'],
  ['במנוחה', 'relieving'],
  ['בתנועה', 'aggravating'],
  ['במאמץ', 'aggravating'],
  ['בלילה', 'wakes'],
  ['במשפחה', 'familyHistory'],
  ['בעבר', 'previousEpisodes'],
  ['אחרים', 'exposure'],
  ['חברים שלך', 'exposure'],
  ['מה עוד', 'otherComplaints'],
  ['משהו נוסף', 'otherComplaints'],
];
/** These ask for more about whatever was just discussed. */
const ABOUT_THE_SAME = ['כמה', 'כמה פעמים', 'איזה', 'איזו', 'אילו', 'איזה סוג', 'איזה צבע', 'באיזה צבע', 'למשל', 'תפרט', 'תפרטי', 'ספר עוד', 'ספרי עוד', 'תרחיב', 'תרחיבי', 'בטוח', 'בטוחה', 'כלומר'];
/** After these, "how much?" asks about an amount. After anything else it asks how strong the pain is. */
const COUNTED: readonly TopicId[] = ['nauseaVomiting', 'bowel', 'urination', 'hydration', 'substances', 'bleeding', 'appetite', 'weightLoss', 'fever', 'medications', 'painkillers', 'previousEpisodes', 'exposure'];
const YES = ['כן', 'נכון', 'בדיוק', 'כן בדיוק', 'כן נכון', 'כן התכוונתי', 'כן לזה התכוונתי', 'יאפ', 'אכן'];
const NO = ['לא', 'לא ממש', 'לא לזה התכוונתי', 'לא התכוונתי'];

const key = (text: string) => tokenize(text).join(' ');
const keys = (texts: readonly string[]) => new Set(texts.map(key));
const followUps = new Map(FOLLOW_UPS.map(([words, topic]) => [key(words), topic]));
const aboutTheSame = keys(ABOUT_THE_SAME);
const howMuch = key('כמה');
const yes = keys(YES);
const no = keys(NO);

/** The topic of a short question that depends on the one before. */
function followUpOf(question: string, previous: TopicId | undefined): TopicId | undefined {
  const asked = key(question);
  const plain = key(normalizeQuestion(question));
  for (const words of [asked, asked.replace(/^ו/, ''), plain, plain.replace(/^ו/, '')]) {
    const topic = followUps.get(words);
    if (topic) return topic;
    if (previous && aboutTheSame.has(words)) return words === howMuch && !COUNTED.includes(previous) ? 'severity' : previous;
  }
  return undefined;
}

export function createLocalResponder(answerFor: (topic: TopicId) => string): PatientResponder {
  let unclearCount = 0;
  /** What the conversation was last about. */
  let previous: TopicId | undefined;
  /** What the patient just asked the player to confirm. */
  let suggested: TopicId | undefined;

  const answer = (matched: TopicId[]): PatientReply => {
    const answered = matched.slice(0, MAX_TOPICS_PER_REPLY);
    previous = answered.at(-1);
    const parts = answered.map(answerFor);
    if (matched.length > answered.length) parts.push('רגע, זה הרבה שאלות בבת אחת. מה עוד שאלת?');
    return { text: parts.join(' '), topics: answered };
  };

  return {
    async reply(question) {
      const confirmed = suggested;
      suggested = undefined;
      if (confirmed && yes.has(key(question))) return answer([confirmed]);
      if (confirmed && no.has(key(question))) return { text: 'אז אפשר לשאול במילים אחרות?', topics: [] };

      const followUp = followUpOf(question, previous);
      const matched = followUp ? [followUp] : matchTopics(question);
      if (matched.length > 0) return answer(matched);

      // The guess comes only from the player's own words, so it gives nothing away.
      suggested = possibleTopic(question);
      if (suggested) return { text: `לא הבנתי עד הסוף. השאלה הייתה על הנושא: ${questionExamples[suggested].label}?`, topics: [] };
      return { text: UNCLEAR_REPLIES[unclearCount++ % UNCLEAR_REPLIES.length], topics: [] };
    },
  };
}

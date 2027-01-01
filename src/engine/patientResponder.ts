import { possibleTopic, readQuestions } from './matchTopics';
import { normalizeQuestion } from './normalizeQuestion';
import { questionExamples } from './questionExamples';
import { tokenize } from './tokenize';
import type { TopicId } from './topics';

export interface PatientReply {
  text: string;
  /** Topics revealed by this reply; recorded for scoring. */
  topics: TopicId[];
  /** Everything in it was already said. */
  repeated?: boolean;
  /** What was said about each topic, if there were several. */
  parts?: Partial<Record<TopicId, string>>;
}

/**
 * Boundary between the game and whatever plays the patient. It is async so a
 * server-side AI responder can replace the local one without changing screens.
 */
export interface PatientResponder {
  reply(question: string): Promise<PatientReply>;
}

/** A patient answers a few things at once, not a whole checklist, and then offers to go on. */
const MAX_TOPICS_PER_REPLY = 4;
const REPEATED = 'כמו שאמרתי קודם:';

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
  ['במנוחה', 'atRest'],
  ['בזמן מנוחה', 'atRest'],
  ['בתנועה', 'aggravating'],
  ['במאמץ', 'duringExertion'],
  ['בזמן מאמץ', 'duringExertion'],
  ['בריצה', 'duringExertion'],
  ['בלילה', 'wakes'],
  ['במשפחה', 'familyHistory'],
  ['בעבר', 'previousEpisodes'],
  ['אחרים', 'exposure'],
  ['חברים שלך', 'exposure'],
  ['מה עוד', 'otherComplaints'],
  ['משהו נוסף', 'otherComplaints'],
  ['עוד משהו', 'otherComplaints'],
  ['וחוץ מזה', 'otherComplaints'],
  ['חוץ מזה', 'otherComplaints'],
  ['ומה עוד', 'otherComplaints'],
  ['לאן', 'radiation'],
  ['כל הזמן', 'constancy'],
  ['תמיד', 'constancy'],
  ['ועכשיו', 'progress'],
  ['במשפחה שלך', 'familyHistory'],
  ['ובבית', 'exposure'],
];
/** These ask for more about whatever was just discussed. */
const ABOUT_THE_SAME = ['כמה', 'כמה פעמים', 'איזה', 'איזו', 'אילו', 'איזה סוג', 'איזה צבע', 'באיזה צבע', 'למשל', 'תפרט', 'תפרטי', 'ספר עוד', 'ספרי עוד', 'תרחיב', 'תרחיבי', 'בטוח', 'בטוחה', 'כלומר'];
/** "To the sides?" goes on about a movement or about where it hurts. */
const SIDES = new Set(['לצדדים', 'לצדדים גם', 'גם לצדדים', 'בצדדים', 'לצד השני', 'ולצדדים'].map((words) => tokenize(words).join(' ')));
const SIDED: readonly TopicId[] = ['neckStiffness', 'movement', 'radiation', 'location'];
/** After these, "when?" asks about them and not about the start of the complaint. */
const DATED: readonly TopicId[] = ['previousEpisodes', 'surgeries', 'medications', 'painkillers', 'nauseaVomiting', 'bowel', 'urination', 'bleeding', 'fever', 'exposure', 'hydration', 'substances', 'allergies', 'medicalHistory', 'injury'];
const WHEN = new Set(['מתי', 'כמה פעמים', 'לפני כמה זמן', 'מתי זה היה', 'מתי לאחרונה', 'מתי בפעם האחרונה', 'מתי לקחת'].map((words) => tokenize(words).join(' ')));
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
const goOn = keys([...YES, 'כן תמשיך', 'כן תמשיכי', 'תמשיך', 'תמשיכי', 'להמשיך', 'בבקשה', 'כן בבקשה', 'יאללה', 'קדימה']);

/** The topic of a short question that depends on the one before. */
function followUpOf(question: string, previous: TopicId | undefined): TopicId | undefined {
  const asked = key(question);
  const plain = key(normalizeQuestion(question));
  for (const words of [asked, asked.replace(/^ו/, ''), plain, plain.replace(/^ו/, '')]) {
    if (previous && DATED.includes(previous) && WHEN.has(words)) return previous;
    if (previous && SIDED.includes(previous) && SIDES.has(words)) return previous;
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

  /** Questions of a long message that were not answered yet. */
  let waiting: TopicId[] = [];
  const said = new Set<string>();

  const answer = (matched: TopicId[], unclear?: string): PatientReply => {
    const answered = matched.slice(0, MAX_TOPICS_PER_REPLY);
    waiting = matched.slice(MAX_TOPICS_PER_REPLY);
    previous = answered.at(-1);
    // Two questions may have the same answer.
    const parts = [...new Set(answered.map(answerFor))];
    const repeated = parts.every((part) => said.has(part));
    parts.forEach((part) => said.add(part));
    if (repeated) parts.unshift(REPEATED);
    if (waiting.length > 0) parts.push('רגע, זה הרבה שאלות בבת אחת. להמשיך לשאר?');
    else if (unclear) parts.push(`לא הבנתי את השאלה ״${unclear}״.`);
    return { text: parts.join(' '), topics: answered, ...(repeated && { repeated }), ...(answered.length > 1 && { parts: Object.fromEntries(answered.map((topic) => [topic, answerFor(topic)])) }) };
  };

  return {
    async reply(question) {
      const confirmed = suggested;
      suggested = undefined;
      const left = waiting;
      waiting = [];
      if (left.length > 0 && goOn.has(key(question))) return answer(left);
      if (left.length > 0 && no.has(key(question))) return { text: 'בסדר.', topics: [] };
      if (confirmed && yes.has(key(question))) return answer([confirmed]);
      if (confirmed && no.has(key(question))) return { text: 'אז אפשר לשאול במילים אחרות?', topics: [] };

      const followUp = followUpOf(question, previous);
      const { topics, unclear } = followUp ? { topics: [followUp] } : readQuestions(question);
      if (topics.length > 0) return answer(topics, unclear);

      // The guess comes only from the player's own words, so it gives nothing away.
      suggested = possibleTopic(question);
      if (suggested) return { text: `לא הבנתי עד הסוף. השאלה הייתה על הנושא: ${questionExamples[suggested].label}?`, topics: [] };
      return { text: UNCLEAR_REPLIES[unclearCount++ % UNCLEAR_REPLIES.length], topics: [] };
    },
  };
}

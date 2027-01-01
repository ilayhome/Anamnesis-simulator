import type { ExaminationId, VitalId } from './clinicalActions';
import { matchTopics, splitQuestions, wordMatches } from './matchTopics';
import { normalizeQuestion } from './normalizeQuestion';
import { tokenize } from './tokenize';

/**
 * Finds what the player does to the patient in the chat, e.g. "אני מודד לך חום".
 * It only recognizes actions the player could also choose on the other screens.
 */
export interface ReadMessage {
  /** In the order they were written, each once. */
  actions: (VitalId | ExaminationId)[];
  /** What was asked besides the actions. Empty if nothing was. */
  question: string;
  /** Something was to be examined that only the doctor examines. */
  doctorOnly: boolean;
  /** An examination or measurement was announced without saying which. */
  unspecified: boolean;
}

type Target = VitalId | ExaminationId | 'doctor' | 'unspecified';

const TARGETS: readonly (readonly [Target, string])[] = [
  ['vital.temperature', 'חום,מדחום,טמפרטורה'],
  ['vital.heartRate', 'דופק'],
  ['vital.bloodPressure', 'לחץ דם,לחץ'],
  ['vital.oxygenSaturation', 'סטורציה,ריווי חמצן,חמצן'],
  ['vital.respiratoryRate', 'קצב נשימה,קצב נשימות,נשימות,נשימה'],
  ['vital.bloodGlucose', 'סוכר בדם,סוכר,גלוקוז'],
  ['exam.general', 'התרשמות כללית,מצב כללי'],
  ['exam.consciousness', 'מצב הכרה,הכרה,התמצאות'],
  ['exam.urineDipstick', 'בדיקת שתן,מקלון שתן,סטיק שתן,שתן'],
  ['exam.skin', 'עור,פריחה,צבע העור'],
  ['exam.throat', 'גרון,פה,לוע,שיניים,שן,שקדים,לשון'],
  ['exam.eyes', 'עיניים,עין,ראייה'],
  ['exam.ears', 'אוזניים,אוזן'],
  ['exam.abdomenInspection', 'בטן'],
  ['exam.peripheralPulses', 'מילוי קפילרי,דפקים היקפיים,דפקים'],
  ['exam.pupils', 'אישונים,אישון'],
  ['exam.faceAndSpeech', 'סימטריית פנים,פנים,דיבור'],
  ['exam.limbStrength', 'כוח,תחושה'],
  ['exam.neckStiffness', 'קשיון עורף,עורף,צוואר'],
  ['exam.spine', 'עמוד שדרה,גב'],
  ['exam.limbInjury', 'גפיים,רגל,רגליים,יד,ידיים,קרסול,ברך,ברכיים,כתף,מרפק,שוק,אצבע,אצבעות'],
  ['exam.jointRange', 'טווחי תנועה,טווח תנועה,מפרקים'],
  ['doctor', 'חזה,ריאות,לב,מפשעה,אשך,אשכים,בלוטות,מותניים'],
  ['unspecified', 'מדדים,אותך,בדיקה גופנית,בדיקה'],
];

const targets = TARGETS.flatMap(([target, names]) => names.split(',').map((name) => ({ target, words: tokenize(name) }))).sort(
  (a, b) => b.words.length - a.words.length,
);

const words = (text: string) => new Set(tokenize(text));
/** Clear only together with "I", or with "you" after them: "מודד לך". */
const DOING = words('מודד מודדת בודק בודקת בוחן בוחנת לוקח לוקחת מסתכל מסתכלת מבצע מבצעת עושה');
const WILL_DO = words('אמדוד אבדוק אבחן אסתכל אבצע נמדוד נבדוק נסתכל נבצע');
/** Actions only after one of the openers. */
const TO_DO = words('למדוד לבדוק לבחון להסתכל לבצע');
const OPENERS = words('אני אפשר בוא בואי בואו תן תני תנו רוצה צריך צריכה הולך הולכת');
/** With these, everything but a pulse or an injured limb is the doctor's. */
const DOCTOR_METHODS = words('מאזין מאזינה אאזין להאזין ממשש ממששת אמשש למשש מקיש מקישה אקיש להקיש נאזין נמשש');
const TOUCHED: readonly Target[] = ['vital.heartRate', 'exam.peripheralPulses', 'exam.limbInjury'];
/** What the patient is told to do. */
const COMMANDS = ['תפתח', 'תפתחי', 'פתח', 'תוציא', 'תוציאי', 'תראה לי', 'תראי לי'].map(tokenize);
/** The player asks or tells about something else. */
const NOT_AN_ACTION = words('לא אתה הוא היא הם מישהו מה מתי איפה איך למה כמה מי איזה איזו אם היה הייתה היו פעם קודם אתמול תרופה כדור משהו');
/** Said along with an action, and asks nothing. */
const REASSURING = new Set(['אל תדאג', 'אל תדאגי', 'הכל בסדר', 'הכול בסדר', 'רגע', 'שנייה', 'רק רגע', 'עכשיו', 'אוקיי', 'טוב'].map((text) => tokenize(text).join(' ')));
const I = tokenize('אני')[0];
const YOU = tokenize('לך')[0];
const ADDRESSED = tokenize('את')[0];

/** "הפה", "ביד": words too short for the usual matching of prefixes. */
const isNamed = (word: string, name: string) => wordMatches(word, name) || (name.length === 2 && word.length === 3 && /^[הבלו]/.test(word) && word.endsWith(name));

function targetsIn(said: string[]): { found: Target[]; onlyTargets: boolean } {
  const used = new Array<boolean>(said.length).fill(false);
  const found: { target: Target; at: number }[] = [];
  for (const { target, words: name } of targets) {
    for (let at = 0; at + name.length <= said.length; at++) {
      if (!name.every((word, i) => !used[at + i] && isNamed(said[at + i], word))) continue;
      used.fill(true, at, at + name.length);
      found.push({ target, at });
    }
  }
  return { found: found.sort((a, b) => a.at - b.at).map(({ target }) => target), onlyTargets: said.length > 0 && used.every(Boolean) };
}

type Manner = 'examines' | 'doctorMethod';

function mannerOf(said: string[]): Manner | undefined {
  if (said[0] === ADDRESSED || said.some((word) => NOT_AN_ACTION.has(word))) return undefined;
  const has = (set: Set<string>) => said.some((word) => set.has(word));
  if (has(DOCTOR_METHODS)) return 'doctorMethod';
  const doing = said.findIndex((word) => DOING.has(word));
  const isDoing = doing >= 0 && (said.slice(0, doing).includes(I) || said[doing + 1] === YOU);
  const isCommand = COMMANDS.some((command) => command.every((word, i) => said[i] === word));
  return isDoing || has(WILL_DO) || (has(TO_DO) && has(OPENERS)) || isCommand ? 'examines' : undefined;
}

export function readMessage(message: string): ReadMessage {
  const actions: ReadMessage['actions'] = [];
  const rest: string[] = [];
  let doctorOnly = false;
  let unspecified = false;
  /** How the part before was done: "אני מודד לך חום, דופק ולחץ דם" goes on. */
  let manner: Manner | undefined;

  for (const part of splitQuestions(message)) {
    const said = tokenize(part);
    const plain = tokenize(normalizeQuestion(part));
    const own = mannerOf(said);
    // Slang and misspelled names are understood too.
    const named = [targetsIn(said), targetsIn(plain)].sort((a, b) => b.found.length - a.found.length)[0];
    manner = own ?? (named.onlyTargets ? manner : undefined);
    if (!manner || named.found.length === 0) {
      manner = undefined;
      if (!REASSURING.has(said.join(' '))) rest.push(part);
      continue;
    }
    const specific = named.found.filter((target) => target !== 'unspecified');
    if (specific.length === 0) unspecified = true;
    for (const target of specific) {
      if (target === 'doctor' || (manner === 'doctorMethod' && !TOUCHED.includes(target))) doctorOnly = true;
      else if (!actions.includes(target as VitalId | ExaminationId)) actions.push(target as VitalId | ExaminationId);
    }
  }

  const acted = actions.length > 0 || doctorOnly || unspecified;
  if (!acted) return { actions, question: message, doctorOnly, unspecified };
  const question = rest.join('? ');
  // "אל תדאג, אני מודד לך חום" asks nothing. A real question that was not understood is still answered as one.
  const asksNothing = matchTopics(question).length === 0 && !message.includes('?');
  return { actions, question: asksNothing ? '' : question, doctorOnly, unspecified };
}

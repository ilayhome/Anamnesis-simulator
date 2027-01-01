/**
 * The medical profile a soldier has before the visit. The general meaning of
 * each value follows public descriptions of the scale. Which problem gives
 * which value is an example for study only: not an official rule, and DRAFT.
 */
export type ProfileValue = 97 | 82 | 72 | 64 | 45;

export const profileScale: readonly { values: string; level: string; meaning: string }[] = [
  { values: '97', level: 'ללא מגבלה', meaning: 'מצב בריאותי תקין, כשירות מלאה.' },
  { values: '82', level: 'מגבלה קלה', meaning: 'בעיה רפואית קלה. מתאים לרוב התפקידים, גם לקרביים.' },
  { values: '72', level: 'מגבלה בינונית', meaning: 'בעיה רפואית בינונית. מתאים לחלק מהתפקידים הקרביים.' },
  { values: '64', level: 'מגבלה משמעותית', meaning: 'בעיה רפואית משמעותית. בדרך כלל תפקידים שאינם קרביים.' },
  { values: '45', level: 'כשירות מוגבלת', meaning: 'מגבלה ניכרת. תפקידים שאינם קרביים, בהתאם למצב.' },
  { values: '24', level: 'אי־כשירות זמנית', meaning: 'לא בשירות כרגע, עד לבדיקה חוזרת.' },
  { values: '21', level: 'פטור רפואי', meaning: 'לא כשיר לשירות מסיבות רפואיות. מי שמתנדב בכל זאת יכול לקבל פרופיל 25.' },
];

/** A known condition from before the visit. It never names or hints at what the soldier came with. */
export interface Background {
  value: Exclude<ProfileValue, 97>;
  /** Completes "my profile is 72 because of…" and "I have…". */
  reason: string;
}

export const backgrounds = {
  astigmatism: { value: 82, reason: 'צילינדר גבוה, עם משקפיים' },
  colorBlindness: { value: 82, reason: 'עיוורון צבעים' },
  nearsightedness: { value: 72, reason: 'קוצר ראייה גבוה, עם משקפיים' },
  recurringHeadaches: { value: 72, reason: 'כאבי ראש חוזרים' },
  underweight: { value: 64, reason: 'תת־משקל מאז ומתמיד' },
  shortFingers: { value: 45, reason: 'שתי אצבעות קצרות ביד שמאל, מלידה' },
} as const satisfies Record<string, Background>;

export type BackgroundId = keyof typeof backgrounds;

export interface MedicalProfile {
  value: ProfileValue;
  reasons: readonly string[];
}

const isVision = (id: BackgroundId) => id === 'astigmatism' || id === 'nearsightedness';

/** The profile is set by the most limiting of the known conditions. `fromProblem` wins over a similar one of the soldier. */
export function profileOf(ofSoldier?: BackgroundId, fromProblem?: BackgroundId): MedicalProfile {
  const same = ofSoldier && fromProblem && (ofSoldier === fromProblem || (isVision(ofSoldier) && isVision(fromProblem)));
  const known = [fromProblem, same ? undefined : ofSoldier].flatMap((id) => (id ? [backgrounds[id]] : []));
  return { value: Math.min(97, ...known.map(({ value }) => value)) as ProfileValue, reasons: known.map(({ reason }) => reason) };
}

export const levelOf = ({ value }: MedicalProfile) => profileScale.find(({ values }) => values === String(value))!;

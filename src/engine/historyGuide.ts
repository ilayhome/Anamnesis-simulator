import { answeredBy, type ExaminationId, type VitalId } from './clinicalActions';
import type { TopicId } from './topics';

interface GuideItem {
  id: string;
  label: string;
  /** Asking about any of these marks the item. */
  topics: readonly TopicId[];
  /** Placed in the input, for the player to change or send. */
  example: string;
}

/**
 * The order of taking a history. It is the same in every case, so it never
 * hints at the diagnosis. General learning material; not medically reviewed.
 */
export const historyGuide: readonly { title: string; items: readonly GuideItem[] }[] = [
  {
    title: 'מה?',
    items: [
      { id: 'complaint', label: 'מה מפריע', topics: ['chiefComplaint'], example: 'מה מפריע לך?' },
      { id: 'location', label: 'איפה', topics: ['location'], example: 'איפה זה כואב?' },
    ],
  },
  {
    title: 'מתי?',
    items: [
      { id: 'onset', label: 'מתי התחיל', topics: ['onset'], example: 'מתי זה התחיל?' },
      { id: 'previous', label: 'היה בעבר', topics: ['previousEpisodes'], example: 'זה קרה לך בעבר?' },
    ],
  },
  {
    title: 'איך?',
    items: [
      { id: 'trigger', label: 'ממה זה התחיל', topics: ['triggers', 'injury'], example: 'מה גרם לזה?' },
      { id: 'better', label: 'מה מקל', topics: ['relieving', 'painkillers'], example: 'מה מקל על זה?' },
      { id: 'worse', label: 'מה מחמיר', topics: ['aggravating', 'touchPain'], example: 'מה מחמיר את זה?' },
    ],
  },
  {
    title: 'אופי',
    items: [
      { id: 'character', label: 'איך זה מרגיש', topics: ['character'], example: 'איך הכאב מרגיש?' },
      { id: 'severity', label: 'כמה חזק', topics: ['severity'], example: 'כמה זה כואב מאחת עד עשר?' },
      { id: 'radiation', label: 'האם מקרין', topics: ['radiation'], example: 'הכאב מקרין למקום אחר?' },
    ],
  },
  {
    title: 'מה עוד?',
    items: [
      { id: 'fever', label: 'חום', topics: ['fever'], example: 'היה לך חום?' },
      { id: 'general', label: 'הרגשה כללית', topics: ['generalSymptoms'], example: 'יש לך חולשה או סחרחורת?' },
      { id: 'exposure', label: 'חולים בסביבה', topics: ['exposure'], example: 'יש עוד מישהו חולה סביבך?' },
    ],
  },
  {
    title: 'רקע',
    items: [
      { id: 'background', label: 'מחלות', topics: ['medicalHistory', 'medicalProfile'], example: 'יש לך מחלות רקע?' },
      { id: 'medications', label: 'תרופות', topics: ['medications'], example: 'יש לך תרופות קבועות?' },
      { id: 'allergies', label: 'אלרגיות', topics: ['allergies'], example: 'יש לך אלרגיות?' },
    ],
  },
];

/** Ids of the items already covered by questions, or by a measurement or an examination that answers them. */
export function coveredItems(topics: readonly TopicId[], checked: readonly (VitalId | ExaminationId)[]): Set<string> {
  const known = new Set([...topics, ...checked.flatMap(answeredBy)]);
  return new Set(historyGuide.flatMap(({ items }) => items.filter((item) => item.topics.some((topic) => known.has(topic))).map(({ id }) => id)));
}

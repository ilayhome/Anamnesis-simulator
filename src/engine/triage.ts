/** Practising one decision only: how soon a doctor has to see the patient. */
export const urgencyIds = ['now', 'day', 'home'] as const;
export type Urgency = (typeof urgencyIds)[number];

export const TRIAGE_ROUND = 10;

export interface TriageItem {
  id: string;
  answer: Urgency;
  alsoFine?: Urgency;
}

/** `late` puts the patient at risk; `early` only sends too many to the doctor. */
export type TriageVerdict = 'right' | 'late' | 'early';

export function judgeUrgency({ answer, alsoFine }: TriageItem, choice: Urgency): TriageVerdict {
  if (choice === answer || choice === alsoFine) return 'right';
  return urgencyIds.indexOf(choice) > urgencyIds.indexOf(answer) ? 'late' : 'early';
}

/** A round always mixes all the answers, so one fixed answer never wins. */
const SHARE: Record<Urgency, number> = { now: 4, day: 3, home: 3 };

export function drawTriage<Item extends TriageItem>(items: readonly Item[], previous: readonly string[], random = Math.random): Item[] {
  const shuffled = (list: readonly Item[]) =>
    list
      .map((item) => ({ item, order: random() + (previous.includes(item.id) ? 1 : 0) }))
      .sort((a, b) => a.order - b.order)
      .map(({ item }) => item);
  const chosen = urgencyIds.flatMap((urgency) => shuffled(items.filter(({ answer }) => answer === urgency)).slice(0, SHARE[urgency]));
  return chosen
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

import { examinations, vitals, type ExaminationId, type VitalId } from '@/engine/clinicalActions';
import { dispositions, isPainRelief, treatmentGroups, treatmentIds, treatments, type DispositionId, type TreatmentId } from '@/engine/managementActions';
import { questionExamples } from '@/engine/questionExamples';
import type { TopicId } from '@/engine/topics';
import { he } from '@/i18n/he';

const t = he.debriefing.where;
/** Enough to find the way; the rest would only make the list long. */
const MAX_PLACES = 3;

function placeOf(action: string): string[] {
  if (action === 'treat.analgesia') return treatmentIds.filter(isPainRelief).flatMap(placeOf);
  if (action in treatments) {
    const id = action as TreatmentId;
    const group = treatmentGroups.find((candidate) => candidate.alsoListed?.includes(id)) ?? treatmentGroups.find((candidate) => candidate.treatments.includes(id))!;
    return [t.treatment(group.label, treatments[id])];
  }
  if (action in dispositions) return [t.referral(dispositions[action as DispositionId])];
  if (action in examinations) return [t.examination(examinations[action as ExaminationId].label)];
  if (action in vitals) return [t.vitals(vitals[action as VitalId].label)];
  if (action in questionExamples) return [t.question(questionExamples[action as TopicId].examples[0])];
  return [];
}

/** Where on the screen something that was missed can be done, in the exact words of the buttons. */
export const whereToFind = (actions: readonly string[] = []) => actions.flatMap(placeOf).slice(0, MAX_PLACES);

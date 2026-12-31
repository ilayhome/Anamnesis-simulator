import type { ExaminationId } from '@/engine/clinicalActions';
import { recordKeyOf } from '@/engine/parade';
import type { SoundId } from '@/services/feedback';

const defaults: Partial<Record<ExaminationId, SoundId>> = {
  'exam.heartAuscultation': 'heart',
  'exam.lungAuscultation': 'breathing',
  'exam.abdomenAuscultation': 'bowel',
};

/** Must match the finding written in the case. */
const perCase: Record<string, Partial<Record<ExaminationId, SoundId>>> = {
  'breathlessness-01': { 'exam.lungAuscultation': 'wheezing' },
  'parade-chest': { 'exam.lungAuscultation': 'crackles' },
  'itching-01': { 'exam.lungAuscultation': 'wheezing' },
};

export function auscultationSound(caseId: string, examination: ExaminationId): SoundId | undefined {
  return perCase[recordKeyOf(caseId)]?.[examination] ?? defaults[examination];
}

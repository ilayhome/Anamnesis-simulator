import type { ExaminationId } from '@/engine/clinicalActions';
import type { SoundId } from '@/services/feedback';

const defaults: Partial<Record<ExaminationId, SoundId>> = {
  'exam.heartAuscultation': 'heart',
  'exam.lungAuscultation': 'breathing',
  'exam.abdomenAuscultation': 'bowel',
};

/** Must match the finding written in the case. */
const perCase: Record<string, Partial<Record<ExaminationId, SoundId>>> = {
  'breathlessness-01': { 'exam.lungAuscultation': 'wheezing' },
  'itching-01': { 'exam.lungAuscultation': 'wheezing' },
};

export function auscultationSound(caseId: string, examination: ExaminationId): SoundId | undefined {
  return perCase[caseId]?.[examination] ?? defaults[examination];
}

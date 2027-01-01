import type { DoctorExaminationId } from '@/engine/clinicalActions';
import { recordKeyOf } from '@/engine/parade';
import type { SoundId } from '@/services/feedback';

const defaults: Partial<Record<DoctorExaminationId, SoundId>> = {
  'doctor.heartAuscultation': 'heart',
  'doctor.lungAuscultation': 'breathing',
  'doctor.abdomenAuscultation': 'bowel',
};

/** Must match the finding written in the case. */
const perCase: Record<string, Partial<Record<DoctorExaminationId, SoundId>>> = {
  'breathlessness-01': { 'doctor.lungAuscultation': 'wheezing' },
  'parade-chest': { 'doctor.lungAuscultation': 'crackles' },
  'itching-01': { 'doctor.lungAuscultation': 'wheezing' },
};

export function auscultationSound(caseId: string, examination: DoctorExaminationId): SoundId | undefined {
  return perCase[recordKeyOf(caseId)]?.[examination] ?? defaults[examination];
}

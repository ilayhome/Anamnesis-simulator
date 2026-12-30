import type { HiddenProfile } from '@/types/medicalCase';

import { vitals, type ExaminationId, type VitalId } from './clinicalActions';
import { containsPhrase, tokenize } from './matchTopics';
import { createLocalResponder, type PatientResponder } from './patientResponder';
import type { TopicId } from './topics';

export type DiagnosisResult = 'correct' | 'partial' | 'incorrect';

/** Case data revealed only after the correct diagnosis. */
export interface CaseSolution {
  diagnosis: string;
  learningPoints: string[];
}

/**
 * Everything a player can do to a patient. Each call reveals only its own
 * result. Async, so a server can hold the hidden profile in a later phase.
 */
export interface VirtualPatient extends PatientResponder {
  measure(vital: VitalId): Promise<string>;
  examine(examination: ExaminationId): Promise<string>;
  diagnose(diagnosis: string): Promise<{ result: DiagnosisResult; solution?: CaseSolution }>;
}

const NEGATIONS = new Set(['לא', 'אינ', 'שולל', 'שוללת', 'בלי', 'ללא']);

function assessDiagnosis(profile: HiddenProfile, diagnosis: string): DiagnosisResult {
  if (tokenize(diagnosis).some((word) => NEGATIONS.has(word))) return 'incorrect';
  if (containsPhrase(diagnosis, profile.acceptedDiagnoses)) return 'correct';
  return containsPhrase(diagnosis, profile.partialDiagnoses) ? 'partial' : 'incorrect';
}

export function createVirtualPatient(profile: HiddenProfile): VirtualPatient {
  const measured = new Set<VitalId>();

  // Once a vital sign is measured, the patient has seen the result and may refer to it.
  const answerFor = (topic: TopicId) => {
    const updated = profile.answersAfterVitals[topic];
    if (!updated || !measured.has(updated.after)) return profile.answers[topic];
    return updated.text.replace('{value}', vitals[updated.after].format(profile.vitalSigns));
  };

  return {
    ...createLocalResponder(answerFor),
    async measure(vital) {
      measured.add(vital);
      return vitals[vital].format(profile.vitalSigns);
    },
    examine: async (examination) => profile.examination[examination],
    async diagnose(diagnosis) {
      const result = assessDiagnosis(profile, diagnosis);
      if (result !== 'correct') return { result };
      return {
        result,
        solution: { diagnosis: profile.expectedDiagnosis, learningPoints: profile.learningPoints },
      };
    },
  };
}

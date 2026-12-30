import type { HiddenProfile } from '@/types/medicalCase';

import { vitals, type ExaminationId, type VitalId } from './clinicalActions';
import { containsPhrase, mentionsTerm, tokenize } from './matchTopics';
import { createLocalResponder, type PatientResponder } from './patientResponder';
import { evaluate, type Debriefing, type ManagementPlan } from './scoring';
import type { TopicId } from './topics';

export type DiagnosisResult = 'correct' | 'partial' | 'incorrect';

/**
 * Everything a player can do to a patient. Each call reveals only its own
 * result; the diagnosis and scoring stay hidden until `finish`. The patient
 * keeps its own record of actions, so a server can score the case later.
 */
export interface VirtualPatient extends PatientResponder {
  measure(vital: VitalId): Promise<string>;
  examine(examination: ExaminationId): Promise<string>;
  diagnose(diagnosis: string): Promise<DiagnosisResult>;
  finish(plan: ManagementPlan): Promise<Debriefing>;
}

const NEGATIONS = new Set(['לא', 'אינ', 'שולל', 'שוללת', 'בלי', 'ללא']);

function assessDiagnosis(profile: HiddenProfile, diagnosis: string): DiagnosisResult {
  if (tokenize(diagnosis).some((word) => NEGATIONS.has(word))) return 'incorrect';
  if (mentionsTerm(diagnosis, profile.diagnosisTerm)) return 'correct';
  return containsPhrase(diagnosis, profile.partialDiagnoses) ? 'partial' : 'incorrect';
}

export function createVirtualPatient(profile: HiddenProfile): VirtualPatient {
  const performed = new Set<string>();
  let wrongDiagnoses = 0;

  // Once a vital sign is measured, the patient has seen the result and may refer to it.
  const answerFor = (topic: TopicId) => {
    const updated = profile.answersAfterVitals[topic];
    if (!updated || !performed.has(updated.after)) return profile.answers[topic];
    return updated.text.replace('{value}', vitals[updated.after].format(profile.vitalSigns));
  };
  const responder = createLocalResponder(answerFor);

  return {
    async reply(question) {
      const reply = await responder.reply(question);
      reply.topics.forEach((topic) => performed.add(topic));
      return reply;
    },
    async measure(vital) {
      performed.add(vital);
      return vitals[vital].format(profile.vitalSigns);
    },
    async examine(examination) {
      performed.add(examination);
      return profile.examination[examination];
    },
    async diagnose(diagnosis) {
      const result = assessDiagnosis(profile, diagnosis);
      if (result === 'incorrect') wrongDiagnoses++;
      else performed.add(`diagnosis.${result}`);
      return result;
    },
    finish: async (plan) => evaluate(profile, { performed, wrongDiagnoses }, plan),
  };
}

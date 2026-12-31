import type { Condition, ConditionChange, HiddenProfile, ScoreCategory } from '@/types/medicalCase';

import { measuredBy, vitals, type ExaminationId, type VitalId } from './clinicalActions';
import type { TreatmentId } from './managementActions';
import { containsPhrase, mentionsTerm, tokenize } from './matchTopics';
import { createLocalResponder, type PatientResponder } from './patientResponder';
import { evaluate, type Debriefing, type ManagementPlan } from './scoring';
import type { TopicId } from './topics';

export type DiagnosisResult = 'correct' | 'partial' | 'incorrect';
export type Readings = Partial<Record<VitalId, string>>;

/** What anyone looking at the patient can see, without examining them. */
export interface PatientStatus {
  /** Simulated minutes since the case started. */
  minutes: number;
  condition: Condition;
  events: { minute: number; condition: Condition; text: string }[];
}

/** Simulated minutes each action takes. Time never runs on its own. */
export const ACTION_MINUTES = { question: 1, measurement: 1, examination: 2, treatment: 2, consultation: 1 } as const;

/** Hints cover only the investigation, never the diagnosis or its management. */
const HINT_CATEGORIES: readonly ScoreCategory[] = ['history', 'vitals', 'examination'];

/**
 * Everything a player can do to a patient. Each call reveals only its own
 * result; the diagnosis and scoring stay hidden until `finish`. The patient
 * keeps its own record of actions, so a server can score the case later.
 */
export interface VirtualPatient extends PatientResponder {
  /** One measurement may give several readings, e.g. a pulse oximeter. */
  measure(vital: VitalId): Promise<Readings>;
  examine(examination: ExaminationId): Promise<string>;
  treat(treatments: readonly TreatmentId[]): Promise<void>;
  /** Asks a senior caregiver, which widens what a medic may do from now on. Never reveals anything about the case. */
  consult(): Promise<void>;
  wait(minutes: number): Promise<void>;
  diagnose(diagnosis: string): Promise<DiagnosisResult>;
  /** Names something important not done yet, or undefined if nothing is left. */
  hint(): Promise<string | undefined>;
  status(): Promise<PatientStatus>;
  finish(plan: ManagementPlan): Promise<Debriefing>;
}

const NEGATIONS = new Set(['לא', 'אינ', 'שולל', 'שוללת', 'בלי', 'ללא']);

function assessDiagnosis(profile: HiddenProfile, diagnosis: string): DiagnosisResult {
  if (tokenize(diagnosis).some((word) => NEGATIONS.has(word))) return 'incorrect';
  if (mentionsTerm(diagnosis, profile.diagnosisTerm, profile.differentialDiagnoses)) return 'correct';
  if (profile.differentialDiagnoses.some((term) => mentionsTerm(diagnosis, term, [profile.diagnosisTerm]))) return 'incorrect';
  return containsPhrase(diagnosis, profile.partialDiagnoses) ? 'partial' : 'incorrect';
}

/**
 * Questions that an examination already answers, in every case. The player gets
 * credit for them without asking. Needs medical review, like the scoring.
 */
const EXAMINATION_ANSWERS: Partial<Record<ExaminationId, readonly TopicId[]>> = {
  'exam.abdomenPalpation': ['location', 'touchPain'],
  'exam.throat': ['throat'],
  'exam.eyes': ['eyes'],
  'exam.ears': ['ears'],
  'exam.lungAuscultation': ['chestBreathing'],
  'exam.faceAndSpeech': ['neurological'],
  'exam.limbStrength': ['neurological'],
  'exam.neckStiffness': ['neckStiffness'],
};

export function createVirtualPatient(profile: HiddenProfile): VirtualPatient {
  const performed = new Set<string>();
  const measured: Readings = {};
  const givenAt = new Map<TreatmentId, number>();
  const givenBeforeConsultation = new Set<TreatmentId>();
  let consulted = false;
  const hinted = new Set<string>();
  const events: PatientStatus['events'] = [];
  const preventableDeteriorations: string[] = [];
  let wrongDiagnoses = 0;

  let minutes = 0;
  let condition: Condition = 'stable';
  let vitalSigns = profile.vitalSigns;
  let findings = profile.examination;
  let pending: ConditionChange[] = profile.conditionChanges;

  const apply = (change: ConditionChange) => {
    condition = change.condition;
    vitalSigns = { ...vitalSigns, ...change.vitalSigns };
    findings = { ...findings, ...change.examination };
    events.push({ minute: minutes, condition, text: change.description });
    if (change.preventedBy) preventableDeteriorations.push(change.description);
  };

  const advance = (duration: number) => {
    for (let i = 0; i < duration; i++) {
      minutes++;
      pending = pending.filter((change) => {
        const start = change.after ? givenAt.get(change.after) : 0;
        if (start === undefined || minutes < start + change.afterMinutes) return true;
        if (!change.preventedBy?.some((treatment) => givenAt.has(treatment))) apply(change);
        return false;
      });
    }
  };

  const answerFor = (topic: TopicId) => {
    if (topic === 'progress' && condition !== 'stable') return profile.progressAnswers[condition];
    // Once a vital sign is measured, the patient has seen the result and may refer to it.
    const updated = profile.answersAfterVitals[topic];
    const value = updated && measured[updated.after];
    return updated && value ? updated.text.replace('{value}', value) : profile.answers[topic];
  };
  const responder = createLocalResponder(answerFor);

  return {
    async reply(question) {
      const reply = await responder.reply(question);
      if (reply.topics.length > 0) advance(ACTION_MINUTES.question);
      reply.topics.forEach((topic) => performed.add(topic));
      return reply;
    },
    async measure(vital) {
      advance(ACTION_MINUTES.measurement);
      const readings: Readings = {};
      for (const id of measuredBy(vital)) {
        performed.add(id);
        readings[id] = vitals[id].format(vitalSigns);
      }
      Object.assign(measured, readings);
      return readings;
    },
    async examine(examination) {
      advance(ACTION_MINUTES.examination);
      performed.add(examination);
      EXAMINATION_ANSWERS[examination]?.forEach((topic) => performed.add(topic));
      return findings[examination];
    },
    async treat(treatments) {
      const added = treatments.filter((id) => !givenAt.has(id));
      if (added.length === 0) return;
      added.forEach((id) => {
        givenAt.set(id, minutes);
        if (!consulted) givenBeforeConsultation.add(id);
      });
      advance(ACTION_MINUTES.treatment);
    },
    async consult() {
      consulted = true;
      advance(ACTION_MINUTES.consultation);
    },
    wait: async (duration) => advance(duration),
    async diagnose(diagnosis) {
      const result = assessDiagnosis(profile, diagnosis);
      if (result === 'incorrect') wrongDiagnoses++;
      else performed.add(`diagnosis.${result}`);
      return result;
    },
    async hint() {
      const open = profile.scoring.filter(
        ({ id, category, satisfiedByAny }) =>
          HINT_CATEGORIES.includes(category) && !hinted.has(id) && !satisfiedByAny.some((action) => performed.has(action)),
      );
      // The most important gap comes first.
      const next = open.find(({ critical }) => critical) ?? open[0];
      if (next) hinted.add(next.id);
      return next?.description;
    },
    status: async () => ({ minutes, condition, events: [...events] }),
    finish: async (plan) => {
      const treatments = [...new Set([...givenAt.keys(), ...plan.treatments])];
      const approved = new Set(consulted ? treatments.filter((id) => !givenBeforeConsultation.has(id)) : []);
      const record = { performed, approved, wrongDiagnoses, hints: hinted.size, minutes, preventableDeteriorations };
      return evaluate(profile, record, { ...plan, treatments });
    },
  };
}

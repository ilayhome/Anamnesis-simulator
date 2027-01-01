import type { Condition, ConditionChange, HiddenProfile, ScoreCategory } from '@/types/medicalCase';

import { answeredBy, measuredBy, vitals, type ExaminationId, type VitalId } from './clinicalActions';
import { reliefOf, type TreatmentClass, type TreatmentId } from './managementActions';
import { containsPhrase, mentionsTerm } from './matchTopics';
import { createLocalResponder, type PatientResponder } from './patientResponder';
import { assessTreatment, evaluate, type Debriefing, type ManagementPlan } from './scoring';
import { tokenize } from './tokenize';
import { detailOf, type BaseTopicId, type TopicId } from './topics';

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
  const negated = tokenize(diagnosis).some((word) => NEGATIONS.has(word));
  const nothingFound = tokenize(profile.diagnosisTerm.names[0]).some((word) => NEGATIONS.has(word));
  if (negated && !nothingFound) return 'incorrect';
  if (mentionsTerm(diagnosis, profile.diagnosisTerm, profile.differentialDiagnoses)) return 'correct';
  // "No fracture" is true where nothing was found, but it is not the whole answer.
  if (negated) return profile.differentialDiagnoses.some((term) => mentionsTerm(diagnosis, term)) ? 'partial' : 'incorrect';
  if (profile.differentialDiagnoses.some((term) => mentionsTerm(diagnosis, term, [profile.diagnosisTerm]))) return 'incorrect';
  return containsPhrase(diagnosis, profile.partialDiagnoses) ? 'partial' : 'incorrect';
}

export function createVirtualPatient(profile: HiddenProfile): VirtualPatient {
  const performed = new Set<string>();
  const measured: Readings = {};
  const givenAt = new Map<TreatmentId | TreatmentClass, number>();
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

  const answerFor = (topic: TopicId): string => {
    const detail = detailOf(topic);
    if (detail) return profile.answers[topic] ?? detail.usual ?? answerFor(detail.parent);
    if (topic === 'progress' && condition !== 'stable') return profile.progressAnswers[condition];
    // Once a vital sign is measured, the patient has seen the result and may refer to it.
    const updated = profile.answersAfterVitals[topic];
    const value = updated && measured[updated.after];
    return updated && value ? updated.text.replace('{value}', value) : profile.answers[topic as BaseTopicId];
  };
  const responder = createLocalResponder(answerFor);

  return {
    async reply(question) {
      const answer = await responder.reply(question);
      // Asking for a detail also covers its wider topic.
      const covered = answer.topics.flatMap((topic) => [topic, ...(detailOf(topic) ? [detailOf(topic)!.parent] : [])]);
      const reply = { ...answer, topics: [...new Set(covered)] };
      // A long message takes longer: a minute for every two subjects.
      advance(Math.ceil(answer.topics.length / 2) * ACTION_MINUTES.question);
      reply.topics.forEach((topic) => performed.add(topic));
      return reply;
    },
    async measure(vital) {
      advance(ACTION_MINUTES.measurement);
      const readings: Readings = {};
      for (const id of measuredBy(vital)) {
        performed.add(id);
        answeredBy(id).forEach((topic) => performed.add(topic));
        readings[id] = vitals[id].format(vitalSigns);
      }
      Object.assign(measured, readings);
      return readings;
    },
    async examine(examination) {
      advance(ACTION_MINUTES.examination);
      performed.add(examination);
      answeredBy(examination).forEach((topic) => performed.add(topic));
      return findings[examination];
    },
    async treat(treatments) {
      const added = treatments.filter((id) => !givenAt.has(id));
      if (added.length === 0) return;
      added.forEach((id) => {
        givenAt.set(id, minutes);
        const relief = reliefOf(id);
        if (relief && !givenAt.has(relief) && assessTreatment(profile, id).verdict !== 'unsafe') givenAt.set(relief, minutes);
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
      const treatments = [...new Set([...[...givenAt.keys()].filter((id) => id !== 'treat.analgesia'), ...plan.treatments])];
      const approved = new Set(consulted ? treatments.filter((id) => !givenBeforeConsultation.has(id)) : []);
      const record = { performed, approved, wrongDiagnoses, hints: hinted.size, minutes, preventableDeteriorations };
      return evaluate(profile, record, { ...plan, treatments });
    },
  };
}

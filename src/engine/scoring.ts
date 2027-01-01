import type { MedicalProfile } from '@/data/medicalProfiles';
import type { ActionAssessment, HiddenProfile, ScoreCategory } from '@/types/medicalCase';

import { doctorExaminationIds, type DoctorExaminationId } from './clinicalActions';
import {
  dispositions,
  isPainRelief,
  isWithinScope,
  needsConsultation,
  reliefOf,
  treatments,
  type DispositionId,
  type TrainingLevel,
  type TreatmentId,
} from './managementActions';
import { evaluateReport, type ReportResult } from './report';

/** Points removed from a category; a category never drops below zero. */
export const PENALTIES = { wrongDiagnosis: 2, unnecessary: 2, outOfScope: 5, unsafe: 10, preventableDeterioration: 5, hint: 3 } as const;

/** Lowest score that counts as a victory, if there were no critical errors. */
export const VICTORY_SCORE = 60;

const CATEGORIES: ScoreCategory[] = ['history', 'vitals', 'examination', 'diagnosis', 'management'];

export interface ManagementPlan {
  level: TrainingLevel;
  treatments: TreatmentId[];
  /** Missing only when time ran out before choosing. */
  disposition?: DispositionId;
  /** For practice only: never scored. */
  alternativeDiagnoses: string[];
  /** What was told to the doctor: the action ids behind each reported fact. Missing if nothing was reported. */
  report?: (readonly string[])[];
}

export interface PlayerRecord {
  /** Ids of topics asked, vital signs measured, examinations and diagnosis results. */
  performed: ReadonlySet<string>;
  /** Treatments given only after consulting a senior caregiver. */
  approved: ReadonlySet<TreatmentId>;
  wrongDiagnoses: number;
  hints: number;
  minutes: number;
  /** Changes that timely treatment would have prevented. */
  preventableDeteriorations: string[];
}

interface CriterionResult {
  category: ScoreCategory;
  description: string;
}

/** One reason for losing points. All of them add up to the difference from 100. */
export interface Deduction {
  /** Missing for hints, which lower the total and not a category. */
  category?: ScoreCategory;
  reason: 'missed' | 'partly' | 'unsafe' | 'outOfScope' | 'notConsulted' | 'unnecessary' | 'deterioration' | 'wrongDiagnoses' | 'hints';
  description: string;
  points: number;
  /** What would have earned the points. Missing for penalties and in results saved by an older version. */
  actions?: readonly string[];
}

export interface Debriefing {
  outcome: 'victory' | 'solvedWithErrors' | 'unsolved';
  score: number;
  categories: { category: ScoreCategory; points: number; max: number }[];
  /** Simulated minutes until the case was finished. */
  minutes: number;
  hints: number;
  preventableDeteriorations: string[];
  diagnosis: string;
  /** Every proper name of the diagnosis. */
  diagnosisNames: readonly string[];
  /** Proper names of each accepted differential diagnosis. */
  differentials: (readonly string[])[];
  wrongDiagnoses: number;
  met: CriterionResult[];
  deductions: Deduction[];
  missedCritical: string[];
  unsafeActions: { label: string; rationale: string }[];
  incorrectActions: { label: string; rationale: string; outOfScope: boolean; notConsulted: boolean }[];
  explainedActions: { label: string; rationale: string }[];
  /** Left to the doctor and never scored. Missing in results saved by an older version. */
  doctorFindings?: { examination: DoctorExaminationId; finding: string }[];
  /** From before the visit. Missing for civilians and in results saved by an older version. */
  medicalProfile?: MedicalProfile;
  redFlags: string[];
  learningPoints: string[];
  /** Scored on its own and never changes the case score. Missing if nothing was reported. */
  report?: ReportResult;
}

export const assessTreatment = ({ treatments: assessed }: HiddenProfile, id: TreatmentId): ActionAssessment =>
  isPainRelief(id) ? (assessed[id] ?? assessed['treat.analgesia']) : assessed[id];

export function evaluate(profile: HiddenProfile, record: PlayerRecord, plan: ManagementPlan): Debriefing {
  const done = new Set<string>([...record.performed, ...plan.treatments, ...(plan.disposition ? [plan.disposition] : [])]);
  for (const id of plan.treatments) {
    const relief = reliefOf(id);
    if (relief && assessTreatment(profile, id).verdict !== 'unsafe') done.add(relief);
  }

  const earned: Record<ScoreCategory, number> = { history: 0, vitals: 0, examination: 0, diagnosis: 0, management: 0 };
  const max: Record<ScoreCategory, number> = { ...earned };
  const met: CriterionResult[] = [];
  const deductions: Deduction[] = [];
  const missedCritical: string[] = [];

  for (const { category, points, description, satisfiedByAny, partial, critical } of profile.scoring) {
    max[category] += points;
    if (satisfiedByAny.some((id) => done.has(id))) {
      earned[category] += points;
      met.push({ category, description });
    } else if (partial?.satisfiedByAny.some((id) => done.has(id))) {
      earned[category] += partial.points;
      deductions.push({ category, reason: 'partly', description, points: points - partial.points, actions: satisfiedByAny });
    } else {
      deductions.push({ category, reason: 'missed', description, points, actions: satisfiedByAny });
      if (critical) missedCritical.push(description);
    }
  }

  /** A category never drops below zero, so a penalty may cost less than its full points. */
  const penalize = (category: ScoreCategory, reason: Deduction['reason'], description: string, penalty: number) => {
    const points = Math.min(earned[category], penalty);
    earned[category] -= points;
    if (points > 0) deductions.push({ category, reason, description, points });
  };

  const unsafeActions: Debriefing['unsafeActions'] = [];
  const incorrectActions: Debriefing['incorrectActions'] = [];
  const explainedActions: Debriefing['explainedActions'] = [];

  const chosen = [
    ...plan.treatments.map((id) => ({
      label: treatments[id] as string,
      ...assessTreatment(profile, id),
      outOfScope: !isWithinScope(id, plan.level, record.approved.has(id)),
      notConsulted: needsConsultation(id, plan.level) && !record.approved.has(id),
    })),
    ...(plan.disposition
      ? [{ label: dispositions[plan.disposition], ...profile.dispositions[plan.disposition], outOfScope: false, notConsulted: false }]
      : []),
  ];
  for (const { label, verdict, rationale, outOfScope, notConsulted } of chosen) {
    if (verdict === 'unsafe') {
      penalize('management', 'unsafe', label, PENALTIES.unsafe);
      unsafeActions.push({ label, rationale });
    } else if (outOfScope || verdict === 'unnecessary') {
      const reason = notConsulted ? 'notConsulted' : outOfScope ? 'outOfScope' : 'unnecessary';
      penalize('management', reason, label, outOfScope ? PENALTIES.outOfScope : PENALTIES.unnecessary);
      incorrectActions.push({ label, rationale, outOfScope, notConsulted });
    } else {
      explainedActions.push({ label, rationale });
    }
  }
  for (const description of record.preventableDeteriorations) {
    penalize('management', 'deterioration', description, PENALTIES.preventableDeterioration);
  }
  penalize('diagnosis', 'wrongDiagnoses', String(record.wrongDiagnoses), record.wrongDiagnoses * PENALTIES.wrongDiagnosis);

  const categories = CATEGORIES.map((category) => ({ category, points: earned[category], max: max[category] }));
  const total = categories.reduce((sum, { points }) => sum + points, 0);
  const hintPoints = Math.min(total, record.hints * PENALTIES.hint);
  if (hintPoints > 0) deductions.push({ reason: 'hints', description: String(record.hints), points: hintPoints });
  const score = total - hintPoints;
  const solved = done.has('diagnosis.correct');
  const hasCriticalError = missedCritical.length > 0 || unsafeActions.length > 0;

  return {
    outcome: !solved ? 'unsolved' : hasCriticalError || score < VICTORY_SCORE ? 'solvedWithErrors' : 'victory',
    score,
    categories,
    minutes: record.minutes,
    hints: record.hints,
    preventableDeteriorations: record.preventableDeteriorations,
    diagnosis: profile.expectedDiagnosis,
    diagnosisNames: profile.diagnosisTerm.names,
    differentials: profile.differentialDiagnoses.map(({ names }) => names),
    wrongDiagnoses: record.wrongDiagnoses,
    met,
    deductions,
    missedCritical,
    unsafeActions,
    incorrectActions,
    explainedActions,
    doctorFindings: doctorExaminationIds.flatMap((examination) => {
      const finding = profile.doctorFindings[examination];
      return finding ? [{ examination, finding }] : [];
    }),
    medicalProfile: profile.medicalProfile,
    redFlags: profile.redFlags,
    learningPoints: profile.learningPoints,
    report: plan.report && evaluateReport(profile.scoring, record.performed, plan.report),
  };
}

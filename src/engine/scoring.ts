import type { HiddenProfile, ScoreCategory } from '@/types/medicalCase';

import {
  dispositions,
  isWithinScope,
  treatments,
  type DispositionId,
  type TrainingLevel,
  type TreatmentId,
} from './managementActions';
import { mentionsTerm } from './matchTopics';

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
  alternativeDiagnoses: string[];
}

export interface PlayerRecord {
  /** Ids of topics asked, vital signs measured, examinations and diagnosis results. */
  performed: ReadonlySet<string>;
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
  partlyMet: CriterionResult[];
  missed: CriterionResult[];
  missedCritical: string[];
  unsafeActions: { label: string; rationale: string }[];
  incorrectActions: { label: string; rationale: string; outOfScope: boolean }[];
  explainedActions: { label: string; rationale: string }[];
  redFlags: string[];
  learningPoints: string[];
}

export function evaluate(profile: HiddenProfile, record: PlayerRecord, plan: ManagementPlan): Debriefing {
  const done = new Set<string>([...record.performed, ...plan.treatments, ...(plan.disposition ? [plan.disposition] : [])]);
  const matchedDifferentials = profile.differentialDiagnoses.filter((term) =>
    plan.alternativeDiagnoses.some((text) => mentionsTerm(text, term, [profile.diagnosisTerm, ...profile.differentialDiagnoses])),
  ).length;
  if (matchedDifferentials >= 1) done.add('differential.one');
  if (matchedDifferentials >= 2) done.add('differential.two');

  const earned: Record<ScoreCategory, number> = { history: 0, vitals: 0, examination: 0, diagnosis: 0, management: 0 };
  const max: Record<ScoreCategory, number> = { ...earned };
  const met: CriterionResult[] = [];
  const partlyMet: CriterionResult[] = [];
  const missed: CriterionResult[] = [];
  const missedCritical: string[] = [];

  for (const { category, points, description, satisfiedByAny, partial, critical } of profile.scoring) {
    max[category] += points;
    if (satisfiedByAny.some((id) => done.has(id))) {
      earned[category] += points;
      met.push({ category, description });
    } else if (partial?.satisfiedByAny.some((id) => done.has(id))) {
      earned[category] += partial.points;
      partlyMet.push({ category, description });
    } else if (critical) {
      missedCritical.push(description);
    } else {
      missed.push({ category, description });
    }
  }

  const unsafeActions: Debriefing['unsafeActions'] = [];
  const incorrectActions: Debriefing['incorrectActions'] = [];
  const explainedActions: Debriefing['explainedActions'] = [];

  const chosen = [
    ...plan.treatments.map((id) => ({
      label: treatments[id] as string,
      ...profile.treatments[id],
      outOfScope: !isWithinScope(id, plan.level),
    })),
    ...(plan.disposition
      ? [{ label: dispositions[plan.disposition], ...profile.dispositions[plan.disposition], outOfScope: false }]
      : []),
  ];
  for (const { label, verdict, rationale, outOfScope } of chosen) {
    if (verdict === 'unsafe') {
      earned.management -= PENALTIES.unsafe;
      unsafeActions.push({ label, rationale });
    } else if (outOfScope || verdict === 'unnecessary') {
      earned.management -= outOfScope ? PENALTIES.outOfScope : PENALTIES.unnecessary;
      incorrectActions.push({ label, rationale, outOfScope });
    } else {
      explainedActions.push({ label, rationale });
    }
  }
  earned.management -= record.preventableDeteriorations.length * PENALTIES.preventableDeterioration;
  earned.diagnosis -= record.wrongDiagnoses * PENALTIES.wrongDiagnosis;

  const categories = CATEGORIES.map((category) => ({
    category,
    points: Math.max(0, earned[category]),
    max: max[category],
  }));
  const total = categories.reduce((sum, { points }) => sum + points, 0);
  const score = Math.max(0, total - record.hints * PENALTIES.hint);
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
    partlyMet,
    missed,
    missedCritical,
    unsafeActions,
    incorrectActions,
    explainedActions,
    redFlags: profile.redFlags,
    learningPoints: profile.learningPoints,
  };
}

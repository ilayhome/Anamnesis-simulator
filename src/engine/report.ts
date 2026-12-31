import type { ScoringCriterion } from '@/types/medicalCase';

/**
 * Scores a short report to the doctor, out of 100. Predefined rules only: what
 * matters in each case comes from the scoring criteria of that case. It never
 * changes the score of the case. DRAFT: needs medical review, like the scoring.
 */
export const reportParts = ['identity', 'complaint', 'onset', 'history', 'vitals', 'examination', 'diagnosis', 'referral'] as const;
export type ReportPart = (typeof reportParts)[number];

/** Ids for facts that are not a question, a measurement or an examination. */
export const reportIds = {
  identity: 'report.identity',
  complaint: 'report.complaint',
  diagnosis: 'report.diagnosis',
  treatment: 'report.treatment',
  referral: 'report.referral',
} as const;

const MAX: Record<ReportPart, number> = {
  identity: 10, complaint: 10, onset: 10, history: 20, vitals: 15, examination: 15, diagnosis: 10, referral: 10,
};
/** Enough details of each kind for full points: a report should be short. */
const ENOUGH = { history: 3, vitals: 2, examination: 2 } as const;
/** Always worth telling, in every case. */
const ALWAYS_RELEVANT: readonly string[] = [...Object.values(reportIds), 'chiefComplaint', 'onset', 'medicalHistory', 'medications', 'allergies'];
/** Details that did not matter: a few are fine, more hide the important ones. */
export const FREE_EXTRAS = 3;
export const EXTRA_PENALTY = 2;
const MAX_EXTRA_PENALTY = 10;

export interface ReportResult {
  score: number;
  parts: { part: ReportPart; points: number; max: number }[];
  /** Important details that were left out. `known` means the player had found them. */
  missing: { description: string; critical: boolean; known: boolean }[];
  /** Reported details that did not matter here. */
  extras: number;
}

export function evaluateReport(
  scoring: readonly ScoringCriterion[],
  performed: ReadonlySet<string>,
  facts: readonly (readonly string[])[],
): ReportResult {
  const told = new Set(facts.flat());
  const missing: ReportResult['missing'] = [];

  const leaveOut = ({ description, critical = false, satisfiedByAny }: ScoringCriterion) =>
    missing.push({ description, critical, known: satisfiedByAny.some((id) => performed.has(id)) });

  const pointsFor = (part: ReportPart): number => {
    if (part === 'onset') {
      if (told.has('onset')) return MAX.onset;
      scoring.filter(({ satisfiedByAny }) => satisfiedByAny.every((id) => id === 'onset')).forEach(leaveOut);
      return 0;
    }
    if (part !== 'history' && part !== 'vitals' && part !== 'examination') return told.has(reportIds[part]) ? MAX[part] : 0;
    // The start of the complaint has its own points.
    const important = scoring.filter(({ category, satisfiedByAny }) => category === part && satisfiedByAny.some((id) => id !== 'onset'));
    const isTold = ({ satisfiedByAny }: ScoringCriterion) => satisfiedByAny.some((id) => told.has(id));
    const needed = Math.min(ENOUGH[part], important.length);
    const count = important.filter(isTold).length;
    for (const criterion of important) {
      if (!isTold(criterion) && (count < needed || criterion.critical)) leaveOut(criterion);
    }
    return Math.round((MAX[part] * Math.min(count, needed)) / Math.max(1, needed));
  };

  const parts = reportParts.map((part) => ({ part, points: pointsFor(part), max: MAX[part] }));
  const matters = new Set([...ALWAYS_RELEVANT, ...scoring.flatMap(({ satisfiedByAny }) => satisfiedByAny)]);
  const extras = facts.filter((ids) => !ids.some((id) => matters.has(id))).length;
  const penalty = Math.min(MAX_EXTRA_PENALTY, Math.max(0, extras - FREE_EXTRAS) * EXTRA_PENALTY);
  const total = parts.reduce((sum, { points }) => sum + points, 0);
  return {
    score: Math.max(0, total - penalty),
    parts,
    missing: missing.sort((a, b) => Number(b.critical) - Number(a.critical)),
    extras,
  };
}

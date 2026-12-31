import type { Debriefing } from '@/engine/scoring';
import { he } from '@/i18n/he';
import type { PublicCase } from '@/types/medicalCase';

const t = he.debriefing;

/** Plain text of a finished case, for sending to an instructor. */
export function caseSummary(patient: PublicCase, d: Debriefing, timedOut = false): string {
  const list = (title: string, items: readonly string[]) =>
    items.length > 0 ? ['', `${title}:`, ...items.map((item) => `• ${item}`)] : [];
  const described = ({ category, description }: Debriefing['met'][number]) => `${t.categories[category]}: ${description}`;

  return [
    `${he.appName} – ${he.share.title}`,
    `${patient.patientName}, ${he.cases.age(patient.age)}: ״${patient.openingComplaint}״`,
    '',
    `${t.outcome[d.outcome]} ${he.share.score(d.score)}`,
    t.summary(d.minutes),
    ...(timedOut ? [t.timedOut] : []),
    ...d.categories.map(({ category, points, max }) => `${t.categories[category]}: ${t.points(points, max)}`),
    ...(d.hints > 0 ? [he.share.hints(d.hints)] : []),
    '',
    `${t.expectedDiagnosis}: ${d.diagnosis}`,
    ...list(t.criticalErrors, [...d.missedCritical.map(t.missedCritical), ...d.unsafeActions.map(({ label }) => label)]),
    ...list(t.incorrectActions, [
      ...d.preventableDeteriorations.map(t.preventable),
      ...d.incorrectActions.map(({ label }) => label),
      ...(d.wrongDiagnoses > 0 ? [t.wrongDiagnoses(d.wrongDiagnoses)] : []),
    ]),
    ...list(t.missed, [...d.missed.map(described), ...d.partlyMet.map((item) => t.partly(described(item)))]),
    ...list(t.correct, d.met.map(described)),
    '',
    `${he.review[patient.reviewStatus]}. ${he.disclaimer}`,
  ].join('\n');
}

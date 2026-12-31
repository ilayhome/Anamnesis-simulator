import type { Debriefing, Deduction } from '@/engine/scoring';
import type { ReportResult } from '@/engine/report';
import { he } from '@/i18n/he';
import { hasNote, type VisitNote } from '@/state/session';
import type { PublicCase } from '@/types/medicalCase';

import { noteText } from './visitNote';

const t = he.debriefing;
const r = he.report;

export const missingFromReport = ({ description, known }: ReportResult['missing'][number]) => (known ? r.leftOut : r.notFound)(description);

/** One reason for losing points, without the points. */
export const deductionText = ({ category, reason, description }: Deduction) =>
  `${category ? `${t.categories[category]}: ` : ''}${t.deduction[reason](description)}`;

/** Plain text of a finished case, for sending to an instructor. */
export function caseSummary(patient: PublicCase, d: Debriefing, timedOut = false, note: VisitNote = {}): string {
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
    ...list(t.deductions, d.deductions.map((item) => `${deductionText(item)} (${t.lost(item.points)})`)),
    ...list(t.correct, d.met.map(described)),
    ...(d.report ? ['', `${r.title}: ${he.share.reportScore(d.report.score)}`, ...d.report.missing.map((item) => `• ${missingFromReport(item)}`)] : []),
    ...(hasNote(note) ? ['', he.note.yours, ...noteText(note)] : []),
    '',
    `${he.review[patient.reviewStatus]}. ${he.disclaimer}`,
  ].join('\n');
}

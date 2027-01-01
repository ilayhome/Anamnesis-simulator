import { answeredBy, examinationIds, examinations, vitalIds, vitals } from '@/engine/clinicalActions';
import { dispositions, treatments } from '@/engine/managementActions';
import { reportIds } from '@/engine/report';
import { he } from '@/i18n/he';
import type { Session } from '@/state/session';
import type { PublicCase } from '@/types/medicalCase';

import { understoodAnswers } from './visitNote';

const t = he.report;

export const reportSections = ['patient', 'history', 'findings', 'assessment'] as const;
export type ReportSection = (typeof reportSections)[number];

/** Something the player may tell the doctor. */
export interface ReportFact {
  /** Stays the same while the case goes on, also when the value changes. */
  id: string;
  section: ReportSection;
  text: string;
  /** The actions this fact comes from, for scoring. */
  covers: string[];
}

/** Everything the player already knows or chose, and nothing undiscovered. */
export function reportFacts(patient: PublicCase, session: Session): ReportFact[] {
  const { vitals: readings, examinations: findings, consultedAt, givenTreatments, disposition } = session;
  const own = (id: string, section: ReportSection, text: string): ReportFact => ({ id, section, text, covers: [id] });
  const latest = session.diagnosisAttempts.at(-1);
  return [
    own(reportIds.identity, 'patient', t.identity(patient.patientName, patient.age)),
    own(reportIds.complaint, 'patient', he.note.complaint(patient.openingComplaint)),
    ...understoodAnswers(session).map(({ question, answer, topics }) => ({
      id: `history.${[...topics].sort().join('+')}`,
      section: 'history' as const,
      text: `${question} – ${answer}`,
      covers: topics as string[],
    })),
    ...vitalIds.flatMap((id) =>
      readings[id] === undefined ? [] : [{ id, section: 'findings' as const, text: `${vitals[id].label}: ${readings[id]} ${vitals[id].unit}`, covers: [id, ...answeredBy(id)] }],
    ),
    ...examinationIds.flatMap((id) => {
      const finding = findings[id];
      if (!finding) return [];
      return [{ id, section: 'findings' as const, text: `${examinations[id].label}: ${finding}`, covers: [id, ...answeredBy(id)] }];
    }),
    ...(latest ? [own(reportIds.diagnosis, 'assessment', t.suspected(latest.text))] : []),
    ...(givenTreatments.length > 0 || consultedAt !== undefined
      ? [own(reportIds.treatment, 'assessment', [
          ...(consultedAt !== undefined ? [he.record.consulted] : []),
          ...(givenTreatments.length > 0 ? [he.note.given(givenTreatments.map((id) => treatments[id]))] : []),
        ].join('. '))]
      : []),
    ...(disposition ? [own(reportIds.referral, 'assessment', he.note.disposition(dispositions[disposition]))] : []),
  ].filter((fact, index, all) => all.findIndex(({ id }) => id === fact.id) === index);
}

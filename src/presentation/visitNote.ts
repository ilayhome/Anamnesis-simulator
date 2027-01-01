import { examinationIds, examinations, vitalIds, vitals, type ExaminationId, type VitalId } from '@/engine/clinicalActions';
import { dispositions, treatments, type TreatmentId } from '@/engine/managementActions';
import type { TopicId } from '@/engine/topics';
import { he } from '@/i18n/he';
import { noteSections, type NoteSection, type Session, type VisitNote } from '@/state/session';
import type { PublicCase } from '@/types/medicalCase';

const t = he.note;

/** Pairs each question with its answer. What the patient only repeated is left out. */
export function understoodAnswers({ messages }: Session) {
  const byAnswer = new Map<string, { id: number; question: string; answer: string; topics: TopicId[] }>();
  let question = '';
  for (const { id, author, text, topics, repeated } of messages) {
    if (author === 'player') question = text;
    else if (topics.length > 0 && !repeated) byAnswer.set(text, { id, question, answer: text, topics });
  }
  return [...byAnswer.values()];
}

/** The latest thing the player did, for the computer on the desk. Names the action only; results appear in their own sections. */
export function lastWritten({ log }: Session): string | undefined {
  const w = he.simulation.written;
  for (const { method, argument } of [...log].reverse()) {
    if (method === 'reply') return w.reply((argument as string).trim());
    if (method === 'measure') return w.measure(vitals[argument as VitalId].label);
    if (method === 'examine') return w.examine(examinations[argument as ExaminationId].label);
    if (method === 'diagnose') return w.diagnose(argument as string);
    if (method === 'treat') return w.treat((argument as TreatmentId[]).map((id) => treatments[id]).join(', '));
  }
  return undefined;
}

/** What the player already knows or chose, as lines for the note. Never anything undiscovered. */
export function discoveredFacts(section: NoteSection, patient: PublicCase, session: Session): string[] {
  switch (section) {
    case 'history':
      return [
        t.complaint(patient.openingComplaint),
        ...understoodAnswers(session).map(({ question, answer }) => `${question} – ${answer}`),
      ];
    case 'findings':
      return [
        ...vitalIds.flatMap((id) => {
          const value = session.vitals[id];
          return value === undefined ? [] : [t.measured(vitals[id].label, value, vitals[id].unit, session.measuredAt[id] ?? 0)];
        }),
        ...examinationIds.flatMap((id) => (session.examinations[id] ? [`${examinations[id].label}: ${session.examinations[id]}`] : [])),
      ];
    case 'assessment': {
      const latest = session.diagnosisAttempts.at(-1);
      return [
        ...(latest ? [t.diagnosis(latest.text)] : []),
        ...(session.alternativeDiagnoses.length > 0 ? [t.alternatives(session.alternativeDiagnoses)] : []),
      ];
    }
    case 'plan':
      return [
        ...(session.consultedAt !== undefined ? [he.record.consulted] : []),
        ...(session.givenTreatments.length > 0 ? [t.given(session.givenTreatments.map((id) => treatments[id]))] : []),
        ...(session.disposition ? [t.disposition(dispositions[session.disposition])] : []),
      ];
  }
}

export const missingFacts = (text: string, facts: readonly string[]) => facts.filter((fact) => !text.includes(fact));

/** Plain text of the note, for sharing. */
export function noteText(note: VisitNote): string[] {
  return noteSections.flatMap((section) => {
    const text = note[section]?.trim();
    return text ? [`${t.sections[section]}:`, text] : [];
  });
}

import { createPatient, getCase } from '@/data/caseRepository';
import { replay } from '@/engine/actionLog';
import { examinations } from '@/engine/clinicalActions';
import { offeredLevelIds, treatments, type TrainingLevel } from '@/engine/managementActions';
import type { VirtualPatient } from '@/engine/virtualPatient';
import { load, save } from '@/services/storage';

import { EMPTY_SESSION, isInProgress, type Parade, type Session } from './session';

const KEY = 'sessions.v1';

interface Saved {
  trainingLevel: TrainingLevel;
  sessions: Record<string, Session>;
  parade?: Parade;
}

export interface Restored extends Saved {
  patients: Record<string, VirtualPatient>;
}

/** Saves the cases that were started and not finished. */
export function saveSessions({ trainingLevel, sessions, parade }: Saved) {
  const unfinished = Object.entries(sessions).filter(([, session]) => isInProgress(session));
  const paused = unfinished.map(([caseId, { deadline, ...session }]) => [
    caseId,
    { ...session, remainingMs: deadline === undefined ? session.remainingMs : Math.max(0, deadline - Date.now()) },
  ]);
  save(KEY, { trainingLevel, parade, sessions: Object.fromEntries(paused) });
}

function validParade(parade?: Partial<Parade>): Parade | undefined {
  const { caseIds, results, closed, outbreak, outbreakReport } = parade ?? {};
  if (!Array.isArray(caseIds) || !Array.isArray(results) || !caseIds.every((id) => getCase(id))) return undefined;
  // Results are kept even if their details come from a version with another format.
  const readable = results.map((result) =>
    Array.isArray(result?.details?.debriefing?.deductions) ? result : { ...result, details: undefined },
  );
  const report = Array.isArray(outbreakReport?.caseIds) && Array.isArray(outbreakReport.steps) ? outbreakReport : undefined;
  return { caseIds, results: readable, closed, outbreak, outbreakReport: report };
}

/** Pain relief was one treatment before each medicine got its own; saved cases keep it as paracetamol. */
const withSeparateMedicines = (saved: unknown): unknown => JSON.parse(JSON.stringify(saved ?? null).replaceAll('"treat.analgesia"', '"treat.paracetamol"'));

/** A case that no longer fits this version of the app is dropped; the others are kept. */
export async function restoreSessions(): Promise<Restored> {
  const saved = withSeparateMedicines(await load(KEY)) as Partial<Saved> | null;
  const level = saved?.trainingLevel;
  const restored: Restored = {
    trainingLevel: level && offeredLevelIds.includes(level) ? level : 'basicMedic',
    sessions: {},
    parade: validParade(saved?.parade),
    patients: {},
  };
  for (const [caseId, savedSession] of Object.entries(saved?.sessions ?? {})) {
    try {
      const patient = createPatient(caseId);
      if (!patient) continue;
      const session = { ...EMPTY_SESSION, ...savedSession };
      // What was removed from the game can no longer be chosen, or have been done.
      session.examinations = Object.fromEntries(Object.entries(session.examinations).filter(([id]) => id in examinations));
      session.treatments = session.treatments.filter((id) => id in treatments);
      session.log = session.log.filter(({ method, argument }) => method !== 'examine' || (argument as string) in examinations).map((entry) => (entry.method === 'treat' ? { ...entry, argument: (entry.argument as string[]).filter((id) => id in treatments) } : entry));
      await replay(patient, session.log);
      restored.patients[caseId] = patient;
      restored.sessions[caseId] = { ...session, status: await patient.status() };
    } catch {
      delete restored.patients[caseId];
    }
  }
  return restored;
}

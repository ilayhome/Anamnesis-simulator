import { createPatient } from '@/data/caseRepository';
import { replay } from '@/engine/actionLog';
import { trainingLevelIds, type TrainingLevel } from '@/engine/managementActions';
import type { VirtualPatient } from '@/engine/virtualPatient';
import { load, save } from '@/services/storage';

import { EMPTY_SESSION, isInProgress, type Session } from './session';

const KEY = 'sessions.v1';

interface Saved {
  trainingLevel: TrainingLevel;
  sessions: Record<string, Session>;
}

export interface Restored extends Saved {
  patients: Record<string, VirtualPatient>;
}

/** Saves the cases that were started and not finished. */
export function saveSessions({ trainingLevel, sessions }: Saved) {
  const unfinished = Object.entries(sessions).filter(([, session]) => isInProgress(session));
  const paused = unfinished.map(([caseId, { deadline, ...session }]) => [
    caseId,
    { ...session, remainingMs: deadline === undefined ? session.remainingMs : Math.max(0, deadline - Date.now()) },
  ]);
  save(KEY, { trainingLevel, sessions: Object.fromEntries(paused) });
}

/** A case that no longer fits this version of the app is dropped; the others are kept. */
export async function restoreSessions(): Promise<Restored> {
  const saved = (await load(KEY)) as Partial<Saved> | null;
  const level = saved?.trainingLevel;
  const restored: Restored = {
    trainingLevel: level && trainingLevelIds.includes(level) ? level : 'basicMedic',
    sessions: {},
    patients: {},
  };
  for (const [caseId, savedSession] of Object.entries(saved?.sessions ?? {})) {
    try {
      const patient = createPatient(caseId);
      if (!patient) continue;
      const session = { ...EMPTY_SESSION, ...savedSession };
      await replay(patient, session.log);
      restored.patients[caseId] = patient;
      restored.sessions[caseId] = { ...session, status: await patient.status() };
    } catch {
      delete restored.patients[caseId];
    }
  }
  return restored;
}

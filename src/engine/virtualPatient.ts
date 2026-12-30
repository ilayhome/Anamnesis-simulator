import type { HiddenProfile } from '@/types/medicalCase';

import { vitals, type ExaminationId, type VitalId } from './clinicalActions';
import { createLocalResponder, type PatientResponder } from './patientResponder';

/**
 * Everything a player can do to a patient. Each call reveals only its own
 * result. Async, so a server can hold the hidden profile in a later phase.
 */
export interface VirtualPatient extends PatientResponder {
  measure(vital: VitalId): Promise<string>;
  examine(examination: ExaminationId): Promise<string>;
}

export function createVirtualPatient(profile: HiddenProfile): VirtualPatient {
  return {
    ...createLocalResponder(profile.answers),
    measure: async (vital) => vitals[vital].format(profile.vitalSigns),
    examine: async (examination) => profile.examination[examination],
  };
}

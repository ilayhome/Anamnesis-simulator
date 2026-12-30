import { createLocalResponder, type PatientResponder } from '@/engine/patientResponder';
import type { MedicalCase, PublicCase } from '@/types/medicalCase';

import { abdominalPain01 } from './cases/abdominalPain01';

/**
 * Single access point to case data. Screens receive only `PublicCase` and a
 * responder, never the hidden profile. A server will replace this module later.
 */
const cases: readonly MedicalCase[] = [abdominalPain01];

export function listCases(): PublicCase[] {
  return cases.map((medicalCase) => medicalCase.public);
}

export function getCase(id: string): PublicCase | undefined {
  return listCases().find((publicCase) => publicCase.id === id);
}

export function createResponder(id: string): PatientResponder | undefined {
  const medicalCase = cases.find((candidate) => candidate.public.id === id);
  return medicalCase && createLocalResponder(medicalCase.hidden.answers);
}

import { createVirtualPatient, type VirtualPatient } from '@/engine/virtualPatient';
import { drawParade, parseParadeId } from '@/engine/parade';
import type { MedicalCase, PublicCase } from '@/types/medicalCase';

import { abdominalPain01 } from './cases/abdominalPain01';
import { armPain01 } from './cases/armPain01';
import { breathlessness01 } from './cases/breathlessness01';
import { chestPain01 } from './cases/chestPain01';
import { dizziness01 } from './cases/dizziness01';
import { itching01 } from './cases/itching01';
import { shakiness01 } from './cases/shakiness01';
import { weakness01 } from './cases/weakness01';
import { buildParadeCase } from './parade/build';
import { problems } from './parade/problems';
import { soldiers } from './parade/soldiers';

/**
 * Single access point to case data. Screens receive only `PublicCase` and a
 * `VirtualPatient`, never the hidden profile. A server will replace this module later.
 */
const cases: readonly MedicalCase[] = [
  abdominalPain01,
  shakiness01,
  armPain01,
  breathlessness01,
  chestPain01,
  weakness01,
  dizziness01,
  itching01,
];

export function listCases(): PublicCase[] {
  return cases.map((medicalCase) => medicalCase.public);
}

function findCase(id: string): MedicalCase | undefined {
  const key = parseParadeId(id);
  if (!key) return cases.find((candidate) => candidate.public.id === id);
  const problem = problems.find((candidate) => candidate.id === key.problem);
  const soldier = soldiers[key.soldier];
  return problem && soldier && buildParadeCase(id, problem, soldier);
}

export function getCase(id: string): PublicCase | undefined {
  return findCase(id)?.public;
}

export function createPatient(id: string): VirtualPatient | undefined {
  const medicalCase = findCase(id);
  return medicalCase && createVirtualPatient(medicalCase.hidden);
}

/** Case ids of a new sick parade, different from the previous one. */
export function newParade(count: number, previous: readonly string[]): string[] {
  return drawParade(count, { problems, soldiers }, previous);
}

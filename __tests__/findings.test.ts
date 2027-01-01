import { illustrations } from '@/components/findings';
import { listCases } from '@/data/caseRepository';
import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { armPain01 } from '@/data/cases/armPain01';
import { breathlessness01 } from '@/data/cases/breathlessness01';
import { chestPain01 } from '@/data/cases/chestPain01';
import { dizziness01 } from '@/data/cases/dizziness01';
import { itching01 } from '@/data/cases/itching01';
import { shakiness01 } from '@/data/cases/shakiness01';
import { weakness01 } from '@/data/cases/weakness01';
import { buildParadeCase } from '@/data/parade/build';
import { problems } from '@/data/parade/problems';
import { soldiers } from '@/data/parade/soldiers';
import { examinationIds, type DoctorExaminationId, type ExaminationId } from '@/engine/clinicalActions';
import { auscultationSound } from '@/presentation/auscultationSounds';
import { caseDrawings, findingOf, insideOf } from '@/presentation/findings';

const main = [abdominalPain01, armPain01, breathlessness01, chestPain01, dizziness01, itching01, shakiness01, weakness01];
const examinationOf = new Map<string, Partial<Record<ExaminationId, string>>>([
  ...main.map(({ public: { id }, hidden }) => [id, hidden.examination] as const),
  ...problems.map(({ id, examination }) => [`parade-${id}`, examination] as const),
]);
const changesOf = new Map([
  ...main.map(({ public: { id }, hidden }) => [id, hidden.conditionChanges] as const),
  ...problems.map(({ id, conditionChanges }) => [`parade-${id}`, conditionChanges] as const),
]);

const scoredExaminationsOf = new Map<string, readonly string[]>([
  ...main.map(({ public: { id }, hidden }) => [id, hidden.scoring.flatMap(({ satisfiedByAny }) => satisfiedByAny)] as const),
  ...problems.map((problem) => [`parade-${problem.id}`, buildParadeCase(problem.id, problem, soldiers[0]).hidden.scoring.flatMap(({ satisfiedByAny }) => satisfiedByAny)] as const),
]);

test('every case has a drawing for the debriefing, and no drawing belongs to a missing case', () => {
  expect(listCases()).toHaveLength(main.length);
  expect(Object.keys(caseDrawings).sort()).toEqual([...examinationOf.keys()].sort());
  for (const { diagnosis } of Object.values(caseDrawings)) expect(illustrations[diagnosis]).toBeDefined();
});

test.each(Object.entries(caseDrawings))('%s: a finding is drawn only where the case describes one', (caseId, { findings }) => {
  for (const [examination, finding] of Object.entries(findings) as [ExaminationId, (typeof findings)[ExaminationId]][]) {
    if (typeof finding === 'string' || finding?.stable) {
      expect([examination, examinationOf.get(caseId)?.[examination]]).toEqual([examination, expect.any(String)]);
    } else {
      // Drawn only after the patient got worse, so the change must describe it.
      expect(changesOf.get(caseId)?.some((change) => change.condition === 'worse' && change.examination?.[examination])).toBe(true);
    }
  }
});

test('a finding that appears later is not drawn before', () => {
  expect(findingOf('practice-ribs-0', 'exam.skin', 'stable')).toBeUndefined();
  expect(findingOf('practice-ribs-0', 'exam.skin', 'worse')).toBe('hives');
  expect(findingOf('practice-throat-0', 'exam.throat', 'stable')).toBe('throatInfected');
  // Examinations without a finding look the same as in a healthy patient.
  expect(findingOf('practice-throat-0', 'exam.skin', 'stable')).toBeUndefined();
});

/** One normal examination must not tell the player that nothing is wrong. */
const ONLY_IN_DEBRIEFING = ['parade-backAgain', 'parade-headWorry', 'parade-bellyAgain'];

test.each(Object.entries(caseDrawings))('%s: the inside of the body is shown in one examination that the scoring asks for', (caseId, { findings, diagnosis, insideIn }) => {
  if (ONLY_IN_DEBRIEFING.includes(caseId)) {
    expect(examinationIds.filter((examination) => insideOf(caseId, examination))).toEqual([]);
    return expect(findings).toEqual({});
  }
  // Without it, the finding itself is already the picture of the problem.
  if (!insideIn) return expect(Object.values(findings).flatMap((finding) => (typeof finding === 'string' ? finding : Object.values(finding)))).toContain(diagnosis);
  expect(examinationIds.filter((examination) => insideOf(caseId, examination))).toEqual([insideIn]);
  expect(insideOf(caseId, insideIn)).toBe(diagnosis);
  expect(scoredExaminationsOf.get(caseId)).toContain(insideIn);
});

const doctorFindingsOf = new Map<string, Partial<Record<DoctorExaminationId, string>>>([
  ...main.map(({ public: { id }, hidden }) => [id, hidden.doctorFindings] as const),
  ...problems.map(({ id, doctorFindings }) => [`parade-${id}`, doctorFindings ?? {}] as const),
]);

test('a doctor\'s finding is drawn only where the case describes one', () => {
  for (const [caseId, { doctor = {} }] of Object.entries(caseDrawings)) {
    expect([caseId, Object.keys(doctorFindingsOf.get(caseId)!)]).toEqual([caseId, expect.arrayContaining(Object.keys(doctor))]);
  }
});

test('the sound of the lungs matches what the doctor finds', () => {
  for (const [caseId, { 'doctor.lungAuscultation': finding }] of doctorFindingsOf) {
    if (!finding) continue;
    const sound = /^צפצופים/.test(finding) ? 'wheezing' : /^חרחורים/.test(finding) ? 'crackles' : 'breathing';
    expect([caseId, auscultationSound(caseId, 'doctor.lungAuscultation')]).toEqual([caseId, sound]);
  }
});

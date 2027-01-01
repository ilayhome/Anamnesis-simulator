import { createPatient, listCases, listPractice } from '@/data/caseRepository';
import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { weakness01 } from '@/data/cases/weakness01';
import { treatmentGroups, treatments } from '@/engine/managementActions';
import type { ManagementPlan } from '@/engine/scoring';
import { createVirtualPatient } from '@/engine/virtualPatient';
import { whereToFind } from '@/presentation/whereToFind';

const bestPlan: ManagementPlan = {
  level: 'basicMedic',
  treatments: ['treat.nilByMouth', 'treat.monitoring'],
  disposition: 'refer.urgent',
  alternativeDiagnoses: ['גסטרו', 'תסביב אשך'],
};

async function play({ investigate = true, diagnoses = ['אפנדציטיס'], plan = {} as Partial<ManagementPlan> } = {}) {
  const patient = createVirtualPatient(abdominalPain01.hidden);
  if (investigate) {
    for (const question of ['מתי זה התחיל?', 'איפה כואב?', 'יש חום?', 'יש אלרגיות?', 'יש מחלות רקע?']) {
      await patient.reply(question);
    }
    await patient.measure('vital.temperature');
    await patient.measure('vital.heartRate');
    await patient.measure('vital.bloodPressure');
    await patient.examine('exam.general');
    await patient.examine('exam.abdomenInspection');
  }
  for (const diagnosis of diagnoses) await patient.diagnose(diagnosis);
  const debriefing = await patient.finish({ ...bestPlan, ...plan });
  const pointsIn = (name: string) => debriefing.categories.find(({ category }) => category === name)?.points;
  return { ...debriefing, pointsIn };
}

test('a complete investigation and safe plan score 100', async () => {
  const result = await play();
  expect(result).toMatchObject({ outcome: 'victory', score: 100, deductions: [], missedCritical: [], unsafeActions: [] });
});

test('a lucky guess is not a victory', async () => {
  const result = await play({ investigate: false });
  expect(result).toMatchObject({ outcome: 'solvedWithErrors', score: 45 });
  expect(result.missedCritical).toHaveLength(2);
});

test('finishing without the correct diagnosis is unsolved', async () => {
  expect(await play({ diagnoses: ['גסטרו'] })).toMatchObject({ outcome: 'unsolved', wrongDiagnoses: 1 });
});

test('a too general diagnosis earns half of its points', async () => {
  expect((await play({ diagnoses: ['בטן חריפה'] })).pointsIn('diagnosis')).toBe(10);
});

test('wrong guesses cost points but never go below zero', async () => {
  expect((await play({ diagnoses: ['גסטרו', 'אפנדציטיס'] })).pointsIn('diagnosis')).toBe(18);
  const many = await play({ diagnoses: [...Array<string>(20).fill('גסטרו'), 'אפנדציטיס'] });
  expect(many.pointsIn('diagnosis')).toBe(0);
});

test('unsafe discharge is a critical error', async () => {
  const result = await play({ plan: { disposition: 'refer.none' } });
  expect(result).toMatchObject({ outcome: 'solvedWithErrors' });
  expect(result.unsafeActions).toHaveLength(1);
  expect(result.pointsIn('management')).toBe(0);
});

test('both urgent options are accepted, and a 24-hour referral earns part of the points', async () => {
  expect((await play({ plan: { disposition: 'refer.immediate' } })).score).toBe(100);
  const delayed = await play({ plan: { disposition: 'refer.within24h' } });
  expect(delayed).toMatchObject({ outcome: 'victory', score: 91 });
});

test('treatment is judged by training level', async () => {
  const treatments = [...bestPlan.treatments, 'treat.intravenousAccess' as const];
  expect((await play({ plan: { treatments, level: 'basicMedic' } })).score).toBe(95);
  expect((await play({ plan: { treatments, level: 'advancedMedic' } })).score).toBe(100);
});

test('unnecessary treatment costs a few points', async () => {
  const treatments = [...bestPlan.treatments, 'treat.oxygen' as const];
  expect(await play({ plan: { treatments } })).toMatchObject({ outcome: 'victory', score: 98 });
});

test('a medic may give an infusion only after consulting a senior caregiver', async () => {
  const give = async (consultFirst: boolean) => {
    const patient = createVirtualPatient(abdominalPain01.hidden);
    if (consultFirst) await patient.consult();
    await patient.treat(['treat.intravenousAccess']);
    if (!consultFirst) await patient.consult();
    return patient.finish({ ...bestPlan });
  };
  const early = await give(false);
  expect(early.incorrectActions).toMatchObject([{ notConsulted: true }]);
  expect(early.deductions).toContainEqual(expect.objectContaining({ reason: 'notConsulted', points: 5 }));
  const approved = await give(true);
  expect(approved.incorrectActions).toEqual([]);
  expect(approved.score).toBe(early.score + 5);
});

test('the listed deductions always add up to the lost points', async () => {
  const investigations = [true, false];
  const plans: Partial<ManagementPlan>[] = [
    {},
    { disposition: 'refer.within24h', alternativeDiagnoses: ['גסטרו'] },
    { disposition: 'refer.none', treatments: ['treat.epinephrine', 'treat.oxygen', 'treat.laxative', 'treat.intravenousAccess'] },
  ];
  for (const investigate of investigations) {
    for (const plan of plans) {
      for (const diagnoses of [['אפנדציטיס'], ['גסטרו'], [...Array<string>(20).fill('גסטרו'), 'אפנדציטיס']]) {
        const { score, deductions } = await play({ investigate, plan, diagnoses });
        expect(deductions.reduce((sum, { points }) => sum + points, 0)).toBe(100 - score);
        expect(deductions.every(({ points }) => points > 0)).toBe(true);
      }
    }
  }
});

test('other possible diagnoses are practice: leaving them out costs nothing, and naming them gives nothing', async () => {
  expect(await play({ plan: { alternativeDiagnoses: [] } })).toMatchObject({ outcome: 'victory', score: 100, deductions: [] });
  expect((await play({ diagnoses: [] })).pointsIn('diagnosis')).toBe(0);
});

test('what was measured or examined counts as if it was asked', async () => {
  const fever = createVirtualPatient(abdominalPain01.hidden);
  await fever.measure('vital.temperature');
  const weakness = createVirtualPatient(weakness01.hidden);
  await weakness.examine('exam.limbStrength');
  for (const [patient, { hidden }, topic] of [[fever, abdominalPain01, 'fever'], [weakness, weakness01, 'neurological']] as const) {
    const { deductions } = await patient.finish(bestPlan);
    const answered = hidden.scoring.filter(({ category, satisfiedByAny }) => category === 'history' && satisfiedByAny.includes(topic)).map(({ description }) => description);
    expect(answered.length).toBeGreaterThan(0);
    expect(deductions.filter(({ description }) => answered.includes(description))).toEqual([]);
  }
});

test('what a doctor would find is told only in the debriefing, and is never scored', async () => {
  const { doctorFindings, met, deductions } = await play();
  expect(doctorFindings?.map(({ examination }) => examination)).toEqual(['doctor.abdomenPalpation', 'doctor.flankPercussion']);
  expect([...met, ...deductions].map(({ description }) => description).join()).not.toMatch(/מישוש|האזנה|הקשה/);
});

test('everything that costs points can be found on the screen, in the words of its button', async () => {
  const offered = new Set<string>(treatmentGroups.flatMap(({ treatments: ids, alsoListed = [] }) => [...ids, ...alsoListed]).map((id) => treatments[id]));
  for (const { id } of [...listCases(), ...listPractice()]) {
    const { deductions } = await createPatient(id)!.finish({ level: 'basicMedic', treatments: [], alternativeDiagnoses: [] });
    for (const { category, reason, description, actions } of deductions) {
      if (category === 'diagnosis' || (reason !== 'missed' && reason !== 'partly')) continue;
      const places = whereToFind(actions);
      expect([id, description, places.length > 0]).toEqual([id, description, true]);
      expect(places.join()).not.toMatch(/undefined|treat\.|exam\.|refer\./);
      for (const place of places.filter((text) => text.startsWith('טיפול') && !text.startsWith('טיפול, הפניה'))) {
        expect([...offered].some((label) => place.endsWith(label))).toBe(true);
      }
    }
  }
});

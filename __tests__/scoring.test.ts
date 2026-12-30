import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import type { ManagementPlan } from '@/engine/scoring';
import { createVirtualPatient } from '@/engine/virtualPatient';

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
    await patient.examine('exam.abdomenPalpation');
  }
  for (const diagnosis of diagnoses) await patient.diagnose(diagnosis);
  const debriefing = await patient.finish({ ...bestPlan, ...plan });
  const pointsIn = (name: string) => debriefing.categories.find(({ category }) => category === name)?.points;
  return { ...debriefing, pointsIn };
}

test('a complete investigation and safe plan score 100', async () => {
  const result = await play();
  expect(result).toMatchObject({ outcome: 'victory', score: 100, missed: [], missedCritical: [], unsafeActions: [] });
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
  expect((await play({ diagnoses: ['בטן חריפה'] })).pointsIn('diagnosis')).toBe(13);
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

test('every name and variant of the diagnosis and differentials is accepted', async () => {
  const { diagnosisTerm, differentialDiagnoses } = abdominalPain01.hidden;
  for (const name of [...diagnosisTerm.names, ...diagnosisTerm.variants]) {
    expect([name, (await play({ diagnoses: [name] })).pointsIn('diagnosis')]).toEqual([name, 20]);
  }
  for (const { names, variants } of differentialDiagnoses) {
    for (const name of [...names, ...variants]) {
      const result = await play({ diagnoses: [name], plan: { alternativeDiagnoses: [name] } });
      expect([name, result.outcome, result.partlyMet.length]).toEqual([name, 'unsolved', 1]);
    }
  }
});

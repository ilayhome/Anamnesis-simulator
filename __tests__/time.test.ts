import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { breathlessness01 } from '@/data/cases/breathlessness01';
import { itching01 } from '@/data/cases/itching01';
import { weakness01 } from '@/data/cases/weakness01';
import { EMPTY_PROGRESS, levelOf, parseProgress, recordResult, totalXp } from '@/engine/progress';
import { createVirtualPatient } from '@/engine/virtualPatient';

const plan = { level: 'basicMedic', treatments: [], disposition: 'refer.immediate', alternativeDiagnoses: [] } as const;
const finish = (patient: ReturnType<typeof createVirtualPatient>) =>
  patient.finish({ ...plan, treatments: [], alternativeDiagnoses: [] });
const management = ({ categories }: Awaited<ReturnType<typeof finish>>) =>
  categories.find(({ category }) => category === 'management')?.points;

test('only understood actions take time', async () => {
  const patient = createVirtualPatient(breathlessness01.hidden);
  await patient.reply('בלה בלה');
  expect((await patient.status()).minutes).toBe(0);
  await patient.reply('יש לך חום?');
  await patient.measure('vital.temperature');
  await patient.examine('exam.pupils');
  expect((await patient.status()).minutes).toBe(4);
});

test('an untreated patient gets worse, and it costs points', async () => {
  const patient = createVirtualPatient(breathlessness01.hidden);
  await patient.wait(18);
  expect(await patient.measure('vital.respiratoryRate')).toEqual({ 'vital.respiratoryRate': '26' });
  await patient.wait(1);
  expect(await patient.status()).toMatchObject({ minutes: 20, condition: 'worse', events: [{ minute: 20 }] });
  expect(await patient.measure('vital.respiratoryRate')).toEqual({ 'vital.respiratoryRate': '32' });
  expect((await patient.reply('איך את מרגישה עכשיו?')).text).toBe(breathlessness01.hidden.progressAnswers.worse);

  const debriefing = await finish(patient);
  expect(debriefing.preventableDeteriorations).toHaveLength(1);
  expect(management(debriefing)).toBe(5);
});

test('timely treatment improves the patient and prevents the deterioration', async () => {
  const patient = createVirtualPatient(itching01.hidden);
  await patient.treat(['treat.epinephrine']);
  await patient.wait(2);
  expect((await patient.status()).condition).toBe('stable');
  await patient.wait(30);
  expect(await patient.status()).toMatchObject({ condition: 'better', events: [{ minute: 5, condition: 'better' }] });
  expect(await patient.measure('vital.bloodPressure')).toEqual({ 'vital.bloodPressure': '112/70' });
  expect((await finish(patient)).preventableDeteriorations).toEqual([]);
});

test('giving the same treatment twice changes nothing', async () => {
  const patient = createVirtualPatient(itching01.hidden);
  await patient.treat(['treat.oxygen']);
  await patient.treat(['treat.oxygen']);
  expect((await patient.status()).minutes).toBe(2);
});

test('hints name critical gaps first, never repeat, and cost points', async () => {
  const patient = createVirtualPatient(itching01.hidden);
  await patient.measure('vital.bloodPressure');
  const hints: string[] = [];
  for (let hint = await patient.hint(); hint; hint = await patient.hint()) hints.push(hint);
  expect(hints[0]).toBe('בירור אלרגיות');
  expect(new Set(hints).size).toBe(hints.length);
  expect(hints.join()).not.toMatch(/אנפילקסיס|אפינפרין|פינוי|לחץ דם/);
  const { hints: count, score, categories } = await finish(patient);
  expect(count).toBe(hints.length);
  expect(score).toBe(Math.max(0, categories.reduce((sum, { points }) => sum + points, 0) - 3 * count));
});

test('running out of time before choosing a referral is a critical miss, not a crash', async () => {
  const patient = createVirtualPatient(itching01.hidden);
  await patient.diagnose('אנפילקסיס');
  const debriefing = await patient.finish({ level: 'basicMedic', treatments: [], alternativeDiagnoses: [] });
  expect(debriefing.outcome).toBe('solvedWithErrors');
  expect(debriefing.missedCritical).toContain('פינוי מיידי');
});

test('XP counts only the best score of each case', () => {
  const first = recordResult(EMPTY_PROGRESS, 'a', { score: 60, outcome: 'victory' });
  const worse = recordResult(first, 'a', { score: 40, outcome: 'unsolved' });
  const other = recordResult(worse, 'b', { score: 95, outcome: 'victory' });
  expect([first, worse, other].map(totalXp)).toEqual([60, 60, 155]);
  expect(other).toMatchObject({ finished: 3, victories: 2 });
  expect([0, 49, 50, 150].map((xp) => levelOf(xp).level)).toEqual([1, 1, 2, 3]);
  expect(levelOf(155)).toEqual({ level: 3, current: 5, needed: 150 });
});

test('damaged saved progress starts from zero', () => {
  expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
  expect(parseProgress({ bestScores: { a: 'x', b: 500 }, finished: -1 })).toEqual({ bestScores: { a: 0, b: 100 }, finished: 0, victories: 0, achievements: [] });
});

test('an examination earns the credit for the questions it answers', async () => {
  const patient = createVirtualPatient(weakness01.hidden);
  await patient.examine('exam.limbStrength');
  const hints: string[] = [];
  for (let hint = await patient.hint(); hint; hint = await patient.hint()) hints.push(hint);
  expect(hints).not.toContain('בירור חולשה, תחושה או דיבור');
  const { categories, deductions } = await finish(patient);
  expect(categories.find(({ category }) => category === 'history')?.points).toBe(5);
  expect(JSON.stringify(deductions)).not.toContain('בירור חולשה, תחושה או דיבור');
  expect(JSON.stringify(deductions)).toContain('בירור תרופות');
});

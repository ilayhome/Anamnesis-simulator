import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { breathlessness01 } from '@/data/cases/breathlessness01';
import { getCase, listCases } from '@/data/caseRepository';
import { examinationIds, vitalIds } from '@/engine/clinicalActions';
import { dispositionIds, treatmentIds } from '@/engine/managementActions';
import { mentionsTerm } from '@/engine/matchTopics';
import { topicIds } from '@/engine/topics';
import { createVirtualPatient } from '@/engine/virtualPatient';

const cases = [abdominalPain01, breathlessness01];

test('every case is listed, without hidden data', () => {
  expect(listCases()).toEqual(cases.map((medicalCase) => medicalCase.public));
});

describe.each(cases.map((medicalCase) => [medicalCase.public.id, medicalCase] as const))('%s', (id, medicalCase) => {
  const { hidden } = medicalCase;
  const { diagnosisTerm, differentialDiagnoses, scoring } = hidden;

  test('public data does not reveal the diagnosis', () => {
    expect(mentionsTerm(JSON.stringify(getCase(id)), diagnosisTerm)).toBe(false);
  });

  test('the patient never names the diagnosis', () => {
    const updated = Object.values(hidden.answersAfterVitals).map(({ text }) => text);
    for (const answer of [...Object.values(hidden.answers), ...updated]) {
      expect([answer, mentionsTerm(answer, diagnosisTerm)]).toEqual([answer, false]);
    }
  });

  test('scoring refers only to actions that exist', () => {
    const known = new Set<string>([...topicIds, ...vitalIds, ...examinationIds, ...treatmentIds, ...dispositionIds]);
    const unknown = scoring
      .filter(({ category }) => category !== 'diagnosis')
      .flatMap(({ satisfiedByAny, partial }) => [...satisfiedByAny, ...(partial?.satisfiedByAny ?? [])])
      .filter((action) => !known.has(action));
    expect(unknown).toEqual([]);
  });

  test('scoring follows the category weights', () => {
    const totals: Record<string, number> = {};
    for (const { category, points } of scoring) totals[category] = (totals[category] ?? 0) + points;
    expect(totals).toEqual({ history: 25, vitals: 15, examination: 15, diagnosis: 20, management: 25 });
  });

  test('scored treatments and referrals are assessed as appropriate', () => {
    const assessments = { ...hidden.treatments, ...hidden.dispositions } as Record<string, { verdict: string }>;
    const scored = scoring.filter(({ category }) => category === 'management').flatMap((item) => item.satisfiedByAny);
    expect(scored.filter((action) => assessments[action].verdict !== 'appropriate')).toEqual([]);
  });

  test('every name and variant of the diagnosis is correct', async () => {
    for (const name of [...diagnosisTerm.names, ...diagnosisTerm.variants]) {
      expect([name, await createVirtualPatient(hidden).diagnose(name)]).toEqual([name, 'correct']);
    }
  });

  test('every differential is recognised, but not as the diagnosis', async () => {
    for (const term of differentialDiagnoses) {
      for (const name of [...term.names, ...term.variants]) {
        const matches = differentialDiagnoses.filter((other) => mentionsTerm(name, other)).length;
        expect([name, matches, await createVirtualPatient(hidden).diagnose(name)]).toEqual([name, 1, 'incorrect']);
      }
    }
  });
});

test('a complete investigation of the breathing case scores 100', async () => {
  const patient = createVirtualPatient(breathlessness01.hidden);
  for (const question of ['מתי זה התחיל?', 'את משתעלת?', 'יש לך מחלות רקע?', 'מה גרם לזה?', 'את אלרגית למשהו?']) {
    await patient.reply(question);
  }
  await patient.measure('vital.oxygenSaturation');
  await patient.measure('vital.respiratoryRate');
  await patient.measure('vital.heartRate');
  await patient.examine('exam.lungAuscultation');
  await patient.examine('exam.general');
  await patient.diagnose('אסטמה');
  const debriefing = await patient.finish({
    level: 'basicMedic',
    treatments: ['treat.inhaler', 'treat.oxygen', 'treat.monitoring', 'treat.rest'],
    disposition: 'refer.immediate',
    alternativeDiagnoses: ['דלקת ריאות', 'תסחיף ריאתי'],
  });
  expect(debriefing).toMatchObject({ outcome: 'victory', score: 100 });
});

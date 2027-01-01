import { createPatient, getCase, listPractice, newParade } from '@/data/caseRepository';
import { buildParadeCase } from '@/data/parade/build';
import { problems } from '@/data/parade/problems';
import { soldiers } from '@/data/parade/soldiers';
import { examinationIds, vitalIds, type ExaminationId, type VitalId } from '@/engine/clinicalActions';
import { dispositionIds, needsConsultation, treatmentIds, type DispositionId, type TreatmentId } from '@/engine/managementActions';
import { matchTopics, mentionsTerm } from '@/engine/matchTopics';
import { parseSoldierId, recordKeyOf } from '@/engine/parade';
import { keywordsOf, topicIds, type TopicId } from '@/engine/topics';
import { createVirtualPatient } from '@/engine/virtualPatient';

const variants = problems.flatMap((problem) =>
  (['male', 'female'] as const)
    .filter((sex) => !problem.sex || problem.sex === sex)
    .map((sex) => {
      const index = soldiers.findIndex((soldier) => soldier.sex === sex);
      const id = `parade-${problem.id}-${index}`;
      return [id, buildParadeCase(id, problem, soldiers[index])] as const;
    }),
);

describe.each(variants)('%s', (id, medicalCase) => {
  const { hidden } = medicalCase;
  const { diagnosisTerm, differentialDiagnoses, scoring } = hidden;

  test('every text is complete', () => {
    expect(JSON.stringify([getCase(id), hidden])).not.toMatch(/\{[^"{}]+[|}]/);
  });

  test('nothing the patient says names the diagnosis', () => {
    const said = [medicalCase.public.openingComplaint, ...Object.values(hidden.answers), ...Object.values(hidden.progressAnswers)];
    expect(said.filter((text) => mentionsTerm(text, diagnosisTerm))).toEqual([]);
  });

  test('scoring uses existing actions and the category weights', () => {
    const known = new Set<string>([...topicIds, ...vitalIds, ...examinationIds, ...treatmentIds, 'treat.analgesia', ...dispositionIds]);
    const totals: Record<string, number> = {};
    for (const { category, points, satisfiedByAny, partial } of scoring) {
      totals[category] = (totals[category] ?? 0) + points;
      if (category !== 'diagnosis') {
        expect([...satisfiedByAny, ...(partial?.satisfiedByAny ?? [])].filter((action) => !known.has(action))).toEqual([]);
      }
    }
    expect(totals).toEqual({ history: 25, vitals: 15, examination: 15, diagnosis: 20, management: 25 });
  });

  test('scored treatments and referrals are assessed as appropriate', () => {
    const assessments = { ...hidden.treatments, ...hidden.dispositions } as Record<string, { verdict: string }>;
    const scored = scoring.filter(({ category }) => category === 'management').flatMap((item) => item.satisfiedByAny);
    expect(scored.filter((action) => assessments[action].verdict !== 'appropriate')).toEqual([]);
  });

  test('every name of the diagnosis and of the differentials is recognised', async () => {
    for (const name of [...diagnosisTerm.names, ...diagnosisTerm.variants]) {
      expect([name, await createVirtualPatient(hidden).diagnose(name)]).toEqual([name, 'correct']);
    }
    for (const term of differentialDiagnoses) {
      for (const name of [...term.names, ...term.variants]) {
        const matches = differentialDiagnoses.filter((other) => mentionsTerm(name, other, differentialDiagnoses)).length;
        expect([name, matches, await createVirtualPatient(hidden).diagnose(name)]).toEqual([name, 1, 'incorrect']);
      }
    }
  });

  test('a complete investigation and treatment scores 100', async () => {
    const patient = createVirtualPatient(hidden);
    const actionsOf = (wanted: string) =>
      scoring.filter(({ category }) => category === wanted).map(({ satisfiedByAny }) => satisfiedByAny[0]);
    for (const topic of actionsOf('history') as TopicId[]) {
      const question = keywordsOf(topic).strong.find((phrase) => matchTopics(phrase)[0] === topic)!;
      await patient.reply(question);
    }
    for (const vital of actionsOf('vitals') as VitalId[]) await patient.measure(vital);
    for (const examination of actionsOf('examination') as ExaminationId[]) await patient.examine(examination);
    await patient.diagnose(diagnosisTerm.names[0]);
    expect((await patient.status()).condition).toBe('stable');
    const management = actionsOf('management');
    // Paracetamol stands for pain relief: no case has a reason against it alone.
    const given = management.filter((action) => action.startsWith('treat.')).map((action) => (action === 'treat.analgesia' ? 'treat.paracetamol' : action)) as TreatmentId[];
    if (given.some((id) => needsConsultation(id, 'basicMedic'))) await patient.consult();
    await patient.treat(given);
    const debriefing = await patient.finish({
      level: 'basicMedic',
      treatments: [],
      disposition: management.at(-1) as DispositionId,
      alternativeDiagnoses: differentialDiagnoses.slice(0, 2).map(({ names }) => names[0]),
    });
    expect(debriefing).toMatchObject({ outcome: 'victory', score: 100, deductions: [], incorrectActions: [] });
  });
});

test('a parade brings different soldiers with different problems, and the next one brings others', () => {
  let previous: string[] = [];
  for (let round = 0; round < 200; round++) {
    const all = newParade(5, previous);
    expect(all).toHaveLength(5);
    // The soldier who returns is tested on his own.
    const parade = all.filter((id) => !soldiers[parseSoldierId(id)!.soldier].returns);
    const keys = parade.map((id) => parseSoldierId(id)!);
    expect(new Set(keys.map(({ problem }) => problem)).size).toBe(parade.length);
    expect(new Set(keys.map(({ soldier }) => soldier)).size).toBe(parade.length);
    for (const id of parade) {
      const required = problems.find(({ id: problem }) => problem === parseSoldierId(id)!.problem)!.sex;
      if (required) expect(getCase(id)?.sex).toBe(required);
    }
    const last = previous.map((id) => parseSoldierId(id)!.problem);
    expect(keys.filter(({ problem }) => last.includes(problem))).toEqual([]);
    previous = parade;
  }
});

test('ids that do not fit are rejected, and scores are kept per problem', () => {
  expect(createPatient('parade-ankle-999')).toBeUndefined();
  expect(createPatient('parade-nothing-1')).toBeUndefined();
  expect(recordKeyOf('parade-ankle-3')).toBe('parade-ankle');
  expect(recordKeyOf('itching-01')).toBe('itching-01');
});

test('a suspected stiff neck can be asked about, and is found only by asking or examining', async () => {
  for (const question of ['יש לך התקשות בעורף?', 'הצוואר שלך תפוס?', 'את מצליחה להוריד את הסנטר לחזה?', 'קשה לך לכופף את הראש?', 'יש קשיון עורף?']) {
    expect([question, matchTopics(question)]).toEqual([question, ['neckStiffness']]);
  }
  const patient = createPatient('parade-fever-0')!;
  expect((await patient.reply('יש לך התקשות בעורף?')).text).toMatch(/העורף תפוס/);
  expect(await patient.diagnose('חשד לקשיון עורף')).toBe('partial');
  expect(await patient.diagnose('חשד לדלקת קרום המוח')).toBe('correct');
});

test('the medical profile follows from what was known before the visit', () => {
  const values = new Set<number>();
  for (const soldier of soldiers) {
    for (const problem of problems) {
      if (problem.sex && problem.sex !== soldier.sex) continue;
      const { hidden } = buildParadeCase('parade-x-0', problem, soldier);
      const { value, reasons } = hidden.medicalProfile!;
      values.add(value);
      expect(value === 97).toBe(reasons.length === 0);
      expect(hidden.answers.medicalProfile).toContain(String(value));
      // Every answer tells the same story, and none of them tells the diagnosis.
      for (const reason of reasons) {
        expect(hidden.answers.medicalProfile).toContain(reason);
        expect(hidden.answers.medicalHistory).toContain(reason);
        expect([problem.id, mentionsTerm(reason, hidden.diagnosisTerm)]).toEqual([problem.id, false]);
      }
      // Combat roles need at least 72.
      if (/^לוחמת?$/.test(soldier.role)) expect(value).toBeGreaterThanOrEqual(72);
    }
  }
  expect([...values].sort()).toEqual([45, 64, 72, 82, 97]);
});

describe('a soldier who comes back', () => {
  const returning = soldiers.findIndex(({ returns }) => returns);
  const visitsIn = (parade: readonly string[]) => parade.filter((id) => parseSoldierId(id)!.soldier === returning);

  test('may come several times, never twice in a row, and sometimes with something real', () => {
    const seen = new Set<number>();
    const last = new Set<string>();
    for (let round = 0; round < 400; round++) {
      for (const count of [3, 5, 7]) {
        const parade = newParade(count, []);
        expect(parade).toHaveLength(count);
        expect(new Set(parade).size).toBe(count);
        const visits = visitsIn(parade);
        seen.add(visits.length);
        const places = visits.map((id) => parade.indexOf(id));
        places.slice(1).forEach((place, i) => expect(place - places[i]).toBeGreaterThan(1));
        expect(visits.map((id) => parseSoldierId(id)!.visit ?? 1)).toEqual(visits.map((_, i) => i + 1));
        for (const id of visits) expect(getCase(id)?.patientName).toBe('שלומי');
        if (visits.length > 1) last.add(parseSoldierId(visits.at(-1)!)!.problem);
      }
      expect(visitsIn(newParade(5, [], true))).toEqual([]);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    expect([...last].sort()).toEqual(['ankle', 'ankleAgain', 'backAgain', 'bellyAgain', 'headWorry', 'twisted']);
  });

  test('nothing is found only after examining, and naming it is accepted', async () => {
    for (const visit of ['', '-2', '-3']) {
      const patient = createPatient(`parade-ankleAgain-${returning}${visit}`)!;
      expect(await patient.diagnose('נקע בקרסול')).toBe('incorrect');
      expect(await patient.diagnose('מתחזה')).toBe('partial');
      expect(await patient.diagnose('אין שבר')).toBe('partial');
      for (const words of ['אין כלום', 'ללא ממצא', 'הכל תקין', 'אין לו כלום']) expect([words, await patient.diagnose(words)]).toEqual([words, 'correct']);
      const result = await patient.finish({ level: 'basicMedic', treatments: [], alternativeDiagnoses: [], disposition: 'refer.none' });
      expect(result.missedCritical).toHaveLength(1);
    }
    // With a real injury, "nothing" is a mistake.
    expect(await createPatient(`parade-ankle-${returning}-2`)!.diagnose('אין כלום')).toBe('incorrect');
  });
});

test('the type belongs to the soldier, is shown only in the parade, and proves nothing', () => {
  const nothing = problems.filter(({ types }) => types);
  expect(nothing).toHaveLength(4);
  const drawn = Array.from({ length: 600 }, () => newParade(5, [])).flat().map((id) => parseSoldierId(id)!);
  for (const [index, { type }] of soldiers.entries()) {
    expect(getCase(`parade-throat-${index}`)?.patientType).toBe(type);
    expect(getCase(`practice-throat-${index}`)?.patientType).toBeUndefined();
  }
  expect(listPractice().filter(({ patientType }) => patientType)).toEqual([]);
  for (const { id, types } of nothing) {
    // Nothing comes only with a fitting soldier, and every such soldier may also have something real.
    const others = drawn.filter(({ problem, soldier }) => problem === id && !soldiers[soldier].returns);
    expect(others.length).toBeGreaterThan(0);
    for (const { soldier } of others) expect(types).toContain(soldiers[soldier].type);
    for (const type of types!) {
      expect(drawn.some(({ problem, soldier }) => soldiers[soldier].type === type && !nothing.some((other) => other.id === problem))).toBe(true);
    }
  }
});

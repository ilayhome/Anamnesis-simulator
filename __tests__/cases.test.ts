import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { armPain01 } from '@/data/cases/armPain01';
import { breathlessness01 } from '@/data/cases/breathlessness01';
import { chestPain01 } from '@/data/cases/chestPain01';
import { dizziness01 } from '@/data/cases/dizziness01';
import { itching01 } from '@/data/cases/itching01';
import { shakiness01 } from '@/data/cases/shakiness01';
import { weakness01 } from '@/data/cases/weakness01';
import { getCase, listCases } from '@/data/caseRepository';
import { examinationIds, vitalIds } from '@/engine/clinicalActions';
import { dispositionIds, treatmentIds } from '@/engine/managementActions';
import { mentionsTerm } from '@/engine/matchTopics';
import { topicIds } from '@/engine/topics';
import { createVirtualPatient } from '@/engine/virtualPatient';

const cases = [
  abdominalPain01,
  shakiness01,
  armPain01,
  breathlessness01,
  chestPain01,
  weakness01,
  dizziness01,
  itching01,
];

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
    const known = new Set<string>([...topicIds, ...vitalIds, ...examinationIds, ...treatmentIds, 'treat.analgesia', ...dispositionIds]);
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
        const matches = differentialDiagnoses.filter((other) => mentionsTerm(name, other, differentialDiagnoses)).length;
        expect([name, matches, await createVirtualPatient(hidden).diagnose(name)]).toEqual([name, 1, 'incorrect']);
      }
    }
  });
});

describe('a complete investigation and timely treatment scores 100', () => {
  const plays = [
    {
      medicalCase: breathlessness01,
      questions: ['מתי זה התחיל?', 'את משתעלת?', 'יש לך מחלות רקע?', 'מה גרם לזה?', 'את אלרגית למשהו?'],
      vitals: ['vital.oxygenSaturation', 'vital.respiratoryRate'],
      exams: ['exam.lungAuscultation', 'exam.general'],
      diagnosis: 'אסטמה',
      treatments: ['treat.inhaler', 'treat.oxygen', 'treat.monitoring', 'treat.rest'],
      disposition: 'refer.immediate',
      alternatives: ['דלקת ריאות', 'תסחיף ריאתי'],
    },
    {
      medicalCase: chestPain01,
      questions: ['מתי זה התחיל?', 'איך הכאב מרגיש?', 'הכאב מקרין?', 'יש לך מחלות רקע?', 'יש לך אלרגיות?'],
      vitals: ['vital.oxygenSaturation', 'vital.bloodPressure'],
      exams: ['exam.general', 'exam.heartAuscultation', 'exam.peripheralPulses'],
      diagnosis: 'התקף לב',
      treatments: ['treat.aspirin', 'treat.rest', 'treat.monitoring'],
      disposition: 'refer.immediate',
      alternatives: ['תסחיף', 'צרבת'],
    },
    {
      medicalCase: shakiness01,
      questions: ['יש לך מחלות רקע?', 'אתה לוקח תרופות?', 'מתי אכלת?', 'מתי זה התחיל?'],
      vitals: ['vital.bloodGlucose', 'vital.heartRate'],
      exams: ['exam.consciousness', 'exam.faceAndSpeech'],
      diagnosis: 'סוכר נמוך',
      treatments: ['treat.oralGlucose', 'treat.monitoring'],
      disposition: 'refer.urgent',
      alternatives: ['שבץ', 'חרדה'],
    },
    {
      medicalCase: itching01,
      questions: ['מתי זה התחיל?', 'אכלת משהו חדש?', 'את אלרגית למשהו?', 'קשה לך לבלוע?'],
      vitals: ['vital.oxygenSaturation', 'vital.bloodPressure'],
      exams: ['exam.throat', 'exam.skin', 'exam.lungAuscultation'],
      diagnosis: 'אנפילקסיס',
      treatments: ['treat.epinephrine', 'treat.oxygen', 'treat.monitoring', 'treat.rest'],
      disposition: 'refer.immediate',
      alternatives: ['אסתמה', 'התקף חרדה'],
    },
    {
      medicalCase: weakness01,
      questions: ['מתי ראו אותך בסדר לאחרונה?', 'יש לך חולשה ביד?', 'את לוקחת תרופות?', 'יש לך מחלות רקע?'],
      vitals: ['vital.bloodGlucose', 'vital.bloodPressure'],
      exams: ['exam.faceAndSpeech', 'exam.limbStrength'],
      diagnosis: 'שבץ',
      treatments: ['treat.nilByMouth', 'treat.monitoring', 'treat.rest'],
      disposition: 'refer.immediate',
      alternatives: ['היפוגליקמיה', 'מיגרנה'],
      condition: 'stable',
    },
    {
      medicalCase: dizziness01,
      questions: ['היית בשמש?', 'מתי זה התחיל?', 'שתית היום?', 'יש לך מחלות רקע?'],
      vitals: ['vital.temperature', 'vital.bloodGlucose', 'vital.heartRate'],
      exams: ['exam.consciousness', 'exam.skin'],
      diagnosis: 'מכת חום',
      treatments: ['treat.cooling', 'treat.monitoring', 'treat.rest'],
      disposition: 'refer.immediate',
      alternatives: ['התייבשות', 'דלקת קרום המוח'],
    },
    {
      medicalCase: armPain01,
      questions: ['איך נפלת?', 'את אלרגית למשהו?', 'את מצליחה להזיז את האצבעות?'],
      vitals: ['vital.heartRate', 'vital.bloodPressure'],
      exams: ['exam.limbInjury', 'exam.peripheralPulses', 'exam.limbStrength'],
      diagnosis: 'שבר ביד',
      treatments: ['treat.immobilization', 'treat.dipyrone', 'treat.monitoring'],
      disposition: 'refer.urgent',
      alternatives: ['נקע', 'פריקה'],
    },
  ] as const;

  test.each(plays.map((play) => [play.medicalCase.public.id, play] as const))('%s', async (_, play) => {
    const patient = createVirtualPatient(play.medicalCase.hidden);
    for (const question of play.questions) await patient.reply(question);
    for (const vital of play.vitals) await patient.measure(vital);
    for (const exam of play.exams) await patient.examine(exam);
    expect(await patient.diagnose(play.diagnosis)).toBe('correct');
    expect((await patient.status()).condition).toBe('stable');
    await patient.treat(play.treatments);
    await patient.wait(10);
    expect((await patient.status()).condition).toBe('condition' in play ? play.condition : 'better');
    const debriefing = await patient.finish({
      level: 'basicMedic',
      treatments: [],
      disposition: play.disposition,
      alternativeDiagnoses: [...play.alternatives],
    });
    expect(debriefing).toMatchObject({ outcome: 'victory', score: 100, deductions: [], preventableDeteriorations: [] });
  });
});

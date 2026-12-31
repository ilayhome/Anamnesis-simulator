import { createPatient, listCases, listPractice } from '@/data/caseRepository';
import { complaintCards, painQuestions } from '@/data/complaintCards';
import { treatments } from '@/engine/managementActions';
import { matchTopics } from '@/engine/matchTopics';
import { detailTopics, topicIds, type TopicId } from '@/engine/topics';

const questions = [...painQuestions, ...complaintCards.flatMap(({ questions: own }) => own)];

test.each(questions.map(({ text, topic }) => [text, topic] as const))('understands %s', (text, topic) => {
  // A patient answers the first two things asked at once.
  expect(matchTopics(text).slice(0, 2)).toContain(topic);
});

test('every patient has an answer to every question on the cards', async () => {
  for (const { id } of [...listCases(), ...listPractice()]) {
    const patient = createPatient(id)!;
    for (const { text } of questions) {
      const reply = await patient.reply(text);
      expect([id, text, reply.topics.length > 0 && !/undefined|\{/.test(reply.text)]).toEqual([id, text, true]);
    }
  }
});

test('asking for a detail also covers its wider topic', async () => {
  const patient = createPatient('practice-knee-0')!;
  expect((await patient.reply('הברך נפוחה?')).topics).toEqual(['swelling', 'location']);
  for (const { parent } of Object.values(detailTopics)) expect(topicIds).toContain<TopicId>(parent);
});

test('the same question gets an answer that fits the case', async () => {
  const ask = async (problem: string, question: string) => (await createPatient(`practice-${problem}-0`)!.reply(question)).text;
  expect(await ask('ankle', 'אפשר לדרוך על הרגל?')).toMatch(/כמה צעדים/);
  expect(await ask('twisted', 'אפשר לדרוך על הרגל?')).toMatch(/לא הצלחתי/);
  expect(await ask('eye', 'יש לך עדשות מגע?')).toMatch(/^לא/);
  expect(await ask('lens', 'יש לך עדשות מגע?')).toMatch(/^כן/);
  expect(await ask('back', 'יש לך שליטה על סוגרים?')).toMatch(/מלאה/);
  expect(await ask('legsNumb', 'יש לך שליטה על סוגרים?')).toMatch(/ברח/);
});

test('a medicine the patient is allergic to harms, and another one helps', async () => {
  const allergic = createPatient('practice-ribs-0')!;
  await allergic.treat(['treat.dipyrone']);
  await allergic.wait(10);
  expect((await allergic.status()).condition).toBe('worse');
  const treated = createPatient('practice-ribs-0')!;
  await treated.treat(['treat.paracetamol']);
  await treated.wait(10);
  expect((await treated.status()).condition).toBe('better');
});

test('a medicine for diarrhoea needs approval, and harms when there is blood', async () => {
  const finish = async (consult: boolean, problem: string) => {
    const patient = createPatient(`practice-${problem}-0`)!;
    if (consult) await patient.consult();
    await patient.treat(['treat.antidiarrheal']);
    return patient.finish({ level: 'basicMedic', treatments: [], alternativeDiagnoses: [], disposition: 'refer.urgent' });
  };
  const label = treatments['treat.antidiarrheal'];
  expect((await finish(false, 'loose')).incorrectActions).toContainEqual(expect.objectContaining({ label, notConsulted: true }));
  expect((await finish(true, 'loose')).incorrectActions.map((action) => action.label)).not.toContain(label);
  expect((await finish(true, 'bloody')).unsafeActions.map((action) => action.label)).toContain(label);
});

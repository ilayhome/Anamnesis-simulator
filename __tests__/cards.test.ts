import { beforeVisitQuestions, formQuestions } from '../__fixtures__/questions';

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

test('effort and rest fit the case', async () => {
  const ask = async (id: string, question: string) => (await createPatient(id)!.reply(question)).text;
  expect(await ask('chest-pain-01', 'האם זה קורה בזמן מאמץ גופני?')).toMatch(/^כן/);
  expect(await ask('chest-pain-01', 'האם זה קורה בזמן מנוחה?')).toMatch(/^כן/);
  expect(await ask('practice-heartburn-0', 'זה קורה במאמץ?')).toMatch(/^לא/);
  expect(await ask('practice-ribs-0', 'זה כואב במנוחה?')).toMatch(/^לא/);
  expect(await ask('practice-shin-0', 'זה כואב במאמץ או במנוחה?')).toMatch(/במאמץ.*במנוחה/);
});

test('what happened before the visit fits the rest of the story', async () => {
  const ask = async (id: string, question: string) => (await createPatient(id)!.reply(question)).text;
  expect(await ask('practice-throat-0', 'לקחת מדדים לפני שהגעת?')).toMatch(/38/);
  expect(await ask('practice-back-0', 'לקחת מדדים לפני שהגעת?')).toMatch(/^לא/);
  expect(await ask('practice-legs-0', 'בוצעה פעילות גופנית לפני?')).toMatch(/מסע/);
  expect(await ask('practice-cold-0', 'בוצעה פעילות גופנית לפני?')).toMatch(/^לא/);
  // Without an answer of its own, this falls back to what the patient took for the pain.
  expect(await ask('practice-throat-0', 'לקחת טיפול תרופתי לפני?')).toMatch(/כדור אחד/);
  expect(await ask('dizziness-01', 'לקחת טיפול תרופתי לפני?')).toMatch(/נזלת/);
  expect(await ask('weakness-01', 'לקחת טיפול תרופתי לפני?')).toMatch(/ששכחתי/);
  expect(await ask('practice-shin-0', 'נבדקת כבר לפני?')).toMatch(/חיכיתי/);
});

test('every patient answers every question of the history form', async () => {
  for (const { id } of [...listCases(), ...listPractice()]) {
    const patient = createPatient(id)!;
    const answers = new Map<TopicId, string>();
    for (const [question, topic] of formQuestions) {
      const { text, topics } = await patient.reply(question);
      expect([id, question, topics.includes(topic) && text.length > 3 && !/undefined|[{}]/.test(text)]).toEqual([id, question, true]);
      answers.set(topic, text);
    }
    // A first name alone is no answer to "full name", and smoking and alcohol are both on the form.
    expect([id, answers.get('fullName')!.split(' ').length > 1 && answers.get('fullName') !== answers.get('name')]).toEqual([id, true]);
    expect([id, answers.get('substances')]).toEqual([id, expect.stringMatching(/עש[ןנ]/)]);
    expect([id, answers.get('substances')]).toEqual([id, expect.stringMatching(/שותה|אלכוהול|שתיתי/)]);
  }
});

test('every patient has a finished answer to every question about what happened before', async () => {
  for (const { id } of [...listCases(), ...listPractice()]) {
    const patient = createPatient(id)!;
    for (const [question] of beforeVisitQuestions) {
      const { text, topics } = await patient.reply(question);
      expect([id, question, topics.length > 0 && !/undefined|[{}]/.test(text)]).toEqual([id, question, true]);
    }
  }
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

import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { getCase, listCases } from '@/data/caseRepository';
import { dispositionIds, treatmentIds } from '@/engine/managementActions';
import { matchTopics } from '@/engine/matchTopics';
import { examinationIds, vitalIds } from '@/engine/clinicalActions';
import { createLocalResponder } from '@/engine/patientResponder';
import { topicIds, type TopicId } from '@/engine/topics';
import { createVirtualPatient } from '@/engine/virtualPatient';

const { answers, answersAfterVitals, scoring, examination } = abdominalPain01.hidden;

describe('matchTopics', () => {
  test.each<[string, TopicId[]]>([
    ['שלום, מה הביא אותך אלינו?', ['chiefComplaint']],
    ['מתי התחיל הכאב?', ['onset']],
    ['איפה כואב לך?', ['location']],
    ['איפה הכאב התחיל?', ['onset']],
    ['מה מחמיר את הכאב?', ['aggravating']],
    ['הכאב מקרין לאנשהו?', ['radiation']],
    ['יש לך אלרגיות לתרופות?', ['allergies']],
    ['אתה לוקח תרופות?', ['medications']],
    ['לקחת משהו לכאב?', ['painkillers']],
    ['היו לך חום והקאות?', ['fever', 'nauseaVomiting']],
    ['כמה כואב מ-1 עד 10?', ['severity']],
    ['עברת ניתוחים?', ['surgeries']],
    ['יש צריבה במתן שתן?', ['urination']],
    ['קיבלת מכה בבטן?', ['injury']],
    ['יש לך קוצר נשימה?', ['chestBreathing']],
    ['היית בחו"ל לאחרונה?', ['exposure']],
    ['אכלת משהו היום?', ['appetite']],
    ['אתה מעשן?', ['substances']],
    ['מתי אכלת לאחרונה?', ['appetite']],
    ['מתי השתנת לאחרונה?', ['urination']],
    ['הכאב השתנה?', ['onset']],
    ['משהו מחמיר את הכאב?', ['aggravating']],
    ['אתה נוטל תרופות באופן קבוע?', ['medications']],
    ['קרה לך דבר כזה בעבר?', ['previousEpisodes']],
    ['יש מחלות במשפחה?', ['familyHistory']],
    ['באיזה צד כואב?', ['location']],
    ['תדרג את הכאב מ-1 ל-10', ['severity']],
    ['היית במגע עם חולים?', ['exposure']],
    ['איך קוראים לך ובן כמה אתה?', ['name', 'age']],
    // Reported from a phone test.
    ['אתה משלשל', ['bowel']],
    ['יש לך שילשולים?', ['bowel']],
    ['כואב במגע', ['touchPain']],
    ['יש אפנדציטיז', ['diagnosisGuess']],
    ['מה אתה מרגיש?', ['chiefComplaint']],
    ['אתה רגיש למשהו?', ['allergies']],
    ['יש לך סחרחורת?', ['generalSymptoms']],
    ['הבטן נפוחה?', ['bloating']],
    ['זה כאב חד או עמום?', ['character']],
    ['הכאב מתגבר?', ['onset']],
    // Standard history questions for digestive complaints.
    ['מה התלונה?', ['chiefComplaint']],
    ['מתי התלונה התחילה?', ['onset']],
    ['כמה זמן היא נמשכת?', ['onset']],
    ['מה גרם לזה?', ['triggers']],
    ['מה משפר את הכאב?', ['relieving']],
    ['מה החמיר את הכאב?', ['aggravating']],
    ['הכאב התקפי או קבוע?', ['character']],
    ['כמה הכאב חמור?', ['severity']],
    ['האם זה האירוע הראשון?', ['previousEpisodes']],
    ['זה קורה אחרי האוכל?', ['triggers']],
    ['עשית פעילות גופנית?', ['triggers']],
    ['היה דם בהקאה?', ['bleeding']],
    ['ההקאה נראתה כמו קפה טחון?', ['nauseaVomiting', 'bleeding']],
    ['הייתה יציאה שחורה?', ['bleeding']],
    ['היה דם?', ['bleeding']],
    ['יש דם בשתן?', ['urination']],
    ['יש לך לחץ דם גבוה?', ['medicalHistory']],
    ['כמה פעמים הקאת?', ['nauseaVomiting']],
    ['יש לך עצירות?', ['bowel']],
    ['מתי הייתה היציאה האחרונה?', ['bowel']],
    ['מה תדירות היציאות?', ['bowel']],
    ['יש לך צרבת?', ['heartburn']],
    ['יש לך יובש בפה?', ['hydration']],
    ['שתית היום?', ['hydration']],
    ['לקחת אקמול?', ['painkillers']],
    ['לקחת אנטיביוטיקה?', ['medications']],
    ['הכאב בלתי נסבל?', ['severity']],
    ['כואב לך ברום הבטן?', ['location']],
    ['מה מצב הרוח במאדים?', []],
    ['', []],
  ])('%s', (question, expected) => {
    expect(matchTopics(question)).toEqual(expected);
  });
});

describe('local responder', () => {
  test('answers only what was asked', async () => {
    const reply = await createLocalResponder((topic) => answers[topic]).reply('איפה כואב?');
    expect(reply).toEqual({ text: answers.location, topics: ['location'] });
  });

  test('reveals at most two topics per question', async () => {
    const reply = await createLocalResponder((topic) => answers[topic]).reply('יש חום, בחילה, שלשול או אלרגיות?');
    expect(reply.topics).toEqual(['fever', 'nauseaVomiting']);
    expect(reply.text).not.toContain(answers.allergies);
  });

  test('reveals nothing for an unclear question', async () => {
    const reply = await createLocalResponder((topic) => answers[topic]).reply('בלה בלה');
    expect(reply.topics).toEqual([]);
    expect(Object.values(answers)).not.toContain(reply.text);
  });
});

describe('virtual patient', () => {
  const patient = createVirtualPatient(abdominalPain01.hidden);

  test('reports vital signs from the case', async () => {
    const values = await Promise.all(vitalIds.map((id) => patient.measure(id)));
    expect(values).toEqual(['98', '122/76', '99', '18', '37.9', '92']);
  });

  test('reports only the requested examination', async () => {
    expect(await patient.examine('exam.pupils')).toBe(examination['exam.pupils']);
  });
});

describe('answers after measuring', () => {
  test('the patient refers to a result only once it was measured', async () => {
    const patient = createVirtualPatient(abdominalPain01.hidden);
    expect((await patient.reply('יש לך חום?')).text).toBe(answers.fever);
    await patient.measure('vital.heartRate');
    expect((await patient.reply('יש לך חום?')).text).toBe(answers.fever);
    await patient.measure('vital.temperature');
    expect((await patient.reply('יש לך חום?')).text).toContain('37.9');
  });
});

describe('diagnosis', () => {
  test.each([
    ['אפנדציטיס', 'correct'],
    ['יש אפנדציטיז', 'correct'],
    ['חשד לדלקת התוספתן', 'correct'],
    ['Appendicitis', 'correct'],
    ['אפנדציט', 'correct'],
    ['אפנדיציט', 'correct'],
    ['אפנדציט/אפנדציטיס', 'correct'],
    ['דלקת בתוספתן', 'correct'],
    ['דלקת חריפה בתוספתן', 'correct'],
    ['התוספתן דלוק', 'correct'],
    ['לא אפנדציט', 'incorrect'],
    ['דלקת במעיים', 'incorrect'],
    ['דלקת בדרכי השתן', 'incorrect'],
    ['בטן חריפה', 'partial'],
    ['גסטרואנטריטיס', 'incorrect'],
    ['דלקת', 'incorrect'],
    ['דלקת ריאות', 'incorrect'],
    ['לא אפנדציטיס', 'incorrect'],
    ['כאב בטן', 'incorrect'],
  ])('%s is %s', async (text, expected) => {
    expect(await createVirtualPatient(abdominalPain01.hidden).diagnose(text)).toBe(expected);
  });
});

describe('case data', () => {
  test('scoring refers only to actions that exist', () => {
    const known = new Set<string>([...topicIds, ...vitalIds, ...examinationIds, ...treatmentIds, ...dispositionIds]);
    const unknown = scoring
      .filter(({ category }) => category !== 'diagnosis')
      .flatMap(({ satisfiedByAny, partial }) => [...satisfiedByAny, ...(partial?.satisfiedByAny ?? [])])
      .filter((id) => !known.has(id));
    expect(unknown).toEqual([]);
  });

  test('screens get no hidden data', () => {
    expect(JSON.stringify([listCases(), getCase('abdominal-pain-01')])).not.toContain('תוספתן');
    expect(listCases()[0]).not.toHaveProperty('hidden');
  });

  test('the patient never names the diagnosis', () => {
    const updated = Object.values(answersAfterVitals).map(({ text }) => text);
    expect([...Object.values(answers), ...updated].join(' ')).not.toMatch(/תוספתן|אפנדי/);
  });

  test('scoring follows the category weights', () => {
    const totals: Record<string, number> = {};
    for (const { category, points } of scoring) totals[category] = (totals[category] ?? 0) + points;
    expect(totals).toEqual({ history: 25, vitals: 15, examination: 15, diagnosis: 20, management: 25 });
  });
});

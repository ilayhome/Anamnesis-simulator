import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { getCase, listCases } from '@/data/caseRepository';
import { matchTopics } from '@/engine/matchTopics';
import { createLocalResponder } from '@/engine/patientResponder';
import type { TopicId } from '@/engine/topics';

const { answers, scoring } = abdominalPain01.hidden;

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
    ['לקחת משהו לכאב?', ['relieving']],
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
    ['מה מצב הרוח במאדים?', []],
    ['', []],
  ])('%s', (question, expected) => {
    expect(matchTopics(question)).toEqual(expected);
  });
});

describe('local responder', () => {
  test('answers only what was asked', async () => {
    const reply = await createLocalResponder(answers).reply('איפה כואב?');
    expect(reply).toEqual({ text: answers.location, topics: ['location'] });
  });

  test('reveals at most two topics per question', async () => {
    const reply = await createLocalResponder(answers).reply('יש חום, בחילה, שלשול או אלרגיות?');
    expect(reply.topics).toEqual(['fever', 'nauseaVomiting']);
    expect(reply.text).not.toContain(answers.allergies);
  });

  test('reveals nothing for an unclear question', async () => {
    const reply = await createLocalResponder(answers).reply('בלה בלה');
    expect(reply.topics).toEqual([]);
    expect(Object.values(answers)).not.toContain(reply.text);
  });
});

describe('case data', () => {
  test('screens get no hidden data', () => {
    expect(JSON.stringify([listCases(), getCase('abdominal-pain-01')])).not.toContain('תוספתן');
    expect(listCases()[0]).not.toHaveProperty('hidden');
  });

  test('the patient never names the diagnosis', () => {
    expect(Object.values(answers).join(' ')).not.toMatch(/תוספתן|אפנדי/);
  });

  test('scoring follows the category weights', () => {
    const totals: Record<string, number> = {};
    for (const { category, points } of scoring) totals[category] = (totals[category] ?? 0) + points;
    expect(totals).toEqual({ history: 25, vitals: 15, examination: 15, diagnosis: 20, management: 25 });
  });
});

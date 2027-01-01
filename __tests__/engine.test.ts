import { beforeVisitQuestions, exertionAndRestQuestions, formQuestions, freeQuestions, reportedQuestions, slangAndTypos, unrelatedQuestions, unseenQuestions } from '../__fixtures__/questions';
import { treatmentGroups, treatmentIds } from '@/engine/managementActions';
import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { matchTopics } from '@/engine/matchTopics';
import { normalizeQuestion } from '@/engine/normalizeQuestion';
import { vitalIds } from '@/engine/clinicalActions';
import { createLocalResponder } from '@/engine/patientResponder';
import type { TopicId } from '@/engine/topics';
import { createVirtualPatient } from '@/engine/virtualPatient';

const { answers, examination } = abdominalPain01.hidden;

describe('matchTopics', () => {
  test.each<[string, TopicId[]]>([
    ['איך השמיעה?', ['ears']],
    ['יש הפרשה?', ['discharge']],
    ['מתי קיבלת חיסון טטנוס?', ['vaccinations']],
    ['יש עוד משהו שמפריע לך?', ['otherComplaints']],
    ['מה הפרופיל הרפואי שלך?', ['medicalProfile']],
    ['אתה מרכיב עדשות מגע?', ['contactLenses']],
    ['האף סתום?', ['nose']],
    ['כואבות לך השיניים?', ['teeth']],
    ['מה צבע השתן?', ['hydration']],
    ['אתה יכול לדרוך על הרגל?', ['weightBearing']],
    ['הכאב מחמיר כשאתה מתכופף?', ['aggravating']],
    ['הכאב מעיר אותך משינה?', ['wakes']],
    ['הברך נפוחה?', ['swelling']],
    ['החלפת נעליים?', ['newGear']],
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
    ['היית בחו"ל לאחרונה?', ['travel']],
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
    ['הכאב התקפי או קבוע?', ['constancy']],
    ['כמה הכאב חמור?', ['severity']],
    ['האם זה האירוע הראשון?', ['previousEpisodes']],
    ['זה קורה אחרי האוכל?', ['triggers']],
    ['עשית פעילות גופנית?', ['physicalActivity']],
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
    // Feminine forms and breathing complaints.
    ['בת כמה את?', ['age']],
    ['את לוקחת תרופות?', ['medications']],
    ['את אלרגית למשהו?', ['allergies']],
    ['את מעשנת?', ['substances']],
    ['מה את מרגישה?', ['chiefComplaint']],
    ['את משתעלת?', ['cough']],
    ['יש לך צפצופים?', ['cough']],
    ['יש ליחה?', ['sputum']],
    ['קשה לך לנשום?', ['chestBreathing']],
    ['יש לחץ בחזה?', ['chestBreathing']],
    ['יש לך משאף?', ['inhaler']],
    ['את בהיריון?', ['pregnancy']],
    ['מתי היה המחזור האחרון?', ['pregnancy']],
    ['יש לך אסטמה?', ['medicalHistory']],
    ['היית ליד חתולים?', ['animals']],
    ['יש נפיחות בפנים?', ['generalSymptoms']],
    ['זה התקף חרדה?', ['diagnosisGuess']],
    ['חסר לך אוויר?', ['chestBreathing']],
    ['מה מזג האוויר?', []],
    ['איך אתה מרגיש עכשיו?', ['progress']],
    ['קשה לך לבלוע?', ['throat']],
    ['אתה מזריק אינסולין?', ['medications']],
    ['יש לך סוכרת?', ['medicalHistory']],
    ['הכאב עובר ליד שמאל?', ['radiation']],
    ['אכלת אגוזים?', ['triggers']],
    ['יש לך גירוד?', ['itch']],
    ['האם היו מקרים דומים לאחרונה', ['previousEpisodes']],
    ['היה לך משהו כזה לאחרונה?', ['previousEpisodes']],
    ['היו מקרים דומים סביבך?', ['exposure']],
    ['מה מצב הרוח במאדים?', []],
    ['', []],
  ])('%s', (question, expected) => {
    expect(matchTopics(question)).toEqual(expected);
  });
});

describe('local responder', () => {
  test('answers only what was asked', async () => {
    const reply = await createLocalResponder((topic) => answers[topic] ?? '').reply('איפה כואב?');
    expect(reply).toEqual({ text: answers.location, topics: ['location'] });
  });

  test('reveals at most four topics per question', async () => {
    const reply = await createLocalResponder((topic) => answers[topic] ?? '').reply('יש חום, בחילה, שלשול, שיעול או אלרגיות?');
    expect(reply.topics).toEqual(['fever', 'nauseaVomiting', 'bowel', 'cough']);
    expect(reply.text).not.toContain(answers.allergies);
  });

  test('reveals nothing for an unclear question', async () => {
    const reply = await createLocalResponder((topic) => answers[topic] ?? '').reply('בלה בלה');
    expect(reply.topics).toEqual([]);
    expect(Object.values(answers)).not.toContain(reply.text);
  });
});

describe('virtual patient', () => {
  const patient = createVirtualPatient(abdominalPain01.hidden);

  test('reports vital signs from the case', async () => {
    const readings = await Promise.all(vitalIds.map((id) => patient.measure(id)));
    const values = vitalIds.map((id, i) => readings[i][id]);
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
    expect((await patient.reply('יש לך חום?')).text).toContain(answers.fever);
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

test('every treatment appears in exactly one group', () => {
  expect(treatmentGroups.flatMap(({ treatments }) => treatments).sort()).toEqual([...treatmentIds].sort());
});

describe('conversation', () => {
  const ask = async (...questions: string[]) => {
    const patient = createVirtualPatient(abdominalPain01.hidden);
    const replies = [];
    for (const question of questions) replies.push(await patient.reply(question));
    return replies;
  };

  test('understands freely worded questions', () => {
    const missed = [...freeQuestions, ...unseenQuestions, ...beforeVisitQuestions].filter(([question, ...accepted]) => !accepted.includes(matchTopics(question)[0]));
    expect(missed).toEqual([]);
  });

  test('tells effort, rest, what helps and what was done before apart', () => {
    const wrong = exertionAndRestQuestions.map(([question, ...expected]) => [question, expected, matchTopics(question)]).filter(([, expected, found]) => `${expected}` !== `${found}`);
    expect(wrong).toEqual([]);
  });

  test('understands what a player reported as not understood', async () => {
    const wrong = reportedQuestions.map(([question, ...accepted]) => [question, accepted, matchTopics(question)] as const).filter(([, accepted, found]) => found.length !== 1 || !accepted.includes(found[0]));
    expect(wrong).toEqual([]);
    // "To the sides?" goes on about what was just discussed.
    const replies = await ask('העורף קשה?', 'לצדדים', 'הכאב עובר למקום אחר?', 'לצדדים?');
    expect(replies.map(({ topics }) => topics)).toEqual([['neckStiffness'], ['neckStiffness'], ['radiation'], ['radiation']]);
  });

  test('understands slang, abbreviations and typing mistakes', () => {
    const missed = [...formQuestions, ...slangAndTypos].filter(([question, ...accepted]) => !matchTopics(question).slice(0, 2).some((topic) => accepted.includes(topic)));
    expect(missed).toEqual([]);
  });

  test('a real word is never taken for a misspelling', () => {
    expect(normalizeQuestion('מה עושים מחר?')).toContain('מחר');
    expect(normalizeQuestion('מח״ר?')).toBe('מחלות רקע');
    expect(normalizeQuestion('appendicitis?')).toBe('appendicitis');
    expect(normalizeQuestion('thpv futc kl?')).toBe('איפה כואב לכ');
  });

  test('does not pretend to understand what is not about the history', () => {
    for (const question of unrelatedQuestions) expect([question, matchTopics(question)]).toEqual([question, []]);
  });

  test.each([
    [['כואב לך?', 'ומתי?'], 'onset'],
    [['הקאת?', 'כמה?'], 'nauseaVomiting'],
    [['איפה כואב לך?', 'וכמה?'], 'severity'],
    [['יש לך חום?', 'ואיפה?'], 'location'],
    [['איפה כואב לך?', 'ובמנוחה?'], 'atRest'],
    [['איפה כואב לך?', 'ובמאמץ?'], 'duringExertion'],
  ])('%j continues the conversation', async (questions, topic) => {
    // A detail also counts as its wider topic, which comes second.
    expect((await ask(...questions)).at(-1)?.topics[0]).toBe(topic);
  });

  test('two questions in one message get both answers', () => {
    expect(matchTopics('מתי זה התחיל ואיפה כואב לך?')).toEqual(['onset', 'location']);
    expect(matchTopics('היי, יש לך חום?')).toEqual(['fever']);
  });

  test('an unsure patient asks what was meant, reveals nothing, and answers only after yes', async () => {
    const [unsure, answer] = await ask('איזה סרט ראית?', 'כן');
    expect(unsure).toEqual({ text: expect.stringContaining('דימום'), topics: [] });
    expect(answer).toEqual({ text: answers.bleeding, topics: ['bleeding'] });
    expect((await ask('איזה סרט ראית?', 'לא'))[1].topics).toEqual([]);
    // Without such a question, "yes" means nothing.
    expect((await ask('כן'))[0].topics).toEqual([]);
  });
});

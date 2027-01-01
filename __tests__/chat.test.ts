import { beforeVisitQuestions, formQuestions, freeQuestions, slangAndTypos, unrelatedQuestions, unseenQuestions } from '@/../__fixtures__/questions';
import { createPatient, listCases } from '@/data/caseRepository';
import { readMessage } from '@/engine/chatActions';
import { readQuestions } from '@/engine/matchTopics';
import { createLocalResponder } from '@/engine/patientResponder';
import { questionExamples } from '@/engine/questionExamples';
import { topicIds, type TopicId } from '@/engine/topics';

describe('actions written in the chat', () => {
  test.each([
    ['אני מודד לך חום', 'vital.temperature'],
    ['אני מודדת לך לחץ דם ודופק', 'vital.bloodPressure vital.heartRate'],
    ['אני מודד לך חום, דופק ולחץ דם', 'vital.temperature vital.heartRate vital.bloodPressure'],
    ['בוא נמדוד לך סטורציה', 'vital.oxygenSaturation'],
    ['אפשר למדוד לך סאטה?', 'vital.oxygenSaturation'],
    ['מודד לך סוכר', 'vital.bloodGlucose'],
    ['אני רוצה לבדוק לך את הגרון', 'exam.throat'],
    ['תפתח את הפה', 'exam.throat'],
    ['תראי לי את הרגל', 'exam.limbInjury'],
    ['אני מסתכל לך על הבטן', 'exam.abdomenInspection'],
    ['אבדוק קשיון עורף', 'exam.neckStiffness'],
    ['אני בודקת לך את האישונים', 'exam.pupils'],
    ['אני ממשש לך את הדופק', 'vital.heartRate'],
    ['אל תדאג, אני מודד לך חום', 'vital.temperature'],
  ])('%s', (message, expected) => {
    const read = readMessage(message);
    expect(read.actions.join(' ')).toBe(expected);
    expect(read.question).toBe('');
  });

  test('a question in the same message is still asked', () => {
    const { actions, question } = readMessage('אני מודד לך חום. מתי זה התחיל?');
    expect(actions).toEqual(['vital.temperature']);
    expect(readQuestions(question).topics).toEqual(['onset']);
  });

  test("the doctor's examinations are not done, and an unclear one is not guessed", () => {
    for (const message of ['אני מאזין לך לריאות', 'אני ממשש לך את הבטן', 'אני בודק לך את הלב']) {
      expect([message, readMessage(message)]).toEqual([message, { actions: [], question: '', doctorOnly: true, unspecified: false }]);
    }
    expect(readMessage('אני לוקח לך מדדים')).toMatchObject({ actions: [], unspecified: true });
  });

  test('a question is never taken for an action', () => {
    const questions = [
      ...[...beforeVisitQuestions, ...formQuestions, ...freeQuestions, ...slangAndTypos, ...unseenQuestions].map(([question]) => question),
      ...unrelatedQuestions,
      ...topicIds.flatMap((topic) => questionExamples[topic].examples),
      'מדדת חום?', 'את מודדת חום בבית?', 'אתה מודד לחץ דם?', 'אני לא מודד לך חום', 'לקחת משהו לחום?', 'אני רוצה לבדוק אם היה לך חום',
    ];
    const taken = questions.filter((question) => {
      const { actions, doctorOnly, unspecified } = readMessage(question);
      return actions.length > 0 || doctorOnly || unspecified;
    });
    expect(taken).toEqual([]);
  });
});

describe('several questions in one message', () => {
  const ask = () => createLocalResponder((topic) => `<${topic}>`);

  test.each([
    ['מתי זה התחיל, איפה כואב ויש לך חום?', 'onset location fever'],
    ['יש לך אלרגיות? אתה לוקח תרופות? עברת ניתוחים?', 'allergies medications surgeries'],
    ['יש לך חום, הקאות, שלשול או פריחה?', 'fever nauseaVomiting bowel generalSymptoms'],
    ['לא שאלתי על החום, שאלתי על האלרגיות', 'allergies'],
  ])('%s', async (message, expected) => {
    expect((await ask().reply(message)).topics.join(' ')).toBe(expected);
  });

  test('what is left of a long message is answered on request', async () => {
    const patient = ask();
    const first = await patient.reply('מתי זה התחיל? איפה כואב? יש לך חום? יש לך אלרגיות? עברת ניתוחים?');
    expect(first.topics).toEqual(['onset', 'location', 'fever', 'allergies']);
    expect(first.text).toContain('להמשיך לשאר?');
    expect((await patient.reply('כן')).topics).toEqual(['surgeries']);
  });

  test('tells which question was not understood', async () => {
    const reply = await ask().reply('מתי זה התחיל? איפה כואב? מה עם הגלגמשים?');
    expect(reply.topics).toEqual(['onset', 'location']);
    expect(reply.text).toContain('הגלגמשים');
  });

  test('a long message takes more time', async () => {
    const patient = createPatient(listCases()[0].id)!;
    await patient.reply('מתי זה התחיל? איפה כואב? יש לך אלרגיות?');
    expect((await patient.status()).minutes).toBe(2);
  });
});

describe('the conversation goes on', () => {
  test.each<[string, string, TopicId]>([
    ['היה לך את זה בעבר?', 'מתי?', 'previousEpisodes'],
    ['אתה לוקח תרופות?', 'כמה פעמים?', 'medications'],
    ['איפה כואב?', 'ומתי?', 'onset'],
    ['איפה כואב?', 'ולאן?', 'radiation'],
    ['איפה כואב?', 'כל הזמן?', 'constancy'],
    ['יש לך חום?', 'ועוד משהו?', 'otherComplaints'],
  ])('%s %s', async (first, next, expected) => {
    const patient = createLocalResponder((topic) => topic);
    await patient.reply(first);
    expect((await patient.reply(next)).topics).toEqual([expected]);
  });

  test('a repeated question gets the same answer, and says so', async () => {
    const patient = createLocalResponder((topic) => `<${topic}>`);
    expect((await patient.reply('איפה כואב?')).repeated).toBeUndefined();
    const again = await patient.reply('איפה הכאב?');
    expect(again).toMatchObject({ repeated: true, topics: ['location'] });
    expect(again.text).toContain('<location>');
  });
});

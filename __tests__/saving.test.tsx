import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Share } from 'react-native';

import { itching01 } from '@/data/cases/itching01';
import { withAchievements } from '@/engine/achievements';
import { replay } from '@/engine/actionLog';
import { EMPTY_PROGRESS } from '@/engine/progress';
import { createVirtualPatient } from '@/engine/virtualPatient';
import { restoreSessions } from '@/state/savedSessions';
import { he } from '@/i18n/he';

/** One press only asks for another. */
async function skipAnimation() {
  await fireEvent.press(await screen.findByText(he.simulation.skipAnimation));
  await fireEvent.press(screen.getByText(he.simulation.skipAgain));
}

const t = he.simulation;
const open = (caseId: string) => renderRouter('./src/app', { initialUrl: `/simulation/${caseId}` });
const readSaved = async (key: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');

async function ask(question: string) {
  await fireEvent.changeText(await screen.findByPlaceholderText(t.inputPlaceholder), question);
  await fireEvent.press(screen.getByLabelText(t.send));
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

test('replaying the log rebuilds the same patient', async () => {
  const patient = createVirtualPatient(itching01.hidden);
  const log = [
    { method: 'reply', argument: 'את אלרגית למשהו?' },
    { method: 'measure', argument: 'vital.bloodPressure' },
    { method: 'treat', argument: ['treat.epinephrine'] },
    { method: 'wait', argument: 5 },
    { method: 'hint' },
    { method: 'diagnose', argument: 'אסתמה' },
  ] as const;
  await replay(patient, JSON.parse(JSON.stringify(log)));
  expect(await patient.status()).toMatchObject({ minutes: 9, condition: 'better' });
  const debriefing = await patient.finish({ level: 'basicMedic', treatments: [], alternativeDiagnoses: [], disposition: 'refer.immediate' });
  expect(debriefing).toMatchObject({ hints: 1, wrongDiagnoses: 1 });
  await expect(replay(patient, [{ method: 'finish' as never }])).rejects.toThrow();
});

test('a started case continues after the app closes, and is removed once finished', async () => {
  const first = await open('itching-01');
  await ask('את אלרגית למשהו?');
  await fireEvent.press(screen.getByRole('tab', { name: t.vitals }));
  await fireEvent.press(screen.getByLabelText(/^לחץ דם/));
  await skipAnimation();
  const saved = await AsyncStorage.getItem('sessions.v1');
  expect(saved).toContain('itching-01');
  expect(saved).not.toContain('אנפילקסיס');
  await first.unmount();

  await renderRouter('./src/app', { initialUrl: '/cases' });
  expect(await screen.findByText(he.cases.inProgress(2))).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(/פתיחת המקרה של שירה/));
  expect(await screen.findByText(/^לא אובחנתי אף פעם/)).toBeTruthy();
  // The rebuilt patient keeps counting from the same minute.
  await ask('מתי זה התחיל?');
  expect(await screen.findByText(new RegExp(`· ${t.minute(3)}$`))).toBeTruthy();

  await fireEvent.press(screen.getByRole('tab', { name: t.diagnosis }));
  await fireEvent.changeText(screen.getByPlaceholderText(t.diagnosisPlaceholder), 'אנפילקסיס');
  await fireEvent.press(screen.getByText(t.submitDiagnosis));
  await screen.findByText(t.diagnosisResult.correct);
  await fireEvent.press(screen.getByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByLabelText('פינוי מיידי באמבולנס'));
  await fireEvent.press(screen.getByText(t.finish));

  expect(await screen.findByText(he.achievements.names.firstCase)).toBeTruthy();
  expect((await readSaved('sessions.v1')).sessions).toEqual({});
  expect((await readSaved('progress.v1')).achievements).toEqual(['firstCase']);

  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
  await fireEvent.press(screen.getByText(he.share.button));
  const { message } = share.mock.calls[0][0] as { message: string };
  expect(message).toContain('שירה');
  expect(message).toContain('לא בוצע: אפינפרין');
  expect(message).toContain(he.disclaimer);
  expect(message).not.toMatch(/undefined|NaN/);
});

test('a timed case that was closed continues with the time that was left', async () => {
  await AsyncStorage.setItem(
    'sessions.v1',
    JSON.stringify({
      sessions: {
        'itching-01': {
          mode: 'timed',
          remainingMs: 90_000,
          log: [{ method: 'wait', argument: 5 }],
          status: { minutes: 5, condition: 'stable', events: [] },
        },
        'removed-case': { log: [], messages: [] },
        'chest-pain-01': { log: [{ method: 'nonsense' }], messages: [] },
      },
    }),
  );
  await open('itching-01');
  expect(await screen.findByLabelText(/^נותרו 1:(30|2\d)/)).toBeTruthy();
  const { sessions } = await readSaved('sessions.v1');
  expect(Object.keys(sessions)).toEqual(['itching-01']);
});

test('damaged saved cases do not stop the app', async () => {
  await AsyncStorage.setItem('sessions.v1', '{"sessions":{"itching-01":null},"trainingLevel":7}');
  await open('itching-01');
  expect(await screen.findByText(itching01.public.openingComplaint)).toBeTruthy();
});

test('the patient record shows only what was discovered', async () => {
  await open('itching-01');
  await ask('את אלרגית למשהו?');
  await ask('בלה בלה');
  await fireEvent.press(await screen.findByLabelText(t.record));
  expect(screen).toHavePathname('/record/itching-01');
  expect(screen.getByText('את אלרגית למשהו?')).toBeTruthy();
  expect(screen.queryByText('בלה בלה')).toBeNull();
  expect(screen.queryByText(he.record.vitals)).toBeNull();
});

test('questions that were not understood are listed and shared only on request', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
  const game = await open('itching-01');
  await ask('מה מזג האוויר?');
  await ask('מה מזג האוויר?');
  await ask('את אלרגית למשהו?');
  expect(share).not.toHaveBeenCalled();
  await game.unmount();

  await renderRouter('./src/app', { initialUrl: '/questions' });
  expect(await screen.findAllByText('מה מזג האוויר?')).toHaveLength(1);
  expect(screen.queryByText('את אלרגית למשהו?')).toBeNull();
  await fireEvent.press(screen.getByText(he.unclear.share));
  expect(share).toHaveBeenCalledWith({ message: `${he.unclear.title}\nמה מזג האוויר?` });
  await fireEvent.press(screen.getByText(he.unclear.clear));
  await fireEvent.press(screen.getByText(t.confirm));
  expect(screen.getByText(he.unclear.empty)).toBeTruthy();
});

test('questions that an update taught the patients leave the list', async () => {
  await AsyncStorage.setItem('unclearQuestions.v1', JSON.stringify(['מה מזג האוויר?', 'איך הפצעים נראים']));
  await renderRouter('./src/app', { initialUrl: '/questions' });
  expect(await screen.findByText('מה מזג האוויר?')).toBeTruthy();
  expect(screen.queryByText('איך הפצעים נראים')).toBeNull();
});

test('the guide leads a new player, and can be closed', async () => {
  await open('itching-01');
  expect(await screen.findByText(he.tutorial.steps.ask)).toBeTruthy();
  await ask('מתי זה התחיל?');
  expect(await screen.findByText(he.tutorial.steps.measure)).toBeTruthy();
  await fireEvent.press(screen.getByText(he.tutorial.goTo(t.vitals)));
  expect(screen.getByRole('tab', { name: t.vitals })).toBeSelected();
  await fireEvent.press(screen.getByLabelText(he.tutorial.close));
  expect(screen.queryByText(he.tutorial.steps.measure)).toBeNull();
  expect((await readSaved('settings.v1')).tutorial).toBe(false);
});

test('an existing player is not shown the guide', async () => {
  await AsyncStorage.setItem('progress.v1', JSON.stringify({ bestScores: { 'itching-01': 100 }, finished: 1, victories: 1 }));
  await open('itching-01');
  expect(await screen.findByText(itching01.public.openingComplaint)).toBeTruthy();
  expect(screen.queryByText(he.tutorial.steps.ask)).toBeNull();
});

test('achievements follow their rules', () => {
  const clean = { outcome: 'victory', hints: 0, wrongDiagnoses: 0, incorrectActions: [], preventableDeteriorations: [] } as const;
  const progress = { ...EMPTY_PROGRESS, bestScores: { a: 100, b: 70 }, finished: 2, victories: 1 };
  const earned = (finished?: Parameters<typeof withAchievements>[2]) => withAchievements(progress, 2, finished).achievements;
  expect(earned()).toEqual(['firstCase', 'firstVictory', 'perfectScore', 'allCases']);
  const won = { debriefing: { ...clean, incorrectActions: [], preventableDeteriorations: [] }, timed: true };
  expect(earned(won)).toEqual(['firstCase', 'firstVictory', 'noHints', 'noMistakes', 'timedVictory', 'perfectScore', 'allCases']);
  expect(earned({ ...won, debriefing: { ...won.debriefing, hints: 1, wrongDiagnoses: 1 }, timed: false })).not.toContain('noHints');
});

test('only the medic level is offered, also to a player who saved another one', async () => {
  await AsyncStorage.setItem('sessions.v1', '{"sessions":{},"trainingLevel":"physician"}');
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: he.simulation.treatment }));
  expect(screen.queryByText(he.simulation.trainingLevel)).toBeNull();
  expect(screen.getByText(he.simulation.scopeOf('חובש'))).toBeTruthy();
  expect(JSON.parse((await AsyncStorage.getItem('sessions.v1'))!).trainingLevel).toBe('basicMedic');
});

test('a case saved when pain relief was one treatment still opens', async () => {
  await AsyncStorage.setItem('sessions.v1', JSON.stringify({
    trainingLevel: 'basicMedic',
    sessions: { 'practice-ankle-0': { treatments: ['treat.analgesia'], log: [{ method: 'treat', argument: ['treat.analgesia'] }] } },
  }));
  const { sessions } = await restoreSessions();
  expect(sessions['practice-ankle-0']).toMatchObject({ treatments: ['treat.paracetamol'], status: { minutes: 2 } });
});

test('a saved case in which a removed medicine was given can still be finished', async () => {
  const given = ['treat.ibuprofen', 'treat.paracetamol'];
  await AsyncStorage.setItem('sessions.v1', JSON.stringify({
    trainingLevel: 'basicMedic',
    sessions: { 'practice-ankle-0': { treatments: given, log: [{ method: 'treat', argument: given }] } },
  }));
  const { sessions, patients } = await restoreSessions();
  expect(sessions['practice-ankle-0'].treatments).toEqual(['treat.paracetamol']);
  const debrief = await patients['practice-ankle-0'].finish({ level: 'basicMedic', treatments: [], alternativeDiagnoses: [], disposition: 'refer.routine' });
  expect(debrief.score).toBeGreaterThanOrEqual(0);
});

test('a saved case in which a removed examination was done still opens', async () => {
  await AsyncStorage.setItem('sessions.v1', JSON.stringify({
    trainingLevel: 'basicMedic',
    sessions: {
      'practice-chest-0': {
        examinations: { 'exam.lungAuscultation': 'x', 'exam.general': 'y' },
        log: [{ method: 'examine', argument: 'exam.lungAuscultation' }, { method: 'examine', argument: 'exam.general' }],
      },
    },
  }));
  const { sessions } = await restoreSessions();
  expect(sessions['practice-chest-0']).toMatchObject({ examinations: { 'exam.general': 'y' }, status: { minutes: 2 } });
  expect(Object.keys(sessions['practice-chest-0'].examinations)).toHaveLength(1);
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { doctorExaminations, examinations } from '@/engine/clinicalActions';
import { dispositions, treatments } from '@/engine/managementActions';
import { EMPTY_PROGRESS } from '@/engine/progress';
import { he } from '@/i18n/he';
import { playSound } from '@/services/feedback';

/** One press only asks for another. */
async function skipAnimation() {
  await fireEvent.press(await screen.findByText(he.simulation.skipAnimation));
  await fireEvent.press(screen.getByText(he.simulation.skipAgain));
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

const answer = 'עכשיו זה בעיקר למטה בצד ימין של הבטן.';

test('player goes from the menu to a case, asks, and restarts', async () => {
  await renderRouter('./src/app');
  expect(screen.getByText(he.disclaimer)).toBeTruthy();

  await fireEvent.press(screen.getByText(he.menu.start));
  expect(screen).toHavePathname('/cases');
  expect(screen.getAllByText(he.review.draft)).toHaveLength(8);

  await fireEvent.press(screen.getByLabelText(/פתיחת המקרה של נועם/));
  expect(screen).toHavePathname('/simulation/abdominal-pain-01');
  expect(screen.queryByText(answer)).toBeNull();

  await fireEvent.changeText(screen.getByPlaceholderText(he.simulation.inputPlaceholder), 'איפה כואב?');
  await fireEvent.press(screen.getByLabelText(he.simulation.send));
  expect(await screen.findByText(answer)).toBeTruthy();

  await fireEvent.press(screen.getByLabelText(he.simulation.restart));
  await fireEvent.press(screen.getByText(he.simulation.confirm));
  expect(screen.queryByText(answer)).toBeNull();
});

test('measurements and findings appear only after the action, and survive switching', async () => {
  const finding = 'אישונים שווים ומגיבים לאור.';
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });

  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.vitals }));
  expect(screen.queryByText('122/76')).toBeNull();
  await fireEvent.press(screen.getByLabelText(/^לחץ דם/));
  expect(screen.queryByText('122/76')).toBeNull();
  await skipAnimation();
  expect(await screen.findByText('122/76')).toBeTruthy();
  expect(screen.queryByText('37.9')).toBeNull();

  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.examination }));
  expect(screen.queryByText(finding)).toBeNull();
  expect(screen.queryByText('אישונים')).toBeNull();
  await fireEvent.press(screen.getAllByLabelText(he.simulation.region.head)[0]);
  await fireEvent.press(screen.getByText('אישונים'));
  expect(screen.queryByText(finding)).toBeNull();
  await skipAnimation();
  expect(await screen.findByText(finding)).toBeTruthy();

  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.vitals }));
  expect(screen.getByText('122/76')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText(he.simulation.restart));
  await fireEvent.press(screen.getByText(he.simulation.confirm));
  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.vitals }));
  expect(screen.queryByText('122/76')).toBeNull();
});

test('diagnosis, then treatment, then a scored debriefing', async () => {
  const t = he.simulation;
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });

  await fireEvent.press(screen.getByRole('tab', { name: t.treatment }));
  expect(screen.getByText(t.finishNeedsDiagnosis)).toBeTruthy();

  await fireEvent.press(screen.getByRole('tab', { name: t.diagnosis }));
  await fireEvent.changeText(screen.getByPlaceholderText(t.diagnosisPlaceholder), 'גסטרו');
  await fireEvent.press(screen.getByText(t.submitDiagnosis));
  expect(await screen.findByText(t.diagnosisResult.incorrect)).toBeTruthy();
  await fireEvent.changeText(screen.getByPlaceholderText(t.diagnosisPlaceholder), 'אפנדציטיס');
  await fireEvent.press(screen.getByText(t.submitDiagnosis));
  expect(await screen.findByText(t.diagnosisResult.correct)).toBeTruthy();

  await fireEvent.press(screen.getByText(t.toTreatment));
  expect(screen.getByText(t.finishNeedsDisposition)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(treatments['treat.nilByMouth']));
  await fireEvent.press(screen.getByLabelText(dispositions['refer.urgent']));
  await fireEvent.press(screen.getByText(t.finish));

  // Diagnosis 20 - 2, management 15 + 5; no history or examination, so no victory.
  expect(await screen.findByLabelText('38')).toBeTruthy();
  expect(screen.getByText(he.debriefing.deductions)).toBeTruthy();
  expect(screen.getByText(he.debriefing.doctorFindings)).toBeTruthy();
  expect(screen.getByText(he.debriefing.outcome.solvedWithErrors)).toBeTruthy();
  expect(screen).toHavePathname('/simulation/abdominal-pain-01');

  await fireEvent.press(screen.getByText(he.debriefing.playAgain));
  expect(screen.getByPlaceholderText(t.inputPlaceholder)).toBeTruthy();
});

test('the pulse oximeter shows and records both saturation and heart rate', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/breathlessness-01' });
  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.vitals }));
  await fireEvent.press(screen.getByLabelText(/^סטורציה/));
  expect(await screen.findByLabelText(/^מודדים סטורציה/)).toBeTruthy();
  expect(screen.queryByLabelText(/^סטורציה: 91/)).toBeNull();
  await skipAnimation();
  expect(await screen.findByLabelText(/^סטורציה: 91/)).toBeTruthy();
  expect(screen.getByLabelText(/^דופק: 112/)).toBeTruthy();
  expect(screen.queryByLabelText(/^לחץ דם: /)).toBeNull();
});

test('examinations that only a doctor does are not offered', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/breathlessness-01' });
  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.examination }));
  await fireEvent.press(screen.getByRole('radio', { name: he.simulation.examinationList }));
  expect(screen.getByText(examinations['exam.general'].label)).toBeTruthy();
  for (const label of Object.values(doctorExaminations)) expect(screen.queryByText(label)).toBeNull();
});

test('an unknown case shows a message instead of crashing', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/nope' });
  expect(screen.getByText(he.simulation.notFound)).toBeTruthy();
});

test('treatment given in time improves the patient, and vital signs can be measured again', async () => {
  const t = he.simulation;
  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.vitals }));
  await fireEvent.press(screen.getByLabelText(/^לחץ דם/));
  await skipAnimation();
  expect(await screen.findByLabelText(/^לחץ דם: 92\/56/)).toBeTruthy();

  await fireEvent.press(screen.getByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByLabelText(treatments['treat.epinephrine']));
  await fireEvent.press(screen.getByText(t.giveTreatments));
  const given = await screen.findByLabelText(`${treatments['treat.epinephrine']}, ${t.given}`);
  expect(given).toBeDisabled();
  await fireEvent.press(screen.getByText(t.wait(5)));
  expect(await screen.findByText(/^שירה נושמת בקלות/)).toBeTruthy();
  expect(playSound).toHaveBeenCalledWith('better');

  await fireEvent.press(screen.getByRole('tab', { name: t.vitals }));
  // The old reading stays until the player measures again.
  await fireEvent.press(screen.getByLabelText(/^לחץ דם: 92\/56/));
  await skipAnimation();
  expect(await screen.findByLabelText(/^לחץ דם: 112\/70/)).toBeTruthy();
});

test('a hint is offered in regular mode', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByText(he.simulation.hint));
  expect(await screen.findByText(he.simulation.hintText('בירור אלרגיות'))).toBeTruthy();
});

test('timed mode has no hints, ends by itself, and saves the result once', async () => {
  await renderRouter('./src/app', { initialUrl: '/cases' });
  await fireEvent.press(await screen.findByRole('radio', { name: he.cases.mode.timed }));
  await fireEvent.press(screen.getByLabelText(/פתיחת המקרה של שירה/));
  expect(await screen.findByRole('timer')).toBeTruthy();
  expect(screen.queryByText(he.simulation.hint)).toBeNull();

  const now = Date.now();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(now + 7 * 60 * 1000);
  await act(async () => {
    if (jest.isMockFunction(setTimeout) || 'clock' in setTimeout) jest.advanceTimersByTime(1100);
    else await new Promise((resolve) => setTimeout(resolve, 1100));
  });
  clock.mockRestore();
  expect(await screen.findByText(he.debriefing.timedOut)).toBeTruthy();
  const saved = JSON.parse((await AsyncStorage.getItem('progress.v1')) ?? 'null');
  expect(saved).toMatchObject({ finished: 1, victories: 0, bestScores: { 'itching-01': 0 } });
});

test('saved records and settings are loaded, and can be changed', async () => {
  await AsyncStorage.setItem('progress.v1', JSON.stringify({ bestScores: { 'abdominal-pain-01': 80 }, finished: 2, victories: 1 }));
  await AsyncStorage.setItem('settings.v1', JSON.stringify({ sound: false }));
  await renderRouter('./src/app');
  expect(await screen.findByText(he.progress.level(2))).toBeTruthy();
  await fireEvent.press(screen.getByText(he.menu.statistics));
  expect(screen).toHavePathname('/statistics');
  expect(screen.getAllByText('80').length).toBeGreaterThan(0);

  await fireEvent.press(screen.getByLabelText('חזרה'));
  await fireEvent.press(screen.getByText(he.menu.settings));
  const sound = screen.getByLabelText(he.settings.sound);
  expect(sound.props.value).toBe(false);
  await fireEvent(sound, 'valueChange', true);
  expect(JSON.parse((await AsyncStorage.getItem('settings.v1')) ?? '')).toEqual({ sound: true, vibration: true, tutorial: false });

  await fireEvent.press(screen.getByText(he.settings.reset));
  await fireEvent.press(screen.getByText(he.simulation.confirm));
  expect(JSON.parse((await AsyncStorage.getItem('progress.v1')) ?? '')).toEqual(EMPTY_PROGRESS);
});


test('a measurement written in the chat is done there, and nothing else is revealed', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await fireEvent.changeText(screen.getByPlaceholderText(he.simulation.inputPlaceholder), 'אני מודד לך לחץ דם. איפה כואב? יש לך אלרגיות?');
  await fireEvent.press(screen.getByLabelText(he.simulation.send));
  expect(await screen.findByText(/^לחץ דם: 122\/76/)).toBeTruthy();
  expect(await screen.findByText(new RegExp(`^${answer}.*פניצילין`))).toBeTruthy();
  // The known information shows only the part about allergies.
  expect(screen.getByText(/^אלרגיות: .*פניצילין/)).not.toHaveTextContent(new RegExp(answer));
  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.vitals }));
  expect(screen.getByText('122/76')).toBeTruthy();
  expect(screen.queryByText('37.9')).toBeNull();
});

test("the medic's computer opens the visit note", async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await fireEvent.press(await screen.findByLabelText(he.simulation.openNote));
  expect(screen).toHavePathname('/note/abdominal-pain-01');
});

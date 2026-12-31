import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { getCase, listPractice } from '@/data/caseRepository';
import { triageScenarios } from '@/data/triage';
import { evaluateOutbreak, outbreakSteps } from '@/engine/parade';
import { TRIAGE_ROUND } from '@/engine/triage';
import { dispositions } from '@/engine/managementActions';
import { he } from '@/i18n/he';

const t = he.simulation;
const readSaved = async (key: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('settings.v1', '{"tutorial":false}');
});

async function finishCase() {
  await fireEvent.press(await screen.findByRole('tab', { name: t.diagnosis }));
  await fireEvent.changeText(screen.getByPlaceholderText(t.diagnosisPlaceholder), 'וירוס');
  await fireEvent.press(screen.getByText(t.submitDiagnosis));
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByLabelText(dispositions['refer.urgent']));
  await fireEvent.press(screen.getByText(t.finishUnsolved));
}

test('a subject shows its extended cases and common problems, which are played like any case', async () => {
  await renderRouter('./src/app', { initialUrl: '/cases' });
  await fireEvent.press(await screen.findByRole('radio', { name: he.cases.subject.urinary }));
  expect(screen.queryByText(he.cases.extended)).toBeNull();
  const expected = listPractice().filter(({ subject }) => subject === 'urinary');
  expect(screen.getAllByText(he.review.draft)).toHaveLength(expected.length);

  await fireEvent.press(screen.getByLabelText(new RegExp(he.cases.open(expected[0].patientName))));
  expect(screen).toHavePathname(`/simulation/${expected[0].id}`);
  await finishCase();
  // Unlike the parade, it can be repeated, and leads back to the list.
  expect(await screen.findByText(he.debriefing.playAgain)).toBeTruthy();
  await fireEvent.press(screen.getByText(he.debriefing.backToCases));
  expect(screen).toHavePathname('/cases');
  expect((await readSaved('sessions.v1')).parade).toBeUndefined();
});

test('the guide appears only in learning mode, and marks what was asked', async () => {
  await renderRouter('./src/app', { initialUrl: '/cases' });
  await fireEvent.press(await screen.findByRole('radio', { name: he.cases.mode.learning }));
  await fireEvent.press(screen.getByLabelText(/פתיחת המקרה של נועם/));
  await fireEvent.press(await screen.findByLabelText(new RegExp(he.guide.title)));
  await fireEvent.press(screen.getByLabelText('מתי התחיל'));
  // The question waits in the input until the player sends it.
  expect(screen.getByDisplayValue('מתי זה התחיל?')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText(t.send));
  await screen.findByText('מתי זה התחיל?');
  await fireEvent.press(await screen.findByLabelText(/מדריך תשאול, 1 מתוך/));
  expect(screen.getByLabelText(`מתי התחיל, ${he.guide.asked}`)).toBeTruthy();
  expect(screen.getByText(t.hint)).toBeTruthy();
});

test('the regular mode has no guide', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await screen.findByPlaceholderText(t.inputPlaceholder);
  expect(screen.queryByText(he.guide.title)).toBeNull();
});

test('a report holds only what was discovered, and is scored in the debriefing', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.vitals }));
  await fireEvent.press(screen.getByLabelText(/^חום/));
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByText(t.report));
  expect(screen).toHavePathname('/report/abdominal-pain-01');
  expect(screen.getByText(he.report.empty.history)).toBeTruthy();
  expect(screen.queryByText(/לחץ דם:/)).toBeNull();
  await fireEvent.press(screen.getByRole('checkbox', { name: /^נועם/ }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /^חום: / }));
  await fireEvent.press(screen.getByText(he.report.done));
  expect(await screen.findByText(he.report.chosen(2))).toBeTruthy();
  expect((await readSaved('sessions.v1')).sessions['abdominal-pain-01'].report).toHaveLength(2);
  await finishCase();
  expect(await screen.findByText(he.report.parts.identity)).toBeTruthy();
  expect(screen.queryByText(he.report.none)).toBeNull();
});

test('a round of urgency practice explains every answer and keeps the best result', async () => {
  await renderRouter('./src/app');
  await fireEvent.press(await screen.findByText(he.menu.triage));
  await fireEvent.press(screen.getByText(he.triage.start));
  for (let turn = 1; turn <= TRIAGE_ROUND; turn++) {
    expect(screen.getByText(he.triage.turn(turn, TRIAGE_ROUND))).toBeTruthy();
    const scenario = triageScenarios.find(({ text }) => screen.queryByText(text))!;
    expect(screen.queryByText(scenario.why)).toBeNull();
    await fireEvent.press(screen.getByText(he.triage.choices[scenario.answer]));
    expect(screen.getByText(scenario.why)).toBeTruthy();
    await fireEvent.press(screen.getByText(turn === TRIAGE_ROUND ? he.triage.toResult : he.triage.next));
  }
  expect(screen.getByText(he.triage.perfect)).toBeTruthy();
  expect((await readSaved('progress.v1')).bestTriage).toBe(TRIAGE_ROUND);
});

test('an outbreak can be reported once two soldiers were seen, and is judged only at the end', async () => {
  const app = await renderRouter('./src/app', { initialUrl: '/parade' });
  await fireEvent.press(await screen.findByRole('radio', { name: he.parade.kind.outbreak }));
  await fireEvent.press(screen.getByText(he.parade.start));
  const { parade } = await readSaved('sessions.v1');
  const { related } = evaluateOutbreak(parade.caseIds, { caseIds: [], steps: [], afterSeen: 3 });
  for (let i = 0; i < 3; i++) {
    expect(screen.queryAllByText(he.parade.outbreak.title)).toHaveLength(i === 2 ? 1 : 0);
    await fireEvent.press(await screen.findByText(he.parade.receive));
    await finishCase();
    await fireEvent.press(await screen.findByText(he.parade.backToParade));
  }
  // Nothing was reported, so there is one last chance before the summary.
  expect(await screen.findByText(he.parade.outbreak.lastChance)).toBeTruthy();
  expect(screen.queryByText(he.parade.summary)).toBeNull();
  for (const id of related) {
    const { patientName } = getCase(id)!;
    await fireEvent.press(screen.getByRole('checkbox', { name: new RegExp(`^${patientName}:`) }));
  }
  await fireEvent.press(screen.getByRole('checkbox', { name: outbreakSteps.notify.label }));
  await fireEvent.press(screen.getByText(he.parade.outbreak.send));
  expect(await screen.findByText(he.parade.summary)).toBeTruthy();
  expect(screen.getByText(he.parade.outbreak.found(2, 2))).toBeTruthy();
  expect(screen.getByText(he.parade.outbreak.stepMissed(outbreakSteps.hygiene.label))).toBeTruthy();

  // The result survives closing the app.
  await app.unmount();
  await renderRouter('./src/app', { initialUrl: '/parade' });
  expect(await screen.findByText(he.parade.outbreak.found(2, 2))).toBeTruthy();
});

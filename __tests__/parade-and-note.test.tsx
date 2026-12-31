import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { getCase } from '@/data/caseRepository';
import { problems } from '@/data/parade/problems';
import { soldiers } from '@/data/parade/soldiers';
import { dispositions, treatments } from '@/engine/managementActions';
import { he } from '@/i18n/he';
import { problemLooks, soldierLooks } from '@/presentation/patientAppearance';

const t = he.simulation;
const readSaved = async (key: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');

beforeEach(async () => {
  await AsyncStorage.clear();
});

async function finishCase(diagnosis: string) {
  await fireEvent.press(await screen.findByRole('tab', { name: t.diagnosis }));
  await fireEvent.changeText(screen.getByPlaceholderText(t.diagnosisPlaceholder), diagnosis);
  await fireEvent.press(screen.getByText(t.submitDiagnosis));
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByLabelText(dispositions['refer.within24h']));
  await fireEvent.press(screen.getByText(t.finish));
}

test('every soldier and every problem has a look', () => {
  expect(soldierLooks).toHaveLength(soldiers.length);
  expect(Object.keys(problemLooks).sort()).toEqual(problems.map(({ id }) => id).sort());
});

test('a parade goes soldier by soldier, only when the player calls the next one, and ends with a summary', async () => {
  const first = await renderRouter('./src/app');
  await fireEvent.press(await screen.findByText(he.menu.parade));
  await fireEvent.press(screen.getByText(he.parade.start));
  expect(screen.getByText(he.parade.turn(1, 3))).toBeTruthy();
  const { parade } = await readSaved('sessions.v1');
  expect(parade.caseIds).toHaveLength(3);
  // Only the first soldier's complaint is known.
  expect(screen.queryByText(new RegExp(getCase(parade.caseIds[1])!.openingComplaint))).toBeNull();

  for (const [index, caseId] of parade.caseIds.entries()) {
    const problem = problems.find(({ id }) => caseId.includes(`-${id}-`))!;
    if (index === 1) {
      // The parade survives closing the app.
      await first.unmount();
      await renderRouter('./src/app', { initialUrl: '/parade' });
    }
    expect(await screen.findByText(he.parade.turn(index + 1, 3))).toBeTruthy();
    expect(screen.queryByText(new RegExp(`ציון.*${problem.diagnosis.expectedDiagnosis}`))).toBeNull();
    await fireEvent.press(screen.getByText(he.parade.receive));
    expect(screen).toHavePathname(`/simulation/${caseId}`);
    await finishCase(problem.diagnosis.diagnosisTerm.names[0]);
    expect(await screen.findByText(problem.diagnosis.expectedDiagnosis)).toBeTruthy();
    expect(screen.queryByText(he.debriefing.playAgain)).toBeNull();
    expect(screen).toHavePathname(`/simulation/${caseId}`);
    await fireEvent.press(screen.getByText(he.parade.backToParade));
    expect(screen).toHavePathname('/parade');
  }

  expect(await screen.findByText(he.parade.summary)).toBeTruthy();
  expect(screen.getByText(he.debriefing.points(3, 3))).toBeTruthy();
  expect((await readSaved('progress.v1')).achievements).not.toContain('allCases');
  await fireEvent.press(screen.getByText(he.parade.again));
  await fireEvent.press(screen.getByText(he.parade.start));
  const next = (await readSaved('sessions.v1')).parade.caseIds as string[];
  expect(next.filter((id) => parade.caseIds.includes(id))).toEqual([]);
});

test('a parade can be stopped after a confirmation', async () => {
  await renderRouter('./src/app', { initialUrl: '/parade' });
  await fireEvent.press(await screen.findByText(he.parade.start));
  await fireEvent.press(screen.getByText(he.parade.stop));
  await fireEvent.press(screen.getByText(he.parade.stopConfirm));
  expect(screen.getByText(he.parade.start)).toBeTruthy();
});

test('a damaged saved parade is dropped', async () => {
  await AsyncStorage.setItem('sessions.v1', JSON.stringify({ sessions: {}, parade: { caseIds: ['parade-gone-1'], results: [] } }));
  await renderRouter('./src/app', { initialUrl: '/parade' });
  expect(await screen.findByText(he.parade.start)).toBeTruthy();
});

test('treatments are shown one after another', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  const chosen = ['treat.oxygen', 'treat.epinephrine'] as const;
  for (const id of chosen) await fireEvent.press(screen.getByLabelText(treatments[id]));
  await fireEvent.press(screen.getByText(t.giveTreatments));
  for (const id of chosen) {
    expect(await screen.findByLabelText(`${treatments[id]}. ${t.skipAnimation}`)).toBeTruthy();
    await fireEvent.press(screen.getByText(t.skipAnimation));
  }
  expect(screen.queryByText(t.skipAnimation)).toBeNull();
});

test('the note receives only what was discovered, is saved, and is shown in the debriefing', async () => {
  const game = await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.vitals }));
  await fireEvent.press(screen.getByLabelText(/^לחץ דם/));
  await fireEvent.press(screen.getByText(t.skipAnimation));
  await fireEvent.press(screen.getByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByText(t.document));
  expect(screen).toHavePathname('/note/itching-01');

  const { sections } = he.note;
  await fireEvent.press(screen.getByLabelText(he.note.addTo(sections.findings)));
  const written = screen.getByLabelText(sections.findings).props.value as string;
  expect(written).toMatch(/^לחץ דם: 92\/56/);
  expect(written.split('\n')).toHaveLength(1);
  expect(screen.getByLabelText(he.note.addTo(sections.assessment))).toBeDisabled();
  await fireEvent.changeText(screen.getByLabelText(sections.plan), 'פינוי דחוף');
  await fireEvent.press(screen.getByText(he.note.sign));
  await fireEvent.press(await screen.findByText(t.skipAnimation));
  expect(screen).toHavePathname('/simulation/itching-01');
  expect((await readSaved('sessions.v1')).sessions['itching-01'].note).toEqual({ findings: written, plan: 'פינוי דחוף' });
  await game.unmount();

  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await finishCase('אנפילקסיס');
  expect(await screen.findByText('פינוי דחוף')).toBeTruthy();
  expect(screen.getAllByText(he.note.missing)).toHaveLength(2);
});

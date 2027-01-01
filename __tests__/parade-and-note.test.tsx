import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { getCase } from '@/data/caseRepository';
import { problems } from '@/data/parade/problems';
import { soldiers } from '@/data/parade/soldiers';
import { dispositions, treatments } from '@/engine/managementActions';
import { he } from '@/i18n/he';
import { playSound } from '@/services/feedback';
import { duration } from '@/theme/motion';
import { problemLooks, soldierLooks } from '@/presentation/patientAppearance';

/** One press only asks for another. */
async function skipAnimation() {
  await fireEvent.press(await screen.findByText(he.simulation.skipAnimation));
  await fireEvent.press(screen.getByText(he.simulation.skipAgain));
}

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
    // The text may be worded for either gender, and the soldier is random.
    const worded = ['$1', '$2'].map((form) => problem.diagnosis.expectedDiagnosis.replace(/\{([^|}]*)\|([^}]*)\}/g, form));
    expect(await screen.findByText(new RegExp(`^(${worded.map((text) => text.replace(/[()]/g, '\\$&')).join('|')})$`))).toBeTruthy();
    expect(screen.queryByText(he.debriefing.playAgain)).toBeNull();
    expect(screen).toHavePathname(`/simulation/${caseId}`);
    await fireEvent.press(screen.getByText(he.parade.backToParade));
    expect(screen).toHavePathname('/parade');
  }

  expect(await screen.findByText(he.parade.summary)).toBeTruthy();
  // Every soldier can be looked at again, with the reasons for the lost points.
  await fireEvent.press(screen.getAllByText(he.parade.details)[1]);
  expect(screen).toHavePathname(`/parade-result/${parade.caseIds[1]}`);
  expect(screen.getByText(he.debriefing.deductions)).toBeTruthy();
  expect(screen.getAllByText(/לא בוצע/).length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByText(he.parade.backToParade));
  expect(screen).toHavePathname('/parade');
  expect(screen.getByText(he.debriefing.points(3, 3))).toBeTruthy();
  expect((await readSaved('progress.v1')).achievements).not.toContain('allCases');
  await fireEvent.press(screen.getByText(he.parade.again));
  // Still available after the parade is over.
  expect(screen.getByText(he.parade.previous)).toBeTruthy();
  expect(screen.getAllByText(he.parade.details)).toHaveLength(3);
  await fireEvent.press(screen.getByText(he.parade.start));
  const next = (await readSaved('sessions.v1')).parade.caseIds as string[];
  // Only the soldier who returns may come to the next parade too.
  const returns = (id: string) => soldiers[Number(id.split('-')[2])].returns;
  expect(next.filter((id) => parade.caseIds.includes(id) && !returns(id))).toEqual([]);
  // Plays three whole cases, and is the first to load the app.
}, 20_000);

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

test('results saved by an older version are shown without details', async () => {
  const result = { score: 80, outcome: 'victory', criticalErrors: 0, diagnosis: 'בדיקה' };
  const parade = { caseIds: ['parade-ankle-0'], results: [result], closed: true };
  await AsyncStorage.setItem('sessions.v1', JSON.stringify({ sessions: {}, parade }));
  await renderRouter('./src/app', { initialUrl: '/parade' });
  expect(await screen.findByText(/ציון 80/)).toBeTruthy();
  expect(screen.queryByText(he.parade.details)).toBeNull();
});

test('a consultation is offered to a medic, recorded, and survives closing the app', async () => {
  const game = await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  const infusion = () => fireEvent.press(screen.getByLabelText(treatments['treat.intravenousAccess']));
  await infusion();
  expect(screen.getByText(t.needsConsultation)).toBeTruthy();
  await fireEvent.press(screen.getByText(t.consult));
  expect(await screen.findByText(t.approved)).toBeTruthy();
  expect(screen.getByText(t.consultAnswer)).toBeTruthy();
  await game.unmount();
  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  await infusion();
  expect(screen.getByText(t.approved)).toBeTruthy();
});

test('only measurements with a device beep', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.vitals }));
  const beeps = () => jest.mocked(playSound).mock.calls.filter(([sound]) => sound === 'beep').length;
  // The router's test renderer uses fake timers.
  const wait = () => act(async () => { jest.advanceTimersByTime(duration.equipmentWithScreen); });
  const before = beeps();
  for (const label of [/^דופק/, /^קצב נשימה/]) {
    await fireEvent.press(screen.getByLabelText(label));
    await wait();
    if (screen.queryByText(t.skipAnimation)) await skipAnimation();
  }
  expect(beeps()).toBe(before);
  await fireEvent.press(screen.getByLabelText(/^חום/));
  await wait();
  expect(beeps()).toBe(before + 1);
});

test('treatments are shown one after another', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  const chosen = ['treat.oxygen', 'treat.epinephrine'] as const;
  for (const id of chosen) await fireEvent.press(screen.getByLabelText(treatments[id]));
  await fireEvent.press(screen.getByText(t.giveTreatments));
  for (const id of chosen) {
    expect(await screen.findByLabelText(`${treatments[id]}. ${t.skipAnimation}`)).toBeTruthy();
    await skipAnimation();
  }
  expect(screen.queryByText(t.skipAnimation)).toBeNull();
});

test('the note receives only what was discovered, is saved, and is shown in the debriefing', async () => {
  const game = await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.vitals }));
  await fireEvent.press(screen.getByLabelText(/^לחץ דם/));
  await skipAnimation();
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
  await skipAnimation();
  expect(screen).toHavePathname('/simulation/itching-01');
  expect((await readSaved('sessions.v1')).sessions['itching-01'].note).toEqual({ findings: written, plan: 'פינוי דחוף' });
  await game.unmount();

  await renderRouter('./src/app', { initialUrl: '/simulation/itching-01' });
  await finishCase('אנפילקסיס');
  expect(await screen.findByText('פינוי דחוף')).toBeTruthy();
  expect(screen.getAllByText(he.note.missing)).toHaveLength(2);
});

import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { examinations } from '@/engine/clinicalActions';
import { dispositions, treatments } from '@/engine/managementActions';
import { he } from '@/i18n/he';

const answer = 'עכשיו זה בעיקר למטה בצד ימין של הבטן.';

test('player goes from the menu to a case, asks, and restarts', async () => {
  await renderRouter('./src/app');
  expect(screen.getByText(he.disclaimer)).toBeTruthy();

  await fireEvent.press(screen.getByText(he.menu.start));
  expect(screen).toHavePathname('/cases');
  expect(screen.getAllByText(he.review.draft)).toHaveLength(2);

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
  await fireEvent.press(screen.getByText(he.simulation.skipAnimation));
  expect(await screen.findByText('122/76')).toBeTruthy();
  expect(screen.queryByText('37.9')).toBeNull();

  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.examination }));
  expect(screen.queryByText(finding)).toBeNull();
  await fireEvent.press(screen.getByText('אישונים'));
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

  // Diagnosis 14 - 2, management 15 + 5; no history or examination, so no victory.
  expect(await screen.findByLabelText('32')).toBeTruthy();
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
  await fireEvent.press(screen.getByText(he.simulation.skipAnimation));
  expect(await screen.findByLabelText(/^סטורציה: 91/)).toBeTruthy();
  expect(screen.getByLabelText(/^דופק: 112/)).toBeTruthy();
  expect(screen.queryByLabelText(/^לחץ דם: /)).toBeNull();
});

test('a female patient is not offered a testicular examination', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/breathlessness-01' });
  await fireEvent.press(screen.getByRole('tab', { name: he.simulation.examination }));
  expect(screen.getByText(examinations['exam.lungAuscultation'].label)).toBeTruthy();
  expect(screen.queryByText(examinations['exam.testicular'].label)).toBeNull();
});

test('an unknown case shows a message instead of crashing', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/nope' });
  expect(screen.getByText(he.simulation.notFound)).toBeTruthy();
});

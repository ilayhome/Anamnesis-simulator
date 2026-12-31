import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { tone } from '@/components/drawing/comic';
import { he } from '@/i18n/he';

const t = he.simulation;
const hidden = { includeHiddenElements: true };

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('background details stay unknown until the player asks about them', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await fireEvent.press(await screen.findByRole('button', { name: he.known.title }));
  const { history, medications, allergies, unknown } = he.known;
  for (const label of [history, medications, allergies]) expect(screen.getByText(`${label}: ${unknown}`)).toBeTruthy();

  await fireEvent.changeText(screen.getByPlaceholderText(t.inputPlaceholder), 'יש לך אלרגיות?');
  await fireEvent.press(screen.getByLabelText(t.send));
  expect(await screen.findByText(/^אלרגיות: .*פניצילין/)).toBeTruthy();
  expect(screen.getByText(`${history}: ${unknown}`)).toBeTruthy();
  expect(screen.getByText(`${medications}: ${unknown}`)).toBeTruthy();
});

test('the picture shows a value only after its device has finished', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/abdominal-pain-01' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.vitals }));
  const shown = () => screen.queryAllByText('98', hidden).length;
  expect(shown()).toBe(0);
  await fireEvent.press(screen.getByLabelText(/^דופק/));
  // Only the device itself may show it now.
  const during = shown();
  await fireEvent.press(screen.getByText(t.skipAnimation));
  expect(screen.getByLabelText(/^דופק: 98/)).toBeTruthy();
  expect(during).toBeLessThanOrEqual(1);
  expect(shown()).toBeGreaterThan(during + 1);
});

test('tones move a color toward white or black', () => {
  expect(tone('#808080', 1)).toBe('#ffffff');
  expect(tone('#808080', -0.5)).toBe('#404040');
  expect(tone('#336699', 0)).toBe('#336699');
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { complaintCards } from '@/data/complaintCards';
import { medicines, supplies } from '@/data/medicines';
import { treatmentGroups, treatments } from '@/engine/managementActions';
import { he } from '@/i18n/he';

const t = he.simulation;

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('settings.v1', '{"tutorial":false}');
});

test('everything on the table is described, and nothing else is', () => {
  const onTable = treatmentGroups.filter((group) => group.onTable).flatMap((group) => group.treatments);
  expect(Object.keys(medicines).sort()).toEqual([...onTable].sort());
});

test('a medicine moves to the tray, explains itself, and can be put back', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/practice-ankle-0' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  const medicine = () => screen.getByRole('checkbox', { name: treatments['treat.antidiarrheal'] });
  expect(screen.getByText(t.table.emptyTray)).toBeTruthy();
  await fireEvent.press(medicine());
  expect(medicine()).toBeChecked();
  expect(screen.queryByText(t.table.emptyTray)).toBeNull();
  expect(screen.getByText(new RegExp(medicines['treat.antidiarrheal']!.check))).toBeTruthy();
  expect(screen.getByText(t.needsConsultation)).toBeTruthy();
  await fireEvent.press(medicine());
  expect(medicine()).not.toBeChecked();
  expect(screen.getByText(t.table.emptyTray)).toBeTruthy();
});

test('supplies are explained and never given', async () => {
  await renderRouter('./src/app', { initialUrl: '/simulation/practice-ankle-0' });
  await fireEvent.press(await screen.findByRole('tab', { name: t.treatment }));
  await fireEvent.press(screen.getByRole('button', { name: supplies[0].name }));
  expect(screen.getByText(new RegExp(supplies[0].use))).toBeTruthy();
  expect(screen.getByText(t.table.emptyTray)).toBeTruthy();
});

test('a study card opens from the main menu and is marked as a draft', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await fireEvent.press(screen.getByText(he.menu.cards));
  expect(screen).toHavePathname('/cards');
  expect(screen.getByText(he.cards.draft)).toBeTruthy();
  const card = complaintCards[0];
  expect(screen.queryByText(card.redFlags[0])).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: card.title }));
  expect(screen.getByText(card.redFlags[0])).toBeTruthy();
});

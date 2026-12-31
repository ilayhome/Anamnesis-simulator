import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionOverlay } from '@/components/ActionOverlay';
import { Header } from '@/components/Header';
import { MenuButton } from '@/components/MenuButton';
import { PressableScale } from '@/components/motion/PressableScale';
import { Screen } from '@/components/Screen';
import { Documentation } from '@/components/treatment/scenes';
import { getCase } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { discoveredFacts, missingFacts } from '@/presentation/visitNote';
import { hasNote, noteSections, type NoteSection } from '@/state/session';
import { useSimulation } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, rtlText, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';
import type { PublicCase } from '@/types/medicalCase';

const t = he.note;
/** Typing is saved after a short pause, so every key press stays quick. */
const SAVE_DELAY = 500;

export default function NoteScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  if (patient) return <VisitNoteEditor patient={patient} />;
  return (
    <Screen>
      <Header title={he.simulation.notFound} />
    </Screen>
  );
}

function VisitNoteEditor({ patient }: { patient: PublicCase }) {
  const { id } = patient;
  const { session, actions } = useSimulation(id);
  const { changeNote } = actions;
  const [note, setNote] = useState(session.note);
  const [signing, setSigning] = useState(false);
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  // Time can run out in timed mode while the note is open.
  const finished = session.debriefing !== undefined;

  const unsaved = useRef<(() => void) | undefined>(undefined);
  const saveNow = useCallback(() => {
    unsaved.current?.();
    unsaved.current = undefined;
  }, []);
  useEffect(() => {
    const timer = setTimeout(saveNow, SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [note, saveNow]);
  useEffect(() => saveNow, [saveNow]);

  const change = (section: NoteSection, text: string) => {
    const next = { ...note, [section]: text };
    setNote(next);
    unsaved.current = () => changeNote(id, next);
  };

  const close = useCallback(() => router.back(), []);
  useEffect(() => {
    if (!signing) return;
    const timer = setTimeout(close, reducedMotion ? 0 : duration.documentation);
    return () => clearTimeout(timer);
  }, [signing, close, reducedMotion]);

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.fill} behavior="padding" keyboardVerticalOffset={insets.top}>
        <Header title={t.title} subtitle={`${patient.patientName}, ${he.cases.age(patient.age)}`} />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={typography.caption}>{t.hint}</Text>
          {noteSections.map((section) => {
            const text = note[section] ?? '';
            const facts = missingFacts(text, discoveredFacts(section, patient, session));
            const canAdd = facts.length > 0 && !finished;
            return (
              <View key={section} style={styles.section}>
                <Text accessibilityRole="header" style={typography.heading}>{t.sections[section]}</Text>
                <TextInput
                  multiline
                  editable={!finished}
                  value={text}
                  onChangeText={(value) => change(section, value)}
                  placeholder={t.placeholders[section]}
                  placeholderTextColor={colors.textMuted}
                  accessibilityLabel={t.sections[section]}
                  style={styles.input}
                />
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={t.addTo(t.sections[section])}
                  accessibilityState={{ disabled: !canAdd }}
                  disabled={!canAdd}
                  onPress={() => change(section, [text.trimEnd(), ...facts].filter(Boolean).join('\n'))}
                  style={styles.add}
                >
                  <Ionicons name="add-circle-outline" size={22} color={canAdd ? colors.accent : colors.textMuted} />
                  <Text style={canAdd ? typography.body : typography.caption}>{canAdd ? t.add : t.nothingToAdd}</Text>
                </PressableScale>
              </View>
            );
          })}
          <MenuButton
            primary
            icon="checkmark-done"
            label={t.sign}
            disabledNote={t.signNeedsText}
            onPress={
              hasNote(note) && !signing
                ? () => {
                    saveNow();
                    setSigning(true);
                  }
                : undefined
            }
          />
        </ScrollView>
        {signing && !reducedMotion && (
          <ActionOverlay
            label={t.signing}
            time={duration.documentation}
            render={(progress) => <Documentation progress={progress} />}
            onSkip={close}
          />
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.lg, paddingVertical: spacing.md },
  section: { gap: spacing.sm },
  input: {
    minHeight: 96,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    textAlignVertical: 'top',
    ...rtlText,
  },
  add: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: minTouchSize },
});

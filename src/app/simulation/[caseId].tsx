import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/Header';
import { IconButton } from '@/components/IconButton';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { getCase } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { useSimulation, type Message } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, rtlText, spacing, typography } from '@/theme';

const t = he.simulation;

export default function Simulation() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  const { messages, ask, restart } = useSimulation(caseId);
  const [question, setQuestion] = useState('');
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const list = useRef<FlatList<Message>>(null);
  const insets = useSafeAreaInsets();

  if (!patient) {
    return (
      <Screen>
        <Header title={t.notFound} />
      </Screen>
    );
  }

  const canSend = question.trim().length > 0;
  const send = () => {
    if (!canSend) return;
    void ask(question);
    setQuestion('');
  };

  return (
    <Screen>
      {/* The view measures itself below the status bar; the keyboard position is measured from the screen top. */}
      <KeyboardAvoidingView style={styles.fill} behavior="padding" keyboardVerticalOffset={insets.top}>
        <Header
          title={patient.patientName}
          subtitle={he.cases.age(patient.age)}
          action={
            <IconButton
              icon="refresh"
              label={t.restart}
              disabled={messages.length === 0}
              onPress={() => setConfirmingRestart(true)}
            />
          }
        />
        <ReviewBadge status={patient.reviewStatus} />

        <View style={styles.sections}>
          <Text style={[styles.section, styles.activeSection]}>{t.conversation}</Text>
          {[t.vitals, t.examination, t.diagnosis].map((label) => (
            <Text key={label} accessibilityLabel={`${label}, ${he.comingSoon}`} style={styles.section}>
              {label}
              {'\n'}
              {he.comingSoon}
            </Text>
          ))}
        </View>

        {confirmingRestart && (
          <View style={styles.confirm}>
            <Text style={typography.body}>{t.restartQuestion}</Text>
            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                style={styles.confirmButton}
                onPress={() => {
                  restart();
                  setConfirmingRestart(false);
                }}
              >
                <Text style={[typography.body, styles.destructive]}>{t.confirm}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={styles.confirmButton} onPress={() => setConfirmingRestart(false)}>
                <Text style={typography.body}>{t.cancel}</Text>
              </Pressable>
            </View>
          </View>
        )}

        <FlatList
          ref={list}
          style={styles.fill}
          data={messages}
          keyExtractor={(message) => String(message.id)}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            <>
              <Bubble author="patient" text={patient.openingComplaint} />
              {messages.length === 0 && <Text style={[typography.caption, styles.hint]}>{t.empty}</Text>}
            </>
          }
          renderItem={({ item }) => <Bubble author={item.author} text={item.text} />}
        />

        <View style={styles.inputRow}>
          <TextInput
            value={question}
            onChangeText={setQuestion}
            onSubmitEditing={send}
            submitBehavior="submit"
            returnKeyType="send"
            maxLength={300}
            placeholder={t.inputPlaceholder}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t.inputPlaceholder}
            style={styles.input}
          />
          <IconButton icon="arrow-up" label={t.send} variant="accent" disabled={!canSend} onPress={send} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Bubble({ author, text }: Pick<Message, 'author' | 'text'>) {
  const fromPlayer = author === 'player';
  return (
    <View
      accessible
      accessibilityLabel={`${fromPlayer ? t.you : t.patient}: ${text}`}
      style={[styles.bubble, fromPlayer ? styles.playerBubble : styles.patientBubble]}
    >
      <Text style={[typography.body, fromPlayer && styles.playerText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sections: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  section: {
    flex: 1,
    paddingVertical: spacing.sm,
    textAlign: 'center',
    fontSize: 14,
    color: colors.textMuted,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  activeSection: { color: colors.accent, fontWeight: '700', borderBottomColor: colors.accent },
  confirm: { marginTop: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  confirmActions: { flexDirection: 'row', gap: spacing.lg },
  confirmButton: { minHeight: minTouchSize, justifyContent: 'center' },
  destructive: { color: colors.warning, fontWeight: '700' },
  messages: { gap: spacing.sm, paddingVertical: spacing.md },
  hint: { marginTop: spacing.md, textAlign: 'center' },
  bubble: { maxWidth: '85%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md },
  patientBubble: { alignSelf: 'flex-start', backgroundColor: colors.surfaceRaised },
  playerBubble: { alignSelf: 'flex-end', backgroundColor: colors.accent },
  playerText: { color: colors.onAccent },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  input: {
    flex: 1,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    ...rtlText,
  },
});

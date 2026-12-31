import { Fragment, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig } from 'react-native-reanimated';

import { IconButton } from '@/components/IconButton';
import type { ExaminationId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import type { Message } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, rtlText, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';
import type { PublicCase } from '@/types/medicalCase';

import { HistoryGuide } from './HistoryGuide';

const t = he.simulation;

interface Props {
  patient: PublicCase;
  messages: Message[];
  /** Shows the guide to taking a history. Holds the examinations done, which answer some of it. */
  guide?: readonly ExaminationId[];
  onAsk(question: string): void;
}

export function ConversationPanel({ patient, messages, guide, onAsk }: Props) {
  const [question, setQuestion] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const canSend = question.trim().length > 0;
  const send = () => {
    if (!canSend) return;
    onAsk(question);
    setQuestion('');
  };
  const scrollToEnd = () => scroll.current?.scrollToEnd({ animated: false });

  return (
    <>
      {/* A plain ScrollView: conversations are short, and scrollToEnd is unreliable in virtualized lists. */}
      <ScrollView
        ref={scroll}
        style={styles.fill}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={scrollToEnd}
        onLayout={scrollToEnd}
      >
        {/* Only new messages animate, not the ones already there when the section opens. */}
        <LayoutAnimationConfig skipEntering>
          <Bubble author="patient" name={patient.patientName} text={patient.openingComplaint} />
          {messages.length === 0 && <Text style={[typography.caption, styles.hint]}>{t.empty}</Text>}
          {messages.map(({ id, author, text, topics }) => (
            <Fragment key={id}>
              <Bubble author={author} name={patient.patientName} text={text} />
              {topics.includes('diagnosisGuess') && (
                <Text style={[typography.caption, styles.hint]}>{t.guessInChat}</Text>
              )}
            </Fragment>
          ))}
        </LayoutAnimationConfig>
      </ScrollView>

      {guide && <HistoryGuide topics={messages.flatMap(({ topics }) => topics)} examined={guide} onPick={setQuestion} />}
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
    </>
  );
}

function Bubble({ author, name, text }: Pick<Message, 'author' | 'text'> & { name: string }) {
  const fromPlayer = author === 'player';
  return (
    <Animated.View
      entering={FadeIn.duration(duration.normal)}
      accessible
      accessibilityLabel={`${fromPlayer ? t.you : name}: ${text}`}
      style={[styles.bubble, fromPlayer ? styles.playerBubble : styles.patientBubble]}
    >
      <Text style={[typography.body, fromPlayer && styles.playerText]}>{text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  messages: { gap: spacing.sm, paddingVertical: spacing.md },
  hint: { marginVertical: spacing.sm, textAlign: 'center' },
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

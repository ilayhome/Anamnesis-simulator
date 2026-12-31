import { Fragment, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig } from 'react-native-reanimated';

import { IconButton } from '@/components/IconButton';
import { PatientAvatar } from '@/components/patient/PatientAvatar';
import { useTalking } from '@/components/patient/useTalking';
import { useKeyboardVisible } from '@/components/useKeyboardVisible';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import type { Message } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, rtlText, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';
import type { Condition, PublicCase } from '@/types/medicalCase';

const t = he.simulation;

interface Props {
  patient: PublicCase;
  condition: Condition;
  messages: Message[];
  onAsk(question: string): void;
}

export function ConversationPanel({ patient, condition, messages, onAsk }: Props) {
  const [question, setQuestion] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const talking = useTalking(messages);
  const keyboardVisible = useKeyboardVisible();

  const canSend = question.trim().length > 0;
  const send = () => {
    if (!canSend) return;
    onAsk(question);
    setQuestion('');
  };
  const scrollToEnd = () => scroll.current?.scrollToEnd({ animated: false });

  return (
    <>
      <View style={styles.avatar}>
        {/* Smaller while typing, so the conversation keeps its space. */}
        <PatientAvatar
          appearance={appearanceOf(patient.id)}
          condition={condition}
          size={keyboardVisible ? 64 : 136}
          talking={talking}
        />
      </View>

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
  avatar: { alignItems: 'center', marginTop: spacing.md },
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

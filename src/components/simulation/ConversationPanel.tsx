import Ionicons from '@expo/vector-icons/Ionicons';
import { Fragment, memo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig } from 'react-native-reanimated';

import { IconButton } from '@/components/IconButton';
import type { ExaminationId, VitalId } from '@/engine/clinicalActions';
import { PatientPortrait } from '@/components/patient/PatientAvatar';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import type { Message } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, rtlText, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';
import type { PublicCase } from '@/types/medicalCase';

import { HistoryGuide } from './HistoryGuide';
import { KnownInfo } from './KnownInfo';

const t = he.simulation;

interface Props {
  patient: PublicCase;
  messages: Message[];
  /** Shows the guide to taking a history. Holds what was measured and examined, which answers some of it. */
  guide?: readonly (VitalId | ExaminationId)[];
  /** Leaves out what is not needed while typing. */
  compact: boolean;
  onAsk(question: string): void;
}

export function ConversationPanel({ patient, messages, guide, compact, onAsk }: Props) {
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
      <View style={styles.panel}>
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
            <Bubble caseId={patient.id} author="patient" name={patient.patientName} text={patient.openingComplaint} minute={0} />
            {messages.length === 0 && <Text style={[typography.caption, styles.hint]}>{t.empty}</Text>}
            {messages.map(({ id, author, text, topics, minute }) => (
              <Fragment key={id}>
                {author === 'result' ? <ResultLine text={text} /> : <Bubble caseId={patient.id} author={author} name={patient.patientName} text={text} minute={minute} />}
                {topics.includes('diagnosisGuess') && (
                  <Text style={[typography.caption, styles.hint]}>{t.guessInChat}</Text>
                )}
              </Fragment>
            ))}
          </LayoutAnimationConfig>
        </ScrollView>

        {guide && <HistoryGuide topics={messages.flatMap(({ topics }) => topics)} checked={guide} onPick={setQuestion} />}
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
          <IconButton icon="send" mirrored label={t.send} variant="accent" disabled={!canSend} onPress={send} />
        </View>
      </View>
      {!compact && <KnownInfo messages={messages} />}
    </>
  );
}

/** What was found by measuring or examining from the chat. Nobody says it. */
const ResultLine = memo(function ResultLine({ text }: { text: string }) {
  return (
    <Animated.View entering={FadeIn.duration(duration.normal)} accessible style={styles.result}>
      <Ionicons name="pulse" size={18} color={colors.accent} />
      <Text style={[typography.body, styles.resultText]}>{text}</Text>
    </Animated.View>
  );
});

interface BubbleProps extends Pick<Message, 'text' | 'minute'> {
  author: 'player' | 'patient';
  caseId: string;
  name: string;
}

/** Only new messages are drawn when the conversation grows. */
const Bubble = memo(function Bubble({ caseId, author, name, text, minute }: BubbleProps) {
  const fromPlayer = author === 'player';
  return (
    <Animated.View
      entering={FadeIn.duration(duration.normal)}
      accessible
      accessibilityLabel={`${fromPlayer ? t.you : name}: ${text}`}
      style={[styles.turn, fromPlayer && styles.playerTurn]}
    >
      {!fromPlayer && <PatientPortrait appearance={appearanceOf(caseId)} size={36} />}
      <View style={[styles.bubble, fromPlayer ? styles.playerBubble : styles.patientBubble]}>
        <Text style={[typography.body, fromPlayer && styles.playerText]}>{text}</Text>
        {minute !== undefined && <Text style={[styles.time, fromPlayer && styles.playerTime]}>{t.minute(minute)}</Text>}
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: {
    flex: 1,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(6, 24, 47, 0.55)',
  },
  messages: { gap: spacing.md, paddingVertical: spacing.md },
  turn: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  playerTurn: { justifyContent: 'flex-end' },
  time: { ...typography.caption, fontSize: 12, lineHeight: 16 },
  playerTime: { color: colors.onAccent },
  hint: { marginVertical: spacing.sm, textAlign: 'center' },
  result: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent },
  resultText: { flex: 1 },
  bubble: { flexShrink: 1, maxWidth: '85%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md },
  patientBubble: { borderTopStartRadius: 4, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceRaised },
  playerBubble: { borderTopEndRadius: 4, backgroundColor: colors.accent },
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

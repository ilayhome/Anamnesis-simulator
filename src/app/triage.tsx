import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { MenuButton } from '@/components/MenuButton';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { triageScenarios, type TriageScenario } from '@/data/triage';
import { drawTriage, judgeUrgency, TRIAGE_ROUND, urgencyIds, type Urgency } from '@/engine/triage';
import { he } from '@/i18n/he';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.triage;
const choiceIcons = { now: 'alert-circle', day: 'today', home: 'home' } as const;

/** Quick practice of one decision: how soon a doctor has to see the patient. */
export default function TriageScreen() {
  const { progress, recordTriage, play, vibrate } = usePlayer();
  const [round, setRound] = useState<TriageScenario[]>([]);
  const [answers, setAnswers] = useState<Urgency[]>([]);
  /** The explanation stays until the player moves on. */
  const [explaining, setExplaining] = useState(false);

  const position = explaining ? answers.length - 1 : answers.length;
  const current = round[position] as TriageScenario | undefined;
  const verdicts = answers.map((answer, index) => judgeUrgency(round[index], answer));

  const start = () => {
    setRound(drawTriage(triageScenarios, round.map(({ id }) => id)));
    setAnswers([]);
    setExplaining(false);
  };
  const choose = (choice: Urgency) => {
    if (!current || explaining) return;
    const verdict = judgeUrgency(current, choice);
    setAnswers([...answers, choice]);
    setExplaining(true);
    play(verdict === 'late' ? 'alert' : 'better');
    if (verdict === 'late') vibrate('warning');
    if (answers.length + 1 === round.length) {
      recordTriage([...verdicts, verdict].filter((value) => value === 'right').length);
    }
  };

  return (
    <Screen>
      <Header title={t.title} subtitle={current && t.turn(position + 1, round.length)} />
      <ScrollView contentContainerStyle={styles.content}>
        {round.length === 0 ? (
          <>
            <Text style={typography.body}>{t.intro}</Text>
            <ReviewBadge status="draft" />
            <Text style={typography.caption}>{t.note}</Text>
            {progress.bestTriage !== undefined && <Text style={typography.body}>{t.record(progress.bestTriage, TRIAGE_ROUND)}</Text>}
            <MenuButton primary icon="play" label={t.start} onPress={start} />
          </>
        ) : current ? (
          <>
            <View style={styles.card}>
              <Text style={styles.situation}>{current.text}</Text>
            </View>
            {explaining ? (
              <Explanation scenario={current} answer={answers[position]} onNext={() => setExplaining(false)} last={answers.length === round.length} />
            ) : (
              urgencyIds.map((id) => <MenuButton key={id} icon={choiceIcons[id]} label={t.choices[id]} onPress={() => choose(id)} />)
            )}
          </>
        ) : (
          <>
            <Text accessibilityRole="header" style={typography.title}>{t.result}</Text>
            <View style={styles.numbers}>
              {(['right', 'late', 'early'] as const).map((verdict) => (
                <View key={verdict} accessible style={[styles.card, styles.fill]}>
                  <Text style={[styles.number, verdict === 'late' && styles.late]}>{verdicts.filter((value) => value === verdict).length}</Text>
                  <Text style={typography.caption}>{verdict === 'right' ? t.correct : t[verdict]}</Text>
                </View>
              ))}
            </View>
            {verdicts.every((verdict) => verdict === 'right') ? (
              <Text style={typography.heading}>{t.perfect}</Text>
            ) : (
              <Text accessibilityRole="header" style={typography.heading}>{t.review}</Text>
            )}
            {round.filter((_, index) => verdicts[index] !== 'right').map(({ id, text, answer, why }) => (
              <View key={id} style={styles.card}>
                <Text style={typography.body}>{text}</Text>
                <Text style={styles.answer}>{t.best(t.choices[answer])}</Text>
                <Text style={typography.caption}>{why}</Text>
              </View>
            ))}
            <MenuButton primary icon="refresh" label={t.again} onPress={start} />
          </>
        )}
        <Text style={typography.caption}>{he.disclaimer}</Text>
      </ScrollView>
    </Screen>
  );
}

interface ExplanationProps {
  scenario: TriageScenario;
  answer: Urgency;
  last: boolean;
  onNext(): void;
}

function Explanation({ scenario, answer, last, onNext }: ExplanationProps) {
  const verdict = judgeUrgency(scenario, answer);
  return (
    <>
      <View accessibilityLiveRegion="polite" style={[styles.card, verdict === 'late' && styles.lateCard]}>
        <Text style={[typography.heading, verdict === 'right' ? styles.right : styles.late]}>{t.verdict[verdict]}</Text>
        {answer !== scenario.answer && <Text style={styles.answer}>{t.best(t.choices[scenario.answer])}</Text>}
        <Text style={typography.body}>{scenario.why}</Text>
      </View>
      <MenuButton primary icon="arrow-back" label={last ? t.toResult : t.next} onPress={onNext} />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  fill: { flex: 1 },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  lateCard: { borderWidth: 1, borderColor: colors.warning },
  situation: { ...typography.heading, lineHeight: 30 },
  numbers: { flexDirection: 'row', gap: spacing.sm },
  number: { ...typography.title, color: colors.accent },
  right: { color: colors.accent },
  late: { color: colors.warning },
  answer: { ...typography.body, fontWeight: '700' },
});

import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmCard } from '@/components/ConfirmCard';
import { Header } from '@/components/Header';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { matchTopics } from '@/engine/matchTopics';
import { he } from '@/i18n/he';
import { shareText } from '@/services/share';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.unclear;

export default function UnclearQuestions() {
  const { unclearQuestions: recorded, clearUnclear } = usePlayer();
  // An update may have taught the patients some of them since.
  const unclearQuestions = useMemo(() => recorded.filter((question) => matchTopics(question).length === 0), [recorded]);
  const [confirming, setConfirming] = useState(false);
  const isEmpty = unclearQuestions.length === 0;

  return (
    <Screen>
      <Header title={t.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.caption}>{t.explanation}</Text>
        {isEmpty ? (
          <Text style={typography.body}>{t.empty}</Text>
        ) : (
          <>
            <MenuButton primary icon="share-social" label={t.share} onPress={() => shareText([t.title, ...unclearQuestions].join('\n'))} />
            <View style={styles.card}>
              {unclearQuestions.map((question) => (
                <Text key={question} selectable style={typography.body}>{question}</Text>
              ))}
            </View>
            {confirming ? (
              <ConfirmCard
                question={t.clearQuestion}
                onConfirm={() => {
                  clearUnclear();
                  setConfirming(false);
                }}
                onCancel={() => setConfirming(false)}
              />
            ) : (
              <MenuButton icon="trash" label={t.clear} onPress={() => setConfirming(true)} />
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  card: { gap: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
});

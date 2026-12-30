import { router } from 'expo-router';
import { FlatList, StyleSheet, Text } from 'react-native';

import { Header } from '@/components/Header';
import { FadeInItem } from '@/components/motion/FadeInItem';
import { PressableScale } from '@/components/motion/PressableScale';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { listCases } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';

export default function CaseSelection() {
  return (
    <Screen>
      <Header title={he.cases.title} />
      <FlatList
        data={listCases()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <FadeInItem index={index}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`${he.cases.open(item.patientName)}, ${he.review[item.reviewStatus]}`}
              onPress={() => router.push({ pathname: '/simulation/[caseId]', params: { caseId: item.id } })}
              style={styles.card}
            >
              <Text style={typography.heading}>{item.patientName}</Text>
              <Text style={typography.caption}>
                {he.cases.age(item.age)} · {he.difficulty[item.difficulty]}
              </Text>
              <Text style={typography.body}>״{item.openingComplaint}״</Text>
              <ReviewBadge status={item.reviewStatus} />
            </PressableScale>
          </FadeInItem>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingVertical: spacing.md },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});

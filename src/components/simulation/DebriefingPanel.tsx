import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MenuButton } from '@/components/MenuButton';
import type { Debriefing } from '@/engine/scoring';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.debriefing;

const outcomeIcons = { victory: 'trophy', solvedWithErrors: 'ribbon', unsolved: 'flag' } as const;

interface Props {
  debriefing: Debriefing;
  onPlayAgain(): void;
  onBackToCases(): void;
}

export function DebriefingPanel({ debriefing: d, onPlayAgain, onBackToCases }: Props) {
  const scale = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [scale]);

  const heroColor = d.outcome === 'victory' ? colors.accent : colors.warning;
  const explain = ({ label, rationale }: { label: string; rationale: string }) => `${label}: ${rationale}`;
  const withCategory = ({ category, description }: Debriefing['met'][number]) =>
    `${t.categories[category]}: ${description}`;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons name={outcomeIcons[d.outcome]} size={72} color={heroColor} />
        </Animated.View>
        <Text accessibilityRole="header" style={[typography.title, styles.centered]}>{t.outcome[d.outcome]}</Text>
        <Text style={[styles.score, { color: heroColor }]}>{d.score}</Text>
        <Text style={[typography.caption, styles.centered]}>{t.points(d.score, 100)}</Text>
      </View>

      <Card title={t.breakdown}>
        {d.categories.map(({ category, points, max }) => (
          <View key={category} accessible style={styles.category}>
            <View style={styles.categoryRow}>
              <Text style={[typography.body, styles.fill]}>{t.categories[category]}</Text>
              <Text style={typography.body}>{t.points(points, max)}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${(points / max) * 100}%` }]} />
            </View>
          </View>
        ))}
      </Card>

      <Card title={t.expectedDiagnosis}>
        <Text style={typography.body}>{d.diagnosis}</Text>
      </Card>

      <List
        title={t.criticalErrors}
        icon="alert-circle"
        color={colors.warning}
        items={[...d.missedCritical.map(t.missedCritical), ...d.unsafeActions.map(explain)]}
      />
      <List
        title={t.incorrectActions}
        icon="close-circle"
        color={colors.warning}
        items={[
          ...d.incorrectActions.map((action) =>
            action.outOfScope ? explain({ ...action, rationale: t.outOfScope }) : explain(action),
          ),
          ...(d.wrongDiagnoses > 0 ? [t.wrongDiagnoses(d.wrongDiagnoses)] : []),
        ]}
      />
      <List
        title={t.missed}
        icon="remove-circle"
        color={colors.textMuted}
        items={[...d.missed.map(withCategory), ...d.partlyMet.map((item) => t.partly(withCategory(item)))]}
      />
      <List title={t.correct} icon="checkmark-circle" color={colors.accent} items={d.met.map(withCategory)} />
      <List title={t.managementExplained} icon="medkit" color={colors.accent} items={d.explainedActions.map(explain)} />
      <List title={t.redFlags} icon="flag" color={colors.warning} items={d.redFlags} />
      <List title={t.learningPoints} icon="bulb" color={colors.accent} items={d.learningPoints} />

      <Text style={typography.caption}>{he.disclaimer}</Text>
      <MenuButton primary icon="people" label={t.backToCases} onPress={onBackToCases} />
      <MenuButton icon="refresh" label={t.playAgain} onPress={onPlayAgain} />
    </ScrollView>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
      {children}
    </View>
  );
}

interface ListProps {
  title: string;
  icon: 'alert-circle' | 'close-circle' | 'remove-circle' | 'checkmark-circle' | 'medkit' | 'flag' | 'bulb';
  color: string;
  items: string[];
}

function List({ title, icon, color, items }: ListProps) {
  if (items.length === 0) return null;
  return (
    <Card title={title}>
      {items.map((item) => (
        <View key={item} style={styles.item}>
          <Ionicons name={icon} size={20} color={color} style={styles.itemIcon} />
          <Text style={[typography.body, styles.fill]}>{item}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  fill: { flex: 1 },
  centered: { textAlign: 'center' },
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md },
  score: { fontSize: 64, lineHeight: 72, fontWeight: '800', textAlign: 'center' },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  category: { gap: spacing.xs },
  categoryRow: { flexDirection: 'row' },
  track: { flexDirection: 'row', height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  bar: { borderRadius: radius.pill, backgroundColor: colors.accent },
  item: { flexDirection: 'row', gap: spacing.sm },
  itemIcon: { marginTop: 2 },
});

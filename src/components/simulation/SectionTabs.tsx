import { Pressable, StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, minTouchSize, spacing } from '@/theme';

const t = he.simulation;

export type Section = 'conversation' | 'vitals' | 'examination' | 'diagnosis';

const sections: { id: Section; label: string; available: boolean }[] = [
  { id: 'conversation', label: t.conversation, available: true },
  { id: 'vitals', label: t.vitals, available: true },
  { id: 'examination', label: t.examination, available: true },
  { id: 'diagnosis', label: t.diagnosis, available: false },
];

interface Props {
  active: Section;
  onChange(section: Section): void;
}

export function SectionTabs({ active, onChange }: Props) {
  return (
    <View accessibilityRole="tablist" style={styles.tabs}>
      {sections.map(({ id, label, available }) => {
        const selected = id === active;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={available ? label : `${label}, ${he.comingSoon}`}
            accessibilityState={{ selected, disabled: !available }}
            disabled={!available}
            onPress={() => onChange(id)}
            style={[styles.tab, selected && styles.selectedTab]}
          >
            <Text style={[styles.label, available && styles.available, selected && styles.selected]}>{label}</Text>
            {!available && <Text style={styles.comingSoon}>{he.comingSoon}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  tab: {
    flex: 1,
    minHeight: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  selectedTab: { borderBottomColor: colors.accent },
  label: { fontSize: 15, color: colors.textMuted },
  available: { color: colors.text },
  selected: { color: colors.accent, fontWeight: '700' },
  comingSoon: { fontSize: 12, color: colors.textMuted },
});

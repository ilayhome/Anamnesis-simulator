import { Pressable, StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, spacing } from '@/theme';

import { SectionIcon } from './SectionIcon';

const t = he.simulation;

export type Section = 'conversation' | 'vitals' | 'examination' | 'diagnosis' | 'treatment';

const sections: { id: Section; label: string }[] = [
  { id: 'conversation', label: t.conversation },
  { id: 'vitals', label: t.vitals },
  { id: 'examination', label: t.examination },
  { id: 'diagnosis', label: t.diagnosis },
  { id: 'treatment', label: t.treatment },
];

interface Props {
  active: Section;
  onChange(section: Section): void;
}

export function SectionTabs({ active, onChange }: Props) {
  return (
    <View accessibilityRole="tablist" style={styles.tabs}>
      {sections.map(({ id, label }) => {
        const selected = id === active;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => onChange(id)}
            style={[styles.tab, selected && styles.selectedTab]}
          >
            <SectionIcon section={id} color={selected ? colors.accent : colors.text} />
            <Text style={[styles.label, selected && styles.selected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  tab: {
    flex: 1,
    gap: spacing.xs,
    minHeight: 60,
    paddingBottom: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: colors.border,
  },
  selectedTab: { borderBottomColor: colors.accent, boxShadow: '0 8px 8px -8px rgba(25, 227, 220, 0.7)' },
  label: { fontSize: 15, color: colors.text },
  selected: { color: colors.accent, fontWeight: '700' },
});

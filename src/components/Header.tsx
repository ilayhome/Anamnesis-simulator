import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, spacing, typography } from '@/theme';

import { IconButton } from './IconButton';

interface Props {
  title: string;
  subtitle?: string;
  /** Marks the subtitle as details of a patient. */
  person?: boolean;
  action?: ReactNode;
}

export function Header({ title, subtitle, person, action }: Props) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={styles.header}>
      {/* In a right-to-left layout, "back" points right. */}
      <IconButton icon="arrow-forward" label={he.back} onPress={goBack} />
      <View style={styles.titles}>
        <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
        {subtitle && (
          <View style={styles.subtitle}>
            {person && <Ionicons name="person-outline" size={14} color={colors.textMuted} />}
            <Text style={typography.caption}>{subtitle}</Text>
          </View>
        )}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  titles: { flex: 1 },
  subtitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});

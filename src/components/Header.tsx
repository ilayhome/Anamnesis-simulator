import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { spacing, typography } from '@/theme';

import { IconButton } from './IconButton';

interface Props {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function Header({ title, subtitle, action }: Props) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={styles.header}>
      {/* In a right-to-left layout, "back" points right. */}
      <IconButton icon="arrow-forward" label={he.back} onPress={goBack} />
      <View style={styles.titles}>
        <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
        {subtitle && <Text style={typography.caption}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  titles: { flex: 1 },
});

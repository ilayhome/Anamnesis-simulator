import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MenuButton } from '@/components/MenuButton';
import { FadeInItem } from '@/components/motion/FadeInItem';
import { Screen } from '@/components/Screen';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';

export default function MainMenu() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.logo}>
            <Ionicons name="medkit" size={44} color={colors.accent} />
          </View>
          <Text accessibilityRole="header" style={[typography.title, styles.centered]}>{he.appName}</Text>
          <Text style={[typography.body, styles.centered, styles.tagline]}>{he.tagline}</Text>
        </View>

        <View style={styles.menu}>
          <FadeInItem index={0}>
            <MenuButton primary icon="people" label={he.menu.start} onPress={() => router.push('/cases')} />
          </FadeInItem>
          <FadeInItem index={1}>
            <MenuButton icon="stats-chart" label={he.menu.statistics} />
          </FadeInItem>
          <FadeInItem index={2}>
            <MenuButton icon="settings" label={he.menu.settings} />
          </FadeInItem>
        </View>

        <View style={styles.disclaimer}>
          <Text style={[typography.body, styles.disclaimerTitle]}>{he.disclaimerTitle}</Text>
          <Text style={typography.caption}>{he.disclaimer}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'space-between', gap: spacing.xl, paddingVertical: spacing.xl },
  hero: { alignItems: 'center', gap: spacing.sm },
  logo: {
    width: 88,
    height: 88,
    marginBottom: spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  centered: { textAlign: 'center' },
  tagline: { color: colors.textMuted },
  menu: { gap: spacing.md },
  disclaimer: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  disclaimerTitle: { fontWeight: '700', color: colors.warning },
});

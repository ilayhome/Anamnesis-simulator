import { router } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MenuButton } from '@/components/MenuButton';
import { FadeInItem } from '@/components/motion/FadeInItem';
import { LevelBar } from '@/components/progress/LevelBar';
import { Screen } from '@/components/Screen';
import { totalXp } from '@/engine/progress';
import { he } from '@/i18n/he';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';

export default function MainMenu() {
  const { progress } = usePlayer();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} accessibilityIgnoresInvertColors />
          <Text accessibilityRole="header" style={[typography.title, styles.centered]}>{he.appName}</Text>
          <Text style={[typography.body, styles.centered, styles.tagline]}>{he.tagline}</Text>
        </View>

        <View style={styles.level}>
          <LevelBar xp={totalXp(progress)} />
        </View>

        <View style={styles.menu}>
          <FadeInItem index={0}>
            <MenuButton primary icon="people" label={he.menu.start} onPress={() => router.push('/cases')} />
          </FadeInItem>
          <FadeInItem index={1}>
            <MenuButton icon="walk" label={he.menu.parade} onPress={() => router.push('/parade')} />
          </FadeInItem>
          <FadeInItem index={2}>
            <MenuButton icon="timer" label={he.menu.triage} onPress={() => router.push('/triage')} />
          </FadeInItem>
          <FadeInItem index={3}>
            <MenuButton icon="albums" label={he.menu.cards} onPress={() => router.push('/cards')} />
          </FadeInItem>
          <FadeInItem index={4}>
            <MenuButton icon="stats-chart" label={he.menu.statistics} onPress={() => router.push('/statistics')} />
          </FadeInItem>
          <FadeInItem index={5}>
            <MenuButton icon="settings" label={he.menu.settings} onPress={() => router.push('/settings')} />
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
    width: 96,
    height: 96,
    marginBottom: spacing.sm,
    borderRadius: 24,
  },
  centered: { textAlign: 'center' },
  tagline: { color: colors.textMuted },
  level: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  menu: { gap: spacing.md },
  disclaimer: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  disclaimerTitle: { fontWeight: '700', color: colors.warning },
});

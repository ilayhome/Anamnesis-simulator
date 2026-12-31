import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { ConfirmCard } from '@/components/ConfirmCard';
import { Header } from '@/components/Header';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { he } from '@/i18n/he';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.settings;

export default function SettingsScreen() {
  const { settings, changeSettings, resetProgress } = usePlayer();
  const [confirming, setConfirming] = useState(false);

  return (
    <Screen>
      <Header title={t.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <Toggle label={t.sound} value={settings.sound} onChange={(sound) => changeSettings({ sound })} />
        <Toggle label={t.vibration} value={settings.vibration} onChange={(vibration) => changeSettings({ vibration })} />
        <Toggle label={t.tutorial} value={settings.tutorial} onChange={(tutorial) => changeSettings({ tutorial })} />
        <MenuButton icon="help-circle" label={he.unclear.title} onPress={() => router.push('/questions')} />
        <Text style={typography.caption}>{t.storage}</Text>
        {confirming ? (
          <ConfirmCard
            question={t.resetQuestion}
            onConfirm={() => {
              resetProgress();
              setConfirming(false);
            }}
            onCancel={() => setConfirming(false)}
          />
        ) : (
          <MenuButton icon="trash" label={t.reset} onPress={() => setConfirming(true)} />
        )}
      </ScrollView>
    </Screen>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange(value: boolean): void }) {
  return (
    <View style={styles.row}>
      <Text style={[typography.heading, styles.label]}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.accent, false: colors.border }}
        thumbColor={colors.text}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  label: { flex: 1 },
});

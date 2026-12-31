import { StyleSheet, Text, View } from 'react-native';

import { SegmentedControl } from '@/components/SegmentedControl';
import { he } from '@/i18n/he';
import { useGameMode } from '@/state/SimulationProvider';
import { spacing, typography } from '@/theme';

const modes = ['learning', 'regular', 'timed'] as const;

/** The mode for cases started from now on. */
export function ModePicker() {
  const { mode, setMode } = useGameMode();
  return (
    <View style={styles.picker}>
      <SegmentedControl
        label={he.cases.modeTitle}
        options={modes.map((value) => ({ value, label: he.cases.mode[value] }))}
        value={mode}
        onChange={setMode}
      />
      <Text style={typography.caption}>{he.cases.modeHint[mode]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ picker: { gap: spacing.sm } });

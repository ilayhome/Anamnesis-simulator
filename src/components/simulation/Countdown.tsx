import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, radius, spacing } from '@/theme';

const URGENT_SECONDS = 60;

const secondsUntil = (deadline: number) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

/** Counts to a fixed moment, so it stays right after the app was in the background. */
export function Countdown({ deadline, onExpire }: { deadline: number; onExpire(): void }) {
  const [seconds, setSeconds] = useState(() => secondsUntil(deadline));
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const tick = () => {
      const left = secondsUntil(deadline);
      setSeconds(left);
      if (left > 0) return;
      clearInterval(timer);
      expire.current();
    };
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [deadline]);

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const color = seconds <= URGENT_SECONDS ? colors.warning : colors.accent;
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={he.simulation.timeLeft(time)} style={[styles.timer, { borderColor: color }]}>
      <Ionicons name="timer-outline" size={18} color={color} />
      <Text style={[styles.time, { color }]}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  time: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'], writingDirection: 'ltr' },
});

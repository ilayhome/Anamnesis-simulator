import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
  type SharedValue,
} from 'react-native-reanimated';

import { he } from '@/i18n/he';
import type { SoundId } from '@/services/feedback';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

/** Drawings are up to this high; the text below them needs the rest. */
const DRAWING_HEIGHT = 236;
const TEXT_HEIGHT = 170;

interface Props {
  label: string;
  /** Length of the animation in milliseconds. */
  time: number;
  /** Played during the animation. */
  sound?: SoundId;
  /** A short beep and vibration at this part of the animation. */
  beepAt?: number;
  note?: string;
  /** What was found, shown once the drawing reaches it. */
  reveal?: { at: number; text: string };
  /** Draws the action; `progress` runs from 0 to 1. */
  render(progress: SharedValue<number>): ReactNode;
  onSkip(): void;
}

/** How long the first press waits for the second one. */
const SKIP_WINDOW_MS = 2000;

/** Covers the panel while a measurement or an examination is performed. Two presses skip it, so it is not missed by accident. */
export function ActionOverlay({ label, time, sound, beepAt, note, reveal, render, onSkip }: Props) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withTiming(1, { duration: time, easing: Easing.linear }));
  }, [progress, time]);

  const { play, stop, vibrate } = usePlayer();
  useEffect(() => {
    if (!sound) return;
    play(sound);
    return () => stop(sound);
  }, [sound, play, stop]);
  useEffect(() => {
    if (beepAt === undefined) return;
    const timer = setTimeout(() => {
      play('beep');
      vibrate('tap');
    }, time * beepAt);
    return () => clearTimeout(timer);
  }, [beepAt, time, play, vibrate]);

  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (!pressed) return;
    const timer = setTimeout(() => setPressed(false), SKIP_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [pressed]);
  const skipLabel = pressed ? he.simulation.skipAgain : he.simulation.skipAnimation;

  const revealTime = reveal && time * reveal.at;
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (revealTime === undefined) return;
    const timer = setTimeout(() => setRevealed(true), revealTime);
    return () => clearTimeout(timer);
  }, [revealTime]);

  // Short screens get a smaller drawing instead of a cut one.
  const [scale, setScale] = useState(1);
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));
  return (
    <Animated.View
      entering={FadeIn.duration(duration.fast)}
      exiting={FadeOut.duration(duration.fast)}
      style={[StyleSheet.absoluteFill, styles.overlay]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${revealed && reveal ? `${reveal.text} ` : ''}${skipLabel}`}
        accessibilityLiveRegion="polite"
        onPress={pressed ? onSkip : () => setPressed(true)}
        onLayout={({ nativeEvent }) =>
          setScale(Math.min(1, Math.max(0.4, (nativeEvent.layout.height - TEXT_HEIGHT) / DRAWING_HEIGHT)))
        }
        style={styles.button}
      >
        <View style={[styles.drawing, scale < 1 && { height: DRAWING_HEIGHT * scale }, { transform: [{ scale }] }]}>
          <Animated.View entering={ZoomIn.duration(duration.normal)}>{render(progress)}</Animated.View>
        </View>
        <Text style={[typography.heading, styles.centered]}>{label}</Text>
        <View style={styles.track}>
          <Animated.View style={[styles.bar, barStyle]} />
        </View>
        {revealed && reveal ? (
          <Text style={[typography.body, styles.centered, styles.found]}>{reveal.text}</Text>
        ) : (
          note && <Text style={[typography.caption, styles.centered]}>{note}</Text>
        )}
        <Text style={[typography.caption, styles.centered, pressed && styles.found]}>{skipLabel}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { borderRadius: radius.md, backgroundColor: `${colors.background}F2` },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  drawing: { justifyContent: 'center' },
  centered: { textAlign: 'center' },
  found: { color: colors.accent, fontWeight: '700', paddingHorizontal: spacing.md },
  track: { width: 140, height: 4, overflow: 'hidden', borderRadius: radius.pill, backgroundColor: colors.border },
  bar: { height: 4, backgroundColor: colors.accent },
});

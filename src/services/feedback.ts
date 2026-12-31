import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Synthesized by scripts/generate-sounds.py. */
const sources = {
  beep: require('../../assets/sounds/beep.wav'),
  better: require('../../assets/sounds/better.wav'),
  alert: require('../../assets/sounds/alert.wav'),
  success: require('../../assets/sounds/success.wav'),
  levelUp: require('../../assets/sounds/levelUp.wav'),
  heart: require('../../assets/sounds/heart.wav'),
  breathing: require('../../assets/sounds/breathing.wav'),
  wheezing: require('../../assets/sounds/wheezing.wav'),
  crackles: require('../../assets/sounds/crackles.wav'),
  bowel: require('../../assets/sounds/bowel.wav'),
} as const;

export type SoundId = keyof typeof sources;

const players: Partial<Record<SoundId, AudioPlayer>> = {};

/** Sound and vibration are extras: a failure must never interrupt the game. */
function ignoreErrors(action: () => unknown) {
  try {
    Promise.resolve(action()).catch(() => undefined);
  } catch {
    // Not supported on this device.
  }
}

/** Respects the silent switch and keeps the player's own music running. */
export function prepareAudio() {
  ignoreErrors(() => setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }));
}

export function playSound(id: SoundId) {
  ignoreErrors(async () => {
    const player = (players[id] ??= createAudioPlayer(sources[id]));
    await player.seekTo(0);
    player.play();
  });
}

export function stopSound(id: SoundId) {
  ignoreErrors(() => players[id]?.pause());
}

export type VibrationId = 'tap' | 'warning' | 'success';

export function vibrate(id: VibrationId) {
  if (Platform.OS === 'web') return;
  ignoreErrors(() => {
    if (id === 'tap') return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const type = Haptics.NotificationFeedbackType;
    return Haptics.notificationAsync(id === 'warning' ? type.Warning : type.Success);
  });
}

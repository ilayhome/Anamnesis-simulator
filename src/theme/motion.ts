/**
 * Shared animation timing, in milliseconds. Reanimated skips or shortens
 * these automatically when the device asks for reduced motion.
 */
export const duration = { fast: 160, normal: 260, move: 520, reveal: 1200, equipment: 1400, examination: 2200, treatment: 2400, finding: 3600, inside: 4200, illustration: 5000, documentation: 2600, equipmentWithScreen: 2900 } as const;

/** Delay between items that appear one after another. */
export const STAGGER_MS = 45;

/** Later items share the last delay, so long lists never feel slow. */
export const MAX_STAGGERED_ITEMS = 8;

export const pressSpring = { damping: 18, stiffness: 320 } as const;
export const celebrateSpring = { damping: 9, stiffness: 120 } as const;

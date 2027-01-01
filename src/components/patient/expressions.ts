export interface Expression {
  /** How far the inner ends of the eyebrows rise; worry and pain raise them. */
  browLift: number;
  /** 1 is fully open. */
  eyeOpening: number;
  /** Closed mouth. Ignored when `openMouth` is set. */
  mouth: string;
  /** Breathes through the mouth. */
  openMouth?: boolean;
  sweating?: boolean;
  pale?: boolean;
  /**
   * Illustrative breathing: one full breath in milliseconds and its depth. Set
   * per expression, never from the case, so it cannot reveal the measured rate.
   */
  breath: { duration: number; depth: number };
}

const QUIET_BREATH = { duration: 4000, depth: 3 };

export const expressions = {
  calm: { browLift: 0, eyeOpening: 1, mouth: 'M86 120q14 9 28 0', breath: QUIET_BREATH },
  mildPain: { browLift: 4, eyeOpening: 0.85, mouth: 'M87 122q13 -5 26 0', breath: QUIET_BREATH },
  strongPain: {
    browLift: 8,
    eyeOpening: 0.6,
    mouth: 'M84 123q6 -7 11 0t11 0t11 0',
    sweating: true,
    breath: { duration: 3200, depth: 3 },
  },
  lightHurts: { browLift: 7, eyeOpening: 0.08, mouth: 'M84 123q6 -7 11 0t11 0t11 0', breath: { duration: 3200, depth: 3 } },
  unwell: { browLift: 4, eyeOpening: 0.7, mouth: 'M87 121q13 -3 26 0', sweating: true, breath: { duration: 3000, depth: 3 } },
  weak: { browLift: 3, eyeOpening: 0.45, mouth: 'M88 122h24', sweating: true, pale: true, breath: { duration: 4600, depth: 2 } },
  respiratoryDistress: {
    browLift: 7,
    eyeOpening: 0.8,
    mouth: '',
    openMouth: true,
    sweating: true,
    breath: { duration: 1900, depth: 7 },
  },
} as const satisfies Record<string, Expression>;

export type ExpressionId = keyof typeof expressions;

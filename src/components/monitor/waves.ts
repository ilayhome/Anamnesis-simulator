/** One cycle of a wave: position from 0 to 1 in, height from 0 to 1 out. */
export type Wave = (position: number) => number;

const bump = (x: number, center: number, width: number) => Math.exp(-(((x - center) / width) ** 2) / 2);

/** Stylized shapes for illustration only; they carry no clinical finding. */
export const waves = {
  heart: (x) =>
    0.25 + 0.1 * bump(x, 0.2, 0.03) + 0.75 * bump(x, 0.4, 0.016) - 0.22 * bump(x, 0.45, 0.016) + 0.17 * bump(x, 0.7, 0.05),
  oxygen: (x) => 0.1 + 0.8 * bump(x, 0.35, 0.1) + 0.35 * bump(x, 0.62, 0.1),
  pressure: (x) => 0.1 + 0.75 * bump(x, 0.2, 0.06) + 0.45 * bump(x, 0.36, 0.09) + 0.2 * bump(x, 0.6, 0.07),
} as const satisfies Record<string, Wave>;

const SAMPLES_PER_CYCLE = 60;

export function wavePath(wave: Wave, cycleWidth: number, cycles: number, height: number): string {
  const points = Array.from({ length: cycles * SAMPLES_PER_CYCLE + 1 }, (_, i) => {
    const x = (i / SAMPLES_PER_CYCLE) * cycleWidth;
    const y = height * (1 - wave((i % SAMPLES_PER_CYCLE) / SAMPLES_PER_CYCLE));
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join('L')}`;
}

/** The look shared by every drawing: dark thin outlines, soft shading and a dim, cool clinic. */
export const INK = '#141A26';

/** Outline of a filled shape. */
export const inked = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
/** Lines inside a shape. */
export const detail = { ...inked, strokeWidth: 2.2, fill: 'none' } as const;
/** Wider than the limb it goes under, so an outline shows on both sides. */
export const INK_EDGE = 5;

export const SHADOW_OPACITY = 0.2;

export const clinic = {
  wall: '#5F8DA3',
  wallShade: '#41677C',
  floor: '#2C4454',
  bed: '#4C93C4',
  paper: '#E4EEF6',
  metal: '#C5CDD8',
  wood: '#E2C48F',
  /** Shows where the examiner is working. */
  highlight: '#E4572E',
} as const;

/** A lighter (above 0) or darker (below 0) tone of a color, between -1 and 1. */
export function tone(color: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16);
    return Math.round(value + (target - value) * Math.abs(amount)).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

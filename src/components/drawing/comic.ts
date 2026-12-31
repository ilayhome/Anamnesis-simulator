/** The comic-book look shared by every drawing: ink outlines, flat colors and one hard shadow. */
export const INK = '#1D1A26';

/** Outline of a filled shape. */
export const inked = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
/** Lines inside a shape. */
export const detail = { ...inked, strokeWidth: 2.5, fill: 'none' } as const;
/** Wider than the limb it goes under, so an outline shows on both sides. */
export const INK_EDGE = 7;

export const SHADOW_OPACITY = 0.2;

export const clinic = {
  wall: '#A9D0C5',
  wallShade: '#7FB3A8',
  floor: '#C9B48F',
  bed: '#2F7F86',
  paper: '#F7F3E8',
  metal: '#C5CDD8',
  wood: '#E2C48F',
  /** Shows where the examiner is working. */
  highlight: '#E4572E',
} as const;

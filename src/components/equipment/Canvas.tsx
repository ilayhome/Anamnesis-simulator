import type { ReactNode } from 'react';
import Svg, { Rect } from 'react-native-svg';

import { clinic } from '@/components/drawing/comic';

export const CANVAS_SIZE = 220;

interface Props {
  children: ReactNode;
  /** For a layer that lies over another canvas. */
  transparent?: boolean;
}

/** Every device is drawn in a 200 x 200 box, in front of the clinic wall. */
export function Canvas({ children, transparent = false }: Props) {
  return (
    <Svg width={CANVAS_SIZE} height={CANVAS_SIZE} viewBox="0 0 200 200">
      {!transparent && <Rect width={200} height={200} rx={24} fill={clinic.wall} />}
      {children}
    </Svg>
  );
}

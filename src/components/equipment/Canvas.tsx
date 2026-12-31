import type { ReactNode } from 'react';
import Svg from 'react-native-svg';

export const CANVAS_SIZE = 220;

/** Every device is drawn in a 200 x 200 box. */
export function Canvas({ children }: { children: ReactNode }) {
  return (
    <Svg width={CANVAS_SIZE} height={CANVAS_SIZE} viewBox="0 0 200 200">
      {children}
    </Svg>
  );
}

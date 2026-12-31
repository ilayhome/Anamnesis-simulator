import { Defs, LinearGradient, Stop } from 'react-native-svg';

import { tone } from './comic';

type Direction = 'down' | 'across';
/** On the web an id is shared by the whole page, so it holds everything that sets the gradient apart. */
const idOf = (color: string, direction: Direction) => `shade-${direction}-${color.slice(1)}`;

/** The fill of a shape that is lit from the top left. Needs a `Shading` of the same color in the same `Svg`. */
export const shaded = (color: string, direction: Direction = 'down') => `url(#${idOf(color, direction)})`;

export function Shading({ color, direction = 'down', depth = 0.35 }: { color: string; direction?: Direction; depth?: number }) {
  const across = direction === 'across';
  return (
    <Defs>
      <LinearGradient id={idOf(color, direction)} x1="0" y1="0" x2={across ? '1' : '0.25'} y2={across ? '0.35' : '1'}>
        <Stop offset="0" stopColor={tone(color, 0.14)} />
        <Stop offset="0.45" stopColor={color} />
        <Stop offset="1" stopColor={tone(color, -depth)} />
      </LinearGradient>
    </Defs>
  );
}

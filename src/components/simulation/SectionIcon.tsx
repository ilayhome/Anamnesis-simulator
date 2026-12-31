import Svg, { Path } from 'react-native-svg';

import type { Section } from './SectionTabs';

/** Drawn here so the app does not need another icon font. */
const paths: Record<Section, string> = {
  conversation: 'M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-9l-4.5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5zM8 11h.01M12 11h.01M16 11h.01',
  vitals: 'M12 20.5C5 15.5 2.5 12 2.5 8.6A5 5 0 0 1 12 6.5a5 5 0 0 1 9.500 2.100C21.500 12 19 15.500 12 20.500zM3 11.500h5l1.700-3 2.800 6 2-3H21',
  examination: 'M7 3H4.500v6a4.500 4.500 0 0 0 9 0V3H11M9 13.500V16a5 5 0 0 0 10 0v-2.500M19 13.500a2 2 0 1 0 0-4 2 2 0 1 0 0 4z',
  diagnosis: 'M9 4.500H5.500v16h13v-16H15M9 3h6v3.500H9zM8.500 11h7M8.500 14h7M8.500 17h4',
  treatment: 'M4.700 19.300a4.200 4.200 0 0 1 0-6l8.600-8.600a4.200 4.200 0 0 1 6 6l-8.600 8.600a4.200 4.200 0 0 1-6 0zM9 9l6 6',
};

export function SectionIcon({ section, color }: { section: Section; color: string }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <Path d={paths[section]} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

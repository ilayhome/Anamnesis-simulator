import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

import { SimulationProvider } from '@/state/SimulationProvider';
import { colors } from '@/theme';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'he';
}

export default function RootLayout() {
  return (
    <SimulationProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          // The direction is absolute: in a right-to-left app, new screens come from the left.
          animation: 'slide_from_left',
        }}
      />
    </SimulationProvider>
  );
}

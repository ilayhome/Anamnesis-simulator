import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { pressSpring } from '@/theme/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style' | 'onPressIn' | 'onPressOut'> {
  style?: StyleProp<ViewStyle>;
}

/** A Pressable that shrinks slightly while pressed. */
export function PressableScale({ style, ...props }: Props) {
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.get() * 0.04 }],
  }));

  return (
    <AnimatedPressable
      {...props}
      onPressIn={() => pressed.set(withSpring(1, pressSpring))}
      onPressOut={() => pressed.set(withSpring(0, pressSpring))}
      style={[style, animatedStyle]}
    />
  );
}

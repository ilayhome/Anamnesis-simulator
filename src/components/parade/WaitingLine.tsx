import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, SlideInRight, SlideOutLeft, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import { ShirtFront } from '@/components/patient/Clothes';
import { expressions } from '@/components/patient/expressions';
import { Face, HairBehind } from '@/components/patient/PatientHead';
import { usePatientMotion } from '@/components/patient/usePatientMotion';
import { clinic, detail, INK, inked, SHADOW_OPACITY } from '@/components/drawing/comic';
import { appearanceOf } from '@/presentation/patientAppearance';
import { radius } from '@/theme';

const HEIGHT = 170;
const DOOR = 92;
const FIGURE = { width: 58, height: 132 };

/** Soldiers waiting at the clinic door. The first in line stands next to it, and leaves when called. */
export function WaitingLine({ caseIds, paused }: { caseIds: readonly string[]; paused: boolean }) {
  return (
    <View style={styles.hall} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.wainscot} />
      <View style={styles.floor} />
      <Svg width={DOOR} height={HEIGHT} viewBox="0 0 92 170">
        <Path d="M12 24h66v128H12z" fill={clinic.paper} {...inked} />
        <Path d="M20 32h50v120H20z" fill="#FFFFFF" {...inked} strokeWidth={3} />
        <Path d="M39 44h12v11h11v12H51v11H39V67H28V55h11z" fill="#3C9D5D" {...inked} strokeWidth={3} />
        <Ellipse cx={63} cy={102} rx={4} ry={4} fill={clinic.metal} {...inked} strokeWidth={2.5} />
        <Path d="M30 120h30M30 130h30" {...detail} strokeOpacity={0.3} />
      </Svg>
      <View style={styles.line}>
        {caseIds.map((caseId, index) => (
          <Animated.View
            key={caseId}
            entering={SlideInRight.duration(700).delay(index * 160)}
            exiting={SlideOutLeft.duration(400)}
            layout={LinearTransition.duration(600)}
            style={styles.figure}
          >
            <StandingSoldier caseId={caseId} paused={paused} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function StandingSoldier({ caseId, paused }: { caseId: string; paused: boolean }) {
  const appearance = appearanceOf(caseId);
  // Everyone waits with the same calm face: complaints are heard only inside.
  const expression = expressions.calm;
  const motion = usePatientMotion(expression, { paused });
  const { breath } = motion;
  const headStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - breath.get()) * 1.2 }] }));
  const { skin, shirt, trousers } = appearance;
  const layer = { ...FIGURE, viewBox: '0 0 116 264' };
  return (
    <View style={FIGURE}>
      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}><G transform="translate(8 0) scale(0.5)"><HairBehind appearance={appearance} /></G></Svg>
      </Animated.View>
      <Svg {...layer}>
        <Ellipse cx={58} cy={254} rx={44} ry={7} fill={INK} opacity={SHADOW_OPACITY} />
        <Path d="M32 236h22v16H24c0-10 2-14 8-16zM62 236h22c6 2 8 6 8 16H62z" fill="#4A3A2C" {...inked} />
        <Path d="M32 160h52l2 78H62l-4-52-4 52H30z" fill={trousers} {...inked} />
        <Rect x={50} y={76} width={16} height={18} fill={skin} {...inked} strokeWidth={3} />
        <Path d="M20 104l-8 62h14l8-40zM96 104l8 62H90l-8-40z" fill={shirt} {...inked} />
        <Path d="M12 166h14c2 14-2 18-7 18s-9-4-7-18zM90 166h14c2 14-2 18-7 18s-9-4-7-18z" fill={skin} {...inked} strokeWidth={3} />
        <Path d="M18 108c0-12 12-18 28-20q12 10 24 0c16 2 28 8 28 20l-10 14v46H28v-46z" fill={shirt} {...inked} />
        <G transform="translate(13 88) scale(0.45)"><ShirtFront appearance={appearance} /></G>
        <Path d="M28 158h60v10H28z" fill="#4A3A2C" {...inked} strokeWidth={3} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}>
          <G transform="translate(8 0) scale(0.5)">
            <Face appearance={appearance} expression={expression} motion={motion} />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Fixed coordinates: the door is on the left, and the line moves towards it.
  hall: {
    direction: 'ltr',
    flexDirection: 'row',
    height: HEIGHT,
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: clinic.wall,
  },
  wainscot: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, borderTopWidth: 2, borderColor: INK, backgroundColor: clinic.wallShade },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 20, borderTopWidth: 2, borderColor: INK, backgroundColor: clinic.floor },
  line: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', paddingBottom: 8, paddingRight: 24 },
  // Long lines stand closer together instead of leaving the screen.
  figure: { flexShrink: 1, width: FIGURE.width },
});

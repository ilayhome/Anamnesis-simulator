import type { ReactElement } from 'react';
import Animated, { interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { clinic, detail, INK, INK_EDGE, inked, SHADOW_OPACITY } from '@/components/drawing/comic';
import { Drawing, Foot, Forearm, GLOVE, GloveFingers, GloveHand, Moving, Portrait, Rings, Stage } from '@/components/drawing/parts';
import { OxygenMask } from '@/components/patient/PatientHead';
import type { TreatmentId } from '@/engine/managementActions';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const WATER = '#8ED6F8';
/** Where the mouth of `Portrait` is. */
const LIP_Y = 122;
const MEDICINE = '#F2C14E';

interface SceneProps {
  progress: SharedValue<number>;
  appearance: PatientAppearance;
}
type Scene = (props: SceneProps) => ReactElement;

/** Drops that fall again and again from one point. */
function Drip({ progress, x, y, fall, color = WATER }: { progress: SharedValue<number>; x: number; y: number; fall: number; color?: string }) {
  const drop = useAnimatedProps(() => {
    const phase = (progress.get() * 5) % 1;
    return { cy: y + phase * phase * fall, opacity: 1 - phase * 0.4 };
  });
  return <AnimatedCircle cx={x} r={3} fill={color} {...inked} strokeWidth={1.5} animatedProps={drop} />;
}

/** Food and drink crossed out. */
function Fasting({ progress }: SceneProps) {
  const ring = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.get(), [0.15, 0.55], [478, 0], 'clamp') }));
  const bar = useAnimatedProps(() => {
    const end = interpolate(progress.get(), [0.55, 0.75], [0, 107], 'clamp');
    return { x2: 47 + end, y2: 47 + end, opacity: end > 0 ? 1 : 0 };
  });
  return (
    <Stage>
      <Drawing>
        <Ellipse cx={84} cy={122} rx={48} ry={18} fill="#FFFFFF" {...inked} />
        <Ellipse cx={84} cy={118} rx={32} ry={10} fill={clinic.paper} {...inked} strokeWidth={2.5} />
        <Path d="M56 112c4-26 52-26 56 0-10 8-46 8-56 0z" fill="#C98B4A" {...inked} />
        <Path d="M68 100l6-8M82 97l5-9M96 100l5-7" {...detail} />
        <Path d="M128 78h34l-5 56h-24z" fill="#FFFFFF" fillOpacity={0.7} {...inked} />
        <Path d="M131 96h28l-3 35h-22z" fill={WATER} />
        <AnimatedCircle cx={100} cy={100} r={76} fill="none" stroke="#D93636" strokeWidth={12} strokeDasharray={478} animatedProps={ring} />
        <AnimatedLine x1={47} y1={47} stroke="#D93636" strokeWidth={12} strokeLinecap="round" animatedProps={bar} />
      </Drawing>
    </Stage>
  );
}

function Rest({ progress, appearance }: SceneProps) {
  const blanket = useAnimatedProps(() => {
    const top = interpolate(progress.get(), [0.1, 0.5], [176, 128], 'clamp');
    return { d: `M20 200V${top}q80-16 160 0V200z` };
  });
  const sleep = (delay: number) => () => {
    'worklet';
    const phase = (progress.get() * 2 + delay) % 1;
    const x = 164 + phase * 10;
    const y = 100 - phase * 66;
    const size = 8 + phase * 8;
    return { d: `M${x} ${y}h${size}l-${size} ${size}h${size}`, opacity: 1 - phase };
  };
  const first = useAnimatedProps(sleep(0));
  const second = useAnimatedProps(sleep(0.5));
  return (
    <Stage>
      <Drawing>
        <Rect x={16} y={30} width={168} height={180} rx={16} fill={clinic.bed} {...inked} />
        <Rect x={38} y={36} width={124} height={76} rx={22} fill="#FFFFFF" {...inked} />
        <G transform="translate(36 30) scale(0.64)"><Portrait appearance={appearance} /></G>
        <AnimatedPath fill={clinic.paper} {...inked} animatedProps={blanket} />
        <AnimatedPath {...detail} stroke="#FFFFFF" strokeWidth={4} animatedProps={first} />
        <AnimatedPath {...detail} stroke="#FFFFFF" strokeWidth={4} animatedProps={second} />
      </Drawing>
    </Stage>
  );
}

/** The wave has a fixed shape, so it says nothing about the patient. */
function Monitoring({ progress }: SceneProps) {
  const LENGTH = 330;
  const wave = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - ((progress.get() * 2) % 1)) }));
  const cuff = useAnimatedProps(() => ({ ry: 20 + 7 * Math.sin(progress.get() * 2 * Math.PI) ** 2 }));
  return (
    <Stage>
      <Drawing>
        <Path d="M100 118v22c0 20-24 24-34 26" {...detail} strokeWidth={5} />
        <Rect x={22} y={22} width={156} height={100} rx={14} fill={clinic.bed} {...inked} />
        <Rect x={34} y={34} width={112} height={76} rx={6} fill={colors.monitorScreen} {...inked} strokeWidth={3} />
        <AnimatedPath d="M38 74h22l6-14 10 34 10-40 8 26h10l6-10 8 10h20" fill="none" stroke={colors.heartTrace} strokeWidth={4} strokeLinejoin="round" strokeDasharray={LENGTH} animatedProps={wave} />
        <Circle cx={162} cy={50} r={7} fill={clinic.highlight} {...inked} strokeWidth={3} />
        <Circle cx={162} cy={74} r={7} fill="#FFFFFF" {...inked} strokeWidth={3} />
        <Rect x={-10} y={150} width={220} height={34} rx={17} fill={colors.skin} {...inked} />
        <AnimatedEllipse cx={62} cy={167} rx={30} fill={clinic.bed} {...inked} animatedProps={cuff} />
      </Drawing>
    </Stage>
  );
}

/** A box of medicine, and one tablet that lands in the patient's palm. */
function tablets(box: string, tablet: ReactElement): Scene {
  return function Tablets({ progress, appearance }) {
    return (
      <Stage>
        <Drawing>
          <Path d="M24 22h70v46H24z" fill="#FFFFFF" {...inked} />
          <Path d="M24 22h70v14H24z" fill={box} {...inked} />
          <Path d="M36 48h28M36 57h18M76 46v14M69 53h14" {...detail} strokeWidth={3} />
          <Path d="M116 20h60v50h-60z" fill={clinic.metal} {...inked} />
          {[131, 161].map((cx) => [33, 57].map((cy) => <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={7} fill={cx === 131 && cy === 57 ? clinic.wall : '#FFFFFF'} {...inked} strokeWidth={2.5} />))}
          <G transform="translate(6 26)"><Forearm appearance={appearance} /></G>
        </Drawing>
        <Moving progress={progress} at={[0, 0.2, 0.45, 0.6, 1]} x={[131, 131, 84, 84, 84]} y={[57, 57, 76, 140, 140]}>{tablet}</Moving>
      </Stage>
    );
  };
}

const roundTablet = (
  <>
    <Circle cx={100} cy={100} r={11} fill="#FFFFFF" {...inked} strokeWidth={3.5} />
    <Path d="M93 100h14" {...detail} />
  </>
);
const lozenge = <Path d="M100 86l12 8v13l-12 8-12-8V94z" fill={MEDICINE} {...inked} strokeWidth={3.5} />;
const capsule = (first: string, second: string) => (
  <G transform="rotate(-25 100 100)">
    <Path d="M100 91h-8a9 9 0 0 0 0 18h8z" fill={first} {...inked} strokeWidth={3.5} />
    <Path d="M100 91h8a9 9 0 0 1 0 18h-8z" fill={second} {...inked} strokeWidth={3.5} />
  </G>
);

/** Tourniquet, cannula, then the drip starts. */
function IntravenousAccess({ progress, appearance }: SceneProps) {
  const from = (start: number) => () => {
    'worklet';
    return { opacity: progress.get() >= start ? 1 : 0 };
  };
  const taped = useAnimatedProps(from(0.55));
  const tube = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.get(), [0.6, 0.78], [170, 0], 'clamp') }));
  const band = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.05, 0.15, 0.58, 0.66], [0, 1, 1, 0], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        <Path d="M42 0v12M30 12h24" {...inked} strokeWidth={5} />
        <Rect x={26} y={12} width={32} height={46} rx={8} fill="#FFFFFF" {...inked} />
        <Path d="M28 30h28v20q0 6-6 6H34q-6 0-6-6z" fill={WATER} />
        <Rect x={36} y={58} width={12} height={26} rx={3} fill="#FFFFFF" {...inked} strokeWidth={3} />
        <G transform="translate(0 38)"><Forearm appearance={appearance} /></G>
        <Path d="M108 152q26 6 54 0" stroke="#5E86B8" strokeWidth={5} strokeLinecap="round" strokeOpacity={0.6} fill="none" />
        <AnimatedPath d="M160 124v54" stroke={clinic.highlight} strokeWidth={12} strokeLinecap="round" animatedProps={band} />
        <AnimatedPath d="M42 84c0 30 18 26 40 28s26 22 34 34" fill="none" stroke={INK} strokeWidth={8} strokeDasharray={170} animatedProps={tube} />
        <AnimatedPath d="M42 84c0 30 18 26 40 28s26 22 34 34" fill="none" stroke={WATER} strokeWidth={4} strokeDasharray={170} animatedProps={tube} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.2, 0.5, 1]} x={[30, 60, 116, 116]} y={[60, 118, 148, 148]}>
        <G transform="rotate(26 100 100)">
          <Path d="M100 100H74" stroke={INK} strokeWidth={4} />
          <Path d="M52 92h26l8 8-8 8H52z" fill="#7BC47F" {...inked} strokeWidth={3.5} />
          <Path d="M58 92l-6-12h14l4 12" fill="#7BC47F" {...inked} strokeWidth={3} />
        </G>
      </Moving>
      <Drawing>
        <AnimatedPath d="M90 130l28 10-6 18-28-10z" fill="#FFFFFF" {...inked} strokeWidth={3} animatedProps={taped} />
        <Drip progress={progress} x={42} y={62} fall={16} color="#3A9BD0" />
      </Drawing>
    </Stage>
  );
}

function Oxygen({ progress, appearance }: SceneProps) {
  const flow = (delay: number) => () => {
    'worklet';
    const phase = (progress.get() * 3 + delay) % 1;
    return { cx: 20 + phase * 62, cy: 182 - phase * 36, opacity: progress.get() > 0.4 ? 1 : 0 };
  };
  const first = useAnimatedProps(flow(0));
  const second = useAnimatedProps(flow(0.5));
  return (
    <Stage>
      <Drawing><Portrait appearance={appearance} /></Drawing>
      <Moving progress={progress} at={[0, 0.4, 1]} x={[60, 100, 100]} y={[200, 100, 100]}><OxygenMask breath={progress} /></Moving>
      <Drawing>
        <Path d="M100 152c-10 26-40 20-86 34" {...detail} strokeWidth={8} />
        <Path d="M100 152c-10 26-40 20-86 34" {...detail} stroke="#D8F1FB" strokeWidth={4} />
        <AnimatedCircle r={3.5} fill="#3A9BD0" animatedProps={first} />
        <AnimatedCircle r={3.5} fill="#3A9BD0" animatedProps={second} />
      </Drawing>
    </Stage>
  );
}

function Inhaler({ progress, appearance }: SceneProps) {
  const puff = useAnimatedProps(() => {
    const phase = interpolate(progress.get(), [0.45, 0.8], [0, 1], 'clamp');
    return { r: 4 + phase * 22, opacity: phase > 0 ? 0.9 * (1 - phase) : 0 };
  });
  return (
    <Stage>
      <Drawing>
        <Portrait appearance={appearance} talking />
        <AnimatedCircle cx={100} cy={124} fill="#FFFFFF" animatedProps={puff} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.35, 0.45, 0.5, 1]} x={[190, 100, 100, 100, 100]} y={[160, 100, 100, 103, 100]}>
        <Path d="M112 116h24v16h-24z" fill="#FFFFFF" {...inked} />
        <Path d="M134 104h26v52a8 8 0 0 1-8 8h-10a8 8 0 0 1-8-8z" fill="#4A90D9" {...inked} />
        <Path d="M138 84h18v20h-18z" fill={clinic.metal} {...inked} />
      </Moving>
    </Stage>
  );
}

/** Auto-injector against the outer thigh. No dose is shown. */
function AutoInjector({ progress, appearance }: SceneProps) {
  const spark = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.42, 0.45, 0.85, 0.95], [0, 1, 1, 0], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        <Path d="M-20 96h150c50 0 74 14 74 44s-24 40-74 40H-20z" fill={appearance.trousers} {...inked} />
        <Path d="M-20 160h150c40 0 60-6 70-14-2 24-26 34-70 34H-20z" fill={INK} opacity={SHADOW_OPACITY} />
        <Path d="M40 118h46v40H40zM40 128h46" {...detail} />
        <AnimatedPath d="M88 78l-14-8M86 92H70M144 78l14-8M146 92h16" {...detail} strokeWidth={4} animatedProps={spark} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.35, 0.42, 0.9, 1]} x={[150, 116, 116, 116, 116]} y={[20, 86, 100, 100, 80]}>
        <Path d="M96 88h8v12h-8z" fill={clinic.highlight} {...inked} strokeWidth={3} />
        <Path d="M88 16h24v72H88z" fill={MEDICINE} {...inked} />
        <Path d="M88 34h24v34H88z" fill="#FFFFFF" {...inked} strokeWidth={3} />
        <Path d="M91 4h18v12H91z" fill="#4A90D9" {...inked} strokeWidth={3} />
        <Path d="M66 44c-10-6-8 10 0 14l22 6M134 40c10-4 10 12 2 16l-24 8" fill={GLOVE} {...inked} />
      </Moving>
    </Stage>
  );
}

/** Something on a spoon that is brought to the mouth. */
function spoon(content: string): Scene {
  return function Spoon({ progress, appearance }) {
    const full = useAnimatedProps(() => ({ opacity: progress.get() < 0.62 ? 1 : 0 }));
    return (
      <Stage>
        <Drawing>
          <Portrait appearance={appearance} talking />
          <Path d="M8 146h40v50H8z" fill="#FFFFFF" {...inked} />
          <Path d="M8 158h40v22H8z" fill={content} {...inked} strokeWidth={3} />
        </Drawing>
        <Moving progress={progress} at={[0, 0.15, 0.55, 0.7, 1]} x={[30, 40, 100, 100, 150]} y={[150, 136, 124, 124, 170]}>
          <Path d="M106 100L190 122" {...inked} strokeWidth={12} />
          <Path d="M106 100L190 122" {...inked} stroke={clinic.metal} strokeWidth={5} />
          <Ellipse cx={100} cy={100} rx={16} ry={8} fill={clinic.metal} {...inked} strokeWidth={3.5} />
          <AnimatedPath d="M88 98q12-18 24 0z" fill={content} {...inked} strokeWidth={3} animatedProps={full} />
        </Moving>
      </Stage>
    );
  };
}

function Drinking({ progress, appearance }: SceneProps) {
  const level = useAnimatedProps(() => {
    const y = interpolate(progress.get(), [0.4, 0.95], [104, 148], 'clamp');
    return { y, height: 152 - y };
  });
  return (
    <Stage>
      <Drawing><Portrait appearance={appearance} talking /></Drawing>
      <Moving progress={progress} at={[0, 0.35, 1]} x={[170, 100, 100]} y={[170, 100, 100]}>
        <Path d="M103 126L132 108" {...detail} strokeWidth={8} />
        <Path d="M103 126L132 108" {...detail} stroke={clinic.highlight} strokeWidth={4} />
        <Path d="M116 96h52v50a10 10 0 0 1-10 10h-32a10 10 0 0 1-10-10z" fill="#FFFFFF" {...inked} />
        <AnimatedRect x={120} width={44} rx={5} fill={WATER} animatedProps={level} />
        <Path d="M116 112h12M116 126h12M116 140h12" {...detail} />
      </Moving>
    </Stage>
  );
}

function Cooling({ progress, appearance }: SceneProps) {
  const air = useAnimatedProps(() => {
    const shift = ((progress.get() * 4) % 1) * 26;
    return { d: `M${6 + shift} 40q10-8 20 0t20 0M${shift} 60q10-8 20 0t20 0M${6 + shift} 80q10-8 20 0t20 0` };
  });
  return (
    <Stage>
      <Drawing>
        <Portrait appearance={appearance} />
        <AnimatedPath {...detail} stroke="#FFFFFF" strokeWidth={5} animatedProps={air} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.35, 1]} x={[-30, 62, 62]} y={[190, 154, 154]}><CoolPack /></Moving>
      <Moving progress={progress} at={[0, 0.2, 0.55, 1]} x={[230, 230, 138, 138]} y={[190, 190, 154, 154]}><CoolPack /></Moving>
      <Moving progress={progress} at={[0, 0.4, 0.75, 1]} x={[100, 100, 100, 100]} y={[-40, -40, 58, 58]}><CoolPack wide /></Moving>
      <Drawing><Drip progress={progress} x={140} y={72} fall={60} /></Drawing>
    </Stage>
  );
}

function CoolPack({ wide = false }: { wide?: boolean }) {
  return (
    <>
      <Rect x={wide ? 66 : 80} y={88} width={wide ? 68 : 40} height={24} rx={8} fill={WATER} {...inked} />
      <Path d="M100 93v14M93 96.5l14 7M107 96.5l-14 7" {...detail} stroke="#FFFFFF" strokeWidth={3} />
    </>
  );
}

function Splinting(props: SceneProps) {
  return props.appearance.injuredLimb === 'leg' ? <AnkleWrap {...props} /> : <ArmSplint {...props} />;
}

function AnkleWrap({ progress, appearance }: SceneProps) {
  const wrap = (start: number) => () => {
    'worklet';
    return { strokeDashoffset: interpolate(progress.get(), [start, start + 0.14], [80, 0], 'clamp') };
  };
  const paths = ['M66 106l62 -8', 'M64 126l66 6', 'M72 148l54 -26', 'M96 164l22 -44'];
  const wraps = [useAnimatedProps(wrap(0.15)), useAnimatedProps(wrap(0.32)), useAnimatedProps(wrap(0.49)), useAnimatedProps(wrap(0.66))];
  return (
    <Stage>
      <Drawing>
        <Foot appearance={appearance} />
        {wraps.map((animatedProps, index) => (
          <G key={index}>
            <AnimatedPath d={paths[index]} stroke={INK} strokeWidth={18 + INK_EDGE} strokeDasharray={80} fill="none" animatedProps={animatedProps} />
            <AnimatedPath d={paths[index]} stroke="#FFFFFF" strokeWidth={18} strokeDasharray={80} fill="none" animatedProps={animatedProps} />
          </G>
        ))}
      </Drawing>
      <Moving progress={progress} at={[0, 0.15, 0.3, 0.32, 0.46, 0.49, 0.63, 0.66, 0.8, 1]} x={[210, 70, 130, 66, 130, 74, 126, 98, 118, 210]} y={[90, 110, 100, 128, 134, 150, 124, 164, 122, 60]}><GloveHand /></Moving>
    </Stage>
  );
}

function ArmSplint({ progress, appearance }: SceneProps) {
  const wrap = (start: number) => () => {
    'worklet';
    return { strokeDashoffset: interpolate(progress.get(), [start, start + 0.12], [60, 0], 'clamp') };
  };
  const wraps = [useAnimatedProps(wrap(0.4)), useAnimatedProps(wrap(0.53)), useAnimatedProps(wrap(0.66)), useAnimatedProps(wrap(0.79))];
  return (
    <Stage>
      <Moving progress={progress} at={[0, 0.35, 1]} x={[100, 100, 100]} y={[210, 122, 122]}>
        <Rect x={44} y={60} width={150} height={78} rx={12} fill={clinic.wood} {...inked} />
      </Moving>
      <Drawing>
        <Forearm appearance={appearance} />
        {wraps.map((animatedProps, index) => (
          <G key={index}>
            <AnimatedPath d={`M${86 + index * 22} 90l8 58`} stroke={INK} strokeWidth={15 + INK_EDGE} strokeDasharray={60} fill="none" animatedProps={animatedProps} />
            <AnimatedPath d={`M${86 + index * 22} 90l8 58`} stroke="#FFFFFF" strokeWidth={15} strokeDasharray={60} fill="none" animatedProps={animatedProps} />
          </G>
        ))}
      </Drawing>
      <Moving progress={progress} at={[0, 0.38, 0.46, 0.59, 0.72, 0.9, 1]} x={[200, 90, 96, 118, 140, 164, 210]} y={[210, 96, 152, 152, 152, 152, 210]}><GloveHand /></Moving>
    </Stage>
  );
}

function Activity({ progress, appearance }: SceneProps) {
  const lift = { at: [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1], x: [100, 100, 100, 100, 100, 100, 100], y: [130, 74, 130, 74, 130, 74, 130] };
  return (
    <Stage>
      <Drawing><G transform="translate(0 20)"><Portrait appearance={appearance} /></G></Drawing>
      <Moving progress={progress} {...lift}>
        <Path d="M20 100h160" {...inked} strokeWidth={12} />
        <Path d="M20 100h160" {...inked} stroke={clinic.metal} strokeWidth={5} />
        <Path d="M12 74h16v52H12zM172 74h16v52h-16zM0 84h12v32H0zM188 84h12v32h-12z" fill="#4B5363" {...inked} />
        <Circle cx={56} cy={100} r={14} fill={appearance.skin} {...inked} />
        <Circle cx={144} cy={100} r={14} fill={appearance.skin} {...inked} />
      </Moving>
    </Stage>
  );
}

/** Clean water or saline over a basin. Used for eyes, burns, cuts and teeth, so no body part is shown. */
function Rinsing({ progress }: SceneProps) {
  const stream = useAnimatedProps(() => {
    const p = progress.get();
    return { opacity: p > 0.3 && p < 0.85 ? 1 : 0, strokeDashoffset: -p * 160 };
  });
  const level = useAnimatedProps(() => ({ ry: interpolate(progress.get(), [0.35, 0.85], [2, 13], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        <Path d="M22 142h156c-4 34-28 48-78 48s-74-14-78-48z" fill={clinic.metal} {...inked} />
        <Ellipse cx={100} cy={142} rx={78} ry={18} fill="#FFFFFF" {...inked} />
        <AnimatedEllipse cx={100} cy={144} rx={62} fill={WATER} animatedProps={level} />
        <AnimatedPath d="M98 78v64" stroke={INK} strokeWidth={13} strokeLinecap="round" animatedProps={stream} />
        <AnimatedPath d="M98 78v64" stroke={WATER} strokeWidth={8} strokeLinecap="round" animatedProps={stream} />
        <AnimatedPath d="M98 78v64" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 14" animatedProps={stream} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.25, 0.85, 1]} x={[210, 100, 100, 210]} y={[-20, 76, 76, -20]}>
        <G transform="rotate(-125 100 100)">
          <Path d="M94 100h12v-14H94z" fill="#FFFFFF" {...inked} strokeWidth={3} />
          <Path d="M82 32h36v40q0 14-14 14h-8q-14 0-14-14z" fill="#FFFFFF" {...inked} />
          <Path d="M82 44h36v20H82z" fill={WATER} {...inked} strokeWidth={3} />
        </G>
      </Moving>
    </Stage>
  );
}

/** The part being treated: the injured limb, or a forearm. */
const limbOf = (appearance: PatientAppearance) =>
  appearance.injuredLimb === 'leg'
    ? { limb: <Foot appearance={appearance} />, x: 104, y: 136 }
    : { limb: <Forearm appearance={appearance} />, x: 104, y: 118 };

/** Gauze is laid on and taped down. */
function WoundCare({ progress, appearance }: SceneProps) {
  const { limb, x, y } = limbOf(appearance);
  const tape = useAnimatedProps(() => ({ opacity: progress.get() > 0.72 ? 1 : 0 }));
  return (
    <Stage>
      <Drawing>{limb}</Drawing>
      {/* Wipe first, then cover. */}
      <Moving progress={progress} at={[0, 0.12, 0.2, 0.28, 0.36, 0.48, 1]} x={[-40, x - 16, x + 16, x - 16, x + 16, -60, -60]} y={[60, y, y, y, y, 60, 60]}>
        <Path d="M84 88q16-12 32 0v22q-16 10-32 0z" fill={clinic.paper} {...inked} strokeWidth={3} />
      </Moving>
      <Moving progress={progress} at={[0, 0.45, 0.65, 1]} x={[230, 230, x, x]} y={[40, 40, y, y]}>
        <Rect x={78} y={84} width={44} height={32} rx={5} fill="#FFFFFF" {...inked} />
        <Path d="M86 93h28M86 100h28M86 107h28M93 88v24M100 88v24M107 88v24" {...detail} strokeWidth={1.5} strokeOpacity={0.4} />
      </Moving>
      <Drawing>
        <AnimatedPath d={`M${x - 30} ${y - 14}h14v28h-14zM${x + 16} ${y - 14}h14v28h-14z`} fill={clinic.paper} {...inked} strokeWidth={3} animatedProps={tape} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.45, 0.65, 0.72, 0.8, 1]} x={[230, 230, x, x - 22, x + 22, 220]} y={[60, 60, y + 14, y + 10, y + 10, 200]}><GloveHand /></Moving>
    </Stage>
  );
}

/** A cool pack over a cloth, so it never touches bare skin. */
function ColdPack(props: SceneProps) {
  return <LocalPack {...props} pack={<CoolPack wide />} />;
}
function WarmPack(props: SceneProps) {
  return <LocalPack {...props} pack={<><Rect x={66} y={88} width={68} height={24} rx={8} fill="#E8743B" {...inked} /><Path d="M84 106q-5-6 0-11M100 106q-5-6 0-11M116 106q-5-6 0-11" {...detail} stroke="#FFFFFF" strokeWidth={3} /></>} />;
}
function LocalPack({ progress, appearance, pack }: SceneProps & { pack: ReactElement }) {
  const { limb, x, y } = limbOf(appearance);
  return (
    <Stage>
      <Drawing>{limb}</Drawing>
      <Moving progress={progress} at={[0, 0.3, 1]} x={[-60, x, x]} y={[40, y, y]}>
        <Path d="M60 84q40-10 80 0v32q-40 10-80 0z" fill="#FFFFFF" {...inked} />
        <Path d="M68 90v24M132 90v24" {...detail} stroke={clinic.highlight} strokeWidth={3} />
      </Moving>
      <Moving progress={progress} at={[0, 0.35, 0.6, 1]} x={[x, x, x, x]} y={[-40, -40, y - 4, y - 4]}>{pack}</Moving>
      <Moving progress={progress} at={[0, 0.35, 0.6, 0.8, 1]} x={[x + 20, x + 20, x + 20, x + 20, 230]} y={[-20, -20, y + 8, y + 8, 200]}><GloveHand /></Moving>
    </Stage>
  );
}

/** Something from a tube that is spread on the skin. */
function cream(tube: string, color: string): Scene {
  return function Cream({ progress, appearance }) {
    const { limb, x, y } = limbOf(appearance);
    const blob = useAnimatedProps(() => {
      const p = progress.get();
      return {
        rx: interpolate(p, [0.2, 0.35, 0.45, 0.9], [0, 8, 8, 34], 'clamp'),
        ry: interpolate(p, [0.2, 0.35, 0.45, 0.9], [0, 6, 6, 12], 'clamp'),
        opacity: interpolate(p, [0.2, 0.45, 0.95], [1, 1, 0.45], 'clamp'),
      };
    });
    return (
      <Stage>
        <Drawing>
          {limb}
          <AnimatedEllipse cx={x} cy={y} fill={color} {...inked} strokeWidth={2} animatedProps={blob} />
        </Drawing>
        <Moving progress={progress} at={[0, 0.18, 0.36, 0.5, 1]} x={[190, x + 6, x + 6, 230, 230]} y={[-20, y - 10, y - 10, -30, -30]}>
          <G transform="rotate(35 100 100)">
            <Path d="M93 86h14v14H93z" fill="#FFFFFF" {...inked} strokeWidth={3} />
            <Path d="M86 86h28l8-58H78z" fill={tube} {...inked} />
            <Path d="M76 20h48v10H76z" fill="#FFFFFF" {...inked} strokeWidth={3} />
            <Path d="M89 46h22M90 56h18" {...detail} stroke="#FFFFFF" strokeWidth={4} />
          </G>
        </Moving>
        <Moving progress={progress} at={[0, 0.42, 0.5, 0.6, 0.7, 0.8, 0.9, 1]} x={[-60, -60, x, x + 22, x - 20, x + 22, x - 18, x]} y={[200, 200, y, y - 4, y + 4, y + 4, y - 4, y]}><GloveHand /></Moving>
      </Stage>
    );
  };
}

function NasalDrops({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing><Portrait appearance={appearance} /></Drawing>
      <Moving progress={progress} at={[0, 0.3, 0.55, 0.7, 1]} x={[190, 94, 94, 108, 108]} y={[190, 112, 112, 112, 112]}>
        <G transform="translate(0 6)">
          <Path d="M96 100h8l4 22H92z" fill="#FFFFFF" {...inked} strokeWidth={3} />
          <Path d="M84 122h32v44a6 6 0 0 1-6 6H90a6 6 0 0 1-6-6z" fill="#4A90D9" {...inked} />
          <Path d="M84 134h32v18H84z" fill="#FFFFFF" {...inked} strokeWidth={3} />
        </G>
      </Moving>
    </Stage>
  );
}

/** Powder is shaken over a clean, dry foot. */
function FootPowder({ progress, appearance }: SceneProps) {
  const dust = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.25, 0.8], [0, 0.85], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        <Foot appearance={appearance} />
        <AnimatedPath d="M74 132h.1M88 126h.1M100 134h.1M114 128h.1M126 138h.1M82 144h.1M108 146h.1M94 116h.1M120 118h.1" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" animatedProps={dust} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.2, 0.35, 0.5, 0.65, 0.8, 1]} x={[210, 100, 88, 112, 88, 100, 220]} y={[-20, 62, 70, 62, 70, 62, -20]}>
        <G transform="rotate(200 100 60)">
          <Path d="M82 34h36v58a8 8 0 0 1-8 8H90a8 8 0 0 1-8-8z" fill="#FFFFFF" {...inked} />
          <Path d="M82 52h36v26H82z" fill="#4A90D9" {...inked} strokeWidth={3} />
          <Path d="M86 20h28v14H86z" fill={clinic.metal} {...inked} strokeWidth={3} />
        </G>
      </Moving>
    </Stage>
  );
}

/** Fingers press the soft part of the nose, with the head leaning forward. */
function NosePressure({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing>
        <G transform="translate(0 14) rotate(8 100 170)"><Portrait appearance={appearance} /></G>
      </Drawing>
      <Moving progress={progress} at={[0, 0.25, 1]} x={[110, 110, 110]} y={[240, 150, 150]}>
        <Path d="M74 98l24-8 28 8-4 26-22 8-24-10z" fill="#FFFFFF" {...inked} strokeWidth={3} />
        <Path d="M86 104l26 12M88 116l22-10" {...detail} stroke={clinic.metal} />
      </Moving>
      <Moving progress={progress} at={[0, 0.3, 0.45, 0.6, 0.75, 0.9, 1]} x={[230, 120, 116, 118, 116, 118, 116]} y={[210, 128, 128, 128, 128, 128, 128]}>
        <GloveFingers />
      </Moving>
    </Stage>
  );
}

/** A small amount of cream is dabbed on the lip with a clean applicator. */
function LipCream({ progress, appearance }: SceneProps) {
  const dot = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.45, 0.6], [0, 0.9], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        <Portrait appearance={appearance} />
        <AnimatedEllipse cx={108} cy={LIP_Y} rx={6} ry={3.5} fill="#FFFFFF" {...inked} strokeWidth={1.5} animatedProps={dot} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.35, 0.5, 0.6, 0.7, 0.8, 1]} x={[220, 110, 107, 112, 107, 112, 200]} y={[220, LIP_Y + 4, LIP_Y, LIP_Y + 2, LIP_Y, LIP_Y + 2, 220]}>
        <Path d="M100 100l50 56" {...inked} strokeWidth={9} />
        <Path d="M100 100l50 56" {...inked} stroke="#FFFFFF" strokeWidth={4} />
        <Ellipse cx={102} cy={102} rx={8} ry={6} transform="rotate(48 102 102)" fill="#FFFFFF" {...inked} strokeWidth={3} />
      </Moving>
    </Stage>
  );
}

/** Hands being washed with soap. */
function HandWashing({ progress, appearance }: SceneProps) {
  const bubble = (delay: number) => () => {
    'worklet';
    const phase = (progress.get() * 3 + delay) % 1;
    return { cy: 120 - phase * 50, r: 4 + phase * 6, opacity: progress.get() > 0.2 ? 1 - phase : 0 };
  };
  const bubbles = [useAnimatedProps(bubble(0)), useAnimatedProps(bubble(0.35)), useAnimatedProps(bubble(0.7))];
  const at = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
  const rub = [0, 8, -8, 8, -8, 8, -8, 0];
  return (
    <Stage>
      <Drawing>
        <Path d="M10 158h180c-4 24-30 36-90 36s-86-12-90-36z" fill="#FFFFFF" {...inked} />
        <Path d="M100 -10v34h-6v16h24V24h-6V-10z" fill={clinic.metal} {...inked} />
        <Path d="M106 40v116" stroke={WATER} strokeWidth={10} strokeLinecap="round" strokeOpacity={0.8} />
        <Drip progress={progress} x={106} y={44} fall={100} />
      </Drawing>
      <Moving progress={progress} at={at} x={rub.map((by) => 88 + by)} y={rub.map((by) => 118 + by / 2)}>
        <Path d="M-20 82h72v36h-72z" fill={appearance.shirt} {...inked} />
        <Path d="M50 88h40c22-6 40-2 42 6s-10 10-20 8c10 2 10 14-2 14H50z" fill={appearance.skin} {...inked} />
      </Moving>
      <Moving progress={progress} at={at} x={rub.map((by) => 112 - by)} y={rub.map((by) => 126 - by / 2)}>
        <Path d="M148 82h72v36h-72z" fill={appearance.shirt} {...inked} />
        <Path d="M150 88h-40c-22-6-40-2-42 6s10 10 20 8c-10 2-10 14 2 14h60z" fill={appearance.skin} {...inked} />
      </Moving>
      <Drawing>
        {bubbles.map((animatedProps, index) => (
          <AnimatedCircle key={index} cx={76 + index * 28} fill="#FFFFFF" fillOpacity={0.8} {...inked} strokeWidth={2} animatedProps={animatedProps} />
        ))}
      </Drawing>
    </Stage>
  );
}

const crossedOut = 'M62 58L138 122';
const dumbbell = <Path d="M78 90h44M72 74v32M64 80v20M128 74v32M136 80v20" {...detail} strokeWidth={8} />;
const boot = <Path d="M82 62h26v34l24 8q8 4 6 14H82zM82 110h56M92 74h16M92 84h16" {...detail} strokeWidth={5} />;

const cigarette = <Path d="M66 92h50v12H66zM116 92h16v12h-16zM136 84q8-10 0-20" {...detail} strokeWidth={5} />;
const meal = <Path d="M70 92h60q-4 26-30 26t-30-26zM86 84q-6-8 0-16M100 84q-6-8 0-16M114 84q-6-8 0-16" {...detail} strokeWidth={5} />;
const exercise = <Path d="M74 74h.1M74 84v22l-10 18M74 106l20-2 6 20M74 92l22-4M112 76v40M112 76l8 8M112 76l-8 8" {...detail} strokeWidth={5} />;

const scratch = <Path d="M78 116V86q0-6 6-6t6 6V72q0-6 6-6t6 6v-2q0-6 6-6t6 6v8q0-5 5-5t5 5v20q0 18-18 18z" {...detail} strokeWidth={5} />;
const sock = <Path d="M86 58h26v30l18 10q10 6 4 16-4 6-12 4l-30-8q-8-2-8-12zM86 70h26" {...detail} strokeWidth={5} />;
const nail = <Path d="M76 118V82q0-24 24-24t24 24v36M86 92V74h28v18q-14 6-28 0zM80 66h40" {...detail} strokeWidth={5} />;
const cottonBud = <Path d="M72 112L128 68M70 114q-6-2-4-8t10-4q4 4 2 8t-8 4zM130 66q6 2 4 8t-10 4q-4-4-2-8t8-4z" {...detail} strokeWidth={5} />;
const nose = <Path d="M104 58c2 18-20 28-18 42 0 10 12 12 20 8 6 4 16 2 14-8M98 106v12" {...detail} strokeWidth={5} />;
const lens = <Path d="M66 90q34-34 68 0-34 34-68 0zM88 90a12 12 0 1 0 24 0 12 12 0 1 0-24 0" {...detail} strokeWidth={5} />;
const loudspeaker = <Path d="M70 82h14l20-16v48L84 98H70zM114 78q8 12 0 24M124 70q14 20 0 40" {...detail} strokeWidth={5} />;
const clock = <Path d="M74 90a26 26 0 1 0 52 0 26 26 0 1 0-52 0M100 74v16l12 8" {...detail} strokeWidth={5} />;
const apple = <Path d="M100 74c-22-12-32 8-26 24 6 18 16 22 26 16 10 6 20 2 26-16 6-16-4-36-26-24zM100 74q0-12 10-16" {...detail} strokeWidth={5} />;

/** A pillow goes under the limb. */
function Elevation({ progress, appearance }: SceneProps) {
  const { limb } = limbOf(appearance);
  return (
    <Stage>
      <Moving progress={progress} at={[0, 0.2, 0.6, 1]} x={[100, 100, 100, 100]} y={[130, 130, 72, 72]}>{limb}</Moving>
      <Moving progress={progress} at={[0, 0.25, 0.6, 1]} x={[100, 100, 100, 100]} y={[190, 190, 100, 100]}>
        <Rect x={4} y={148} width={192} height={60} rx={24} fill="#FFFFFF" {...inked} />
        <Path d="M26 166q20-8 40 0M134 166q20-8 40 0" {...detail} />
      </Moving>
    </Stage>
  );
}

/** Two fingers on the limb, feeling the pulse and then the skin. */
function RecheckLimb({ progress, appearance }: SceneProps) {
  const { limb, x, y } = limbOf(appearance);
  return (
    <Stage>
      <Drawing>
        {limb}
        <Rings progress={progress} x={x} y={y - 6} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.2, 0.55, 0.7, 1]} x={[130, x + 4, x + 4, x - 40, x - 40]} y={[200, y, y, y, y]}><GloveFingers /></Moving>
    </Stage>
  );
}

/** The light goes down. */
function DarkRoom({ progress, appearance }: SceneProps) {
  const dark = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.2, 0.7], [0, 0.72], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        <Rect width={200} height={200} rx={16} fill="#8FB4C6" />
        <Portrait appearance={appearance} />
        <AnimatedRect width={200} height={200} rx={16} fill="#06121F" animatedProps={dark} />
        <Path d="M172 18a18 18 0 1 0 12 30 15 15 0 1 1-12-30z" fill="#F4E3A1" {...inked} strokeWidth={3} />
      </Drawing>
    </Stage>
  );
}

/** From leaning back to sitting straight. */
function SitUp({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing>
        <Rect x={34} y={26} width={132} height={190} rx={26} fill="#3B4754" {...inked} />
        <Path d="M48 62q52-18 104 0" {...detail} stroke="#8D9BAA" />
      </Drawing>
      <Moving progress={progress} at={[0, 0.2, 0.6, 1]} x={[100, 100, 100, 100]} y={[150, 150, 104, 104]}><Portrait appearance={appearance} /></Moving>
      <Drawing><Path d="M184 120V56M172 70l12-16 12 16" {...detail} stroke={clinic.highlight} strokeWidth={7} /></Drawing>
    </Stage>
  );
}

/** Steady pressure on a pad. Shown without the body, since the place differs. */
function GauzePressure({ progress }: SceneProps) {
  return (
    <Stage>
      <Drawing>
        <Rect x={40} y={104} width={120} height={60} rx={10} fill="#FFFFFF" {...inked} />
        <Path d="M56 104v60M76 104v60M96 104v60M116 104v60M136 104v60M40 124h120M40 144h120" {...detail} strokeOpacity={0.3} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.3, 0.45, 0.6, 0.75, 1]} x={[190, 104, 104, 104, 104, 104]} y={[-20, 116, 122, 118, 122, 120]}><GloveHand /></Moving>
    </Stage>
  );
}

/** Held by its crown and placed in a cup, so that the root does not dry. */
function ToothSaving({ progress }: SceneProps) {
  return (
    <Stage>
      <Drawing><Path d="M52 84h96l-10 96H62z" fill="#FFFFFF" fillOpacity={0.5} {...inked} /></Drawing>
      <Moving progress={progress} at={[0, 0.3, 0.6, 1]} x={[150, 100, 100, 100]} y={[10, 30, 128, 128]}>
        <Path d="M84 84q16-8 32 0c6 10-2 18-4 26l-4 20q-4 4-6-4l-2-12-2 12q-2 8-6 4l-4-20c-2-8-10-16-4-26z" fill="#FFFDF5" {...inked} strokeWidth={3} />
      </Moving>
      <Drawing><Path d="M56 112h88l-7 66H63z" fill="#F7FBFF" fillOpacity={0.7} {...inked} strokeWidth={2.5} /></Drawing>
    </Stage>
  );
}

/** A dashed line on the skin. What is inside it is not shown, so it says nothing about the patient. */
function BorderMarking({ progress, appearance }: SceneProps) {
  const { limb, x, y } = limbOf(appearance);
  const shown = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.25, 0.85], [0, 1], 'clamp') }));
  return (
    <Stage>
      <Drawing>
        {limb}
        <AnimatedEllipse cx={x} cy={y} rx={26} ry={15} {...detail} stroke="#2F55C8" strokeWidth={4} strokeDasharray="7 6" animatedProps={shown} />
      </Drawing>
      <Moving progress={progress} at={[0, 0.2, 0.35, 0.5, 0.65, 0.85, 1]} x={[210, x - 26, x, x + 26, x, x - 26, 220]} y={[-20, y, y - 15, y, y + 15, y, -20]}>
        <Path d="M100 100l8-18 42-50 14 12-42 50z" fill="#2F55C8" {...inked} strokeWidth={3} />
      </Moving>
    </Stage>
  );
}

/** A page of advice that is explained line by line. */
function leaflet(icon: ReactElement, crossed = false): Scene {
  return function Leaflet({ progress }) {
    const cross = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.get(), [0.12, 0.35], [102, 0], 'clamp') }));
    const lines = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.get(), [0.3, 0.9], [216, 0], 'clamp') }));
    return (
      <Stage>
        <Drawing>
          <Path d="M36 22h128v164H36z" fill="#FFFFFF" {...inked} />
          <Path d="M76 36h48" {...detail} stroke={clinic.highlight} strokeWidth={6} />
          {icon}
          {crossed && <AnimatedPath d={crossedOut} stroke="#D93636" strokeWidth={9} strokeLinecap="round" strokeDasharray={102} animatedProps={cross} />}
          <AnimatedPath d="M52 142h72M52 155h72M52 168h72" {...detail} strokeWidth={4} strokeDasharray={216} animatedProps={lines} />
        </Drawing>
        <Moving progress={progress} at={[0, 0.25, 0.5, 0.7, 0.9, 1]} x={[190, 130, 130, 130, 130, 170]} y={[190, 140, 142, 155, 168, 200]}><GloveHand /></Moving>
      </Stage>
    );
  };
}

/** A short exemption slip that is stamped. */
function exemption(icon: ReactElement): Scene {
  return function Exemption({ progress }) {
    const cross = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.get(), [0.12, 0.35], [102, 0], 'clamp') }));
    const stamp = useAnimatedProps(() => ({ opacity: progress.get() > 0.62 ? 1 : 0 }));
    return (
      <Stage>
        <Drawing>
          <Path d="M36 22h128v164H36z" fill="#FFFFFF" {...inked} />
          <Path d="M76 36h48" {...detail} stroke={clinic.highlight} strokeWidth={6} />
          {icon}
          <AnimatedPath d={crossedOut} stroke="#D93636" strokeWidth={9} strokeLinecap="round" strokeDasharray={102} animatedProps={cross} />
          <Path d="M52 140h40M52 154h28" {...detail} strokeWidth={4} />
          <AnimatedPath d="M106 154a18 18 0 1 0 36 0 18 18 0 1 0-36 0M116 154l6 7 11-14" {...detail} stroke="#3C9D5D" strokeWidth={5} animatedProps={stamp} />
        </Drawing>
        <Moving progress={progress} at={[0, 0.4, 0.58, 0.64, 0.8, 1]} x={[220, 220, 124, 124, 220, 220]} y={[60, 60, 150, 154, 90, 90]}>
          <Path d="M78 90h44v12H78z" fill="#3C9D5D" {...inked} />
          <Path d="M92 60h16v30H92z" fill={clinic.wood} {...inked} />
          <Circle cx={100} cy={52} r={13} fill={clinic.wood} {...inked} />
        </Moving>
      </Stage>
    );
  };
}

/** How each treatment is given. It plays the same way whether or not the treatment suits the patient. */
export const treatmentScenes: Record<TreatmentId, Scene> = {
  'treat.nilByMouth': Fasting,
  'treat.rest': Rest,
  'treat.monitoring': Monitoring,
  'treat.dipyrone': tablets('#3E7CC0', roundTablet),
  'treat.paracetamol': tablets('#E4572E', capsule('#E4572E', '#FFFFFF')),
  'treat.lozenges': tablets('#F2C14E', lozenge),
  'treat.antiseptic': cream('#8A4B2A', '#B9682F'),
  'treat.footPowder': FootPowder,
  'treat.vaseline': LipCream,
  'treat.sunscreen': cream('#E08A2C', '#FFFFFF'),
  'treat.dietAdvice': leaflet(meal),
  'treat.smokingAdvice': leaflet(cigarette, true),
  'treat.rehabSheet': leaflet(exercise),
  'treat.scratchAdvice': leaflet(scratch, true),
  'treat.footAdvice': leaflet(sock),
  'treat.nailAdvice': leaflet(nail),
  'treat.earAdvice': leaflet(cottonBud, true),
  'treat.noseAdvice': leaflet(nose, true),
  'treat.lensAdvice': leaflet(lens, true),
  'treat.noiseAdvice': leaflet(loudspeaker, true),
  'treat.bladderAdvice': leaflet(clock),
  'treat.fiberAdvice': leaflet(apple),
  'treat.refluxAdvice': leaflet(meal),
  'treat.intravenousAccess': IntravenousAccess,
  'treat.oxygen': Oxygen,
  'treat.inhaler': Inhaler,
  'treat.aspirin': tablets('#3C9D5D', roundTablet),
  'treat.epinephrine': AutoInjector,
  'treat.oralGlucose': spoon('#FFFFFF'),
  'treat.oralFluids': Drinking,
  'treat.laxative': spoon('#E9C95B'),
  'treat.antidiarrheal': tablets('#4A90D9', capsule('#4A90D9', MEDICINE)),
  'treat.antacid': tablets('#3BB3A0', roundTablet),
  'treat.cooling': Cooling,
  'treat.immobilization': Splinting,
  'treat.activity': Activity,
  'treat.rinsing': Rinsing,
  'treat.woundCare': WoundCare,
  'treat.localCooling': ColdPack,
  'treat.warming': WarmPack,
  'treat.elevation': Elevation,
  'treat.recheckLimb': RecheckLimb,
  'treat.supportBandage': AnkleWrap,
  'treat.noWalking': leaflet(boot, true),
  'treat.sitUp': SitUp,
  'treat.darkRoom': DarkRoom,
  'treat.gauzePressure': GauzePressure,
  'treat.toothSaving': ToothSaving,
  'treat.borderMarking': BorderMarking,
  'treat.painGel': cream('#4A90D9', '#D8F1FB'),
  'treat.antifungal': cream('#3C9D5D', '#FFFFFF'),
  'treat.soothingLotion': cream('#F4A6B7', '#F9CBD5'),
  'treat.nasalDrops': NasalDrops,
  'treat.hygieneAdvice': HandWashing,
  'treat.restExemption': exemption(dumbbell),
  'treat.shoeExemption': exemption(boot),
  'treat.nosePressure': NosePressure,
  'treat.antiviral': LipCream,
};

/** A visit note being written, signed and stamped. */
export function Documentation({ progress }: Pick<SceneProps, 'progress'>) {
  const LINE = 104;
  const line = (index: number) => () => {
    'worklet';
    return { strokeDashoffset: interpolate(progress.get(), [index * 0.14, index * 0.14 + 0.13], [LINE, 0], 'clamp') };
  };
  const lines = [useAnimatedProps(line(0)), useAnimatedProps(line(1)), useAnimatedProps(line(2)), useAnimatedProps(line(3))];
  const signature = useAnimatedProps(() => ({ strokeDashoffset: interpolate(progress.get(), [0.58, 0.74], [90, 0], 'clamp') }));
  const stamp = useAnimatedProps(() => ({ opacity: progress.get() > 0.86 ? 1 : 0 }));
  // The pen follows the end of the line that is being written.
  const at = [0, 0.13, 0.14, 0.27, 0.28, 0.41, 0.42, 0.55, 0.58, 0.74, 0.84, 1];
  const x = [48, 152, 48, 152, 48, 152, 48, 152, 52, 104, 230, 230];
  const y = [66, 66, 84, 84, 102, 102, 120, 120, 154, 150, 200, 200];
  return (
    <Stage>
      <Drawing>
        <Rect x={24} y={18} width={152} height={176} rx={12} fill={clinic.wood} {...inked} />
        <Path d="M36 32h128v152H36z" fill="#FFFFFF" {...inked} strokeWidth={3} />
        <Path d="M76 10h48v22H76z" fill={clinic.metal} {...inked} />
        <Path d="M48 48h40" {...detail} stroke={clinic.highlight} strokeWidth={6} />
        {lines.map((animatedProps, index) => (
          <AnimatedPath key={index} d={`M48 ${66 + index * 18}h${LINE}`} {...detail} strokeWidth={4} strokeDasharray={LINE} animatedProps={animatedProps} />
        ))}
        <AnimatedPath d="M52 156c8-18 14-14 10 0 8-14 14-12 12 0 8-10 14-10 14-2l16-2" {...detail} stroke="#2F5FB3" strokeWidth={4} strokeDasharray={90} animatedProps={signature} />
        <AnimatedPath d="M118 156a18 18 0 1 0 36 0 18 18 0 1 0-36 0M128 156l6 7 11-14" {...detail} stroke="#3C9D5D" strokeWidth={5} animatedProps={stamp} />
      </Drawing>
      <Moving progress={progress} at={at} x={x} y={y}>
        <G transform="rotate(35 100 100)">
          <Path d="M100 100l-7-16h14z" fill={INK} {...inked} strokeWidth={2} />
          <Path d="M93 22h14v62H93z" fill="#4A90D9" {...inked} />
          <Path d="M93 12h14v12H93z" fill={clinic.metal} {...inked} strokeWidth={3} />
        </G>
      </Moving>
    </Stage>
  );
}

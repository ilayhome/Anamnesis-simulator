import type { ReactElement } from 'react';
import Animated, { interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { clinic, detail, INK, INK_EDGE, inked, SHADOW_OPACITY } from '@/components/drawing/comic';
import { Drawing, Forearm, GLOVE, GloveHand, Moving, Portrait, Stage } from '@/components/drawing/parts';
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

/** Powder is stirred into a glass of water. */
function Dissolving({ progress }: SceneProps) {
  const mixed = useAnimatedProps(() => ({ opacity: interpolate(progress.get(), [0.35, 0.8], [0, 0.8], 'clamp') }));
  const bubbles = (delay: number) => () => {
    'worklet';
    const phase = (progress.get() * 3 + delay) % 1;
    return { cy: 164 - phase * 56, opacity: progress.get() > 0.4 ? 1 - phase : 0 };
  };
  const first = useAnimatedProps(bubbles(0));
  const second = useAnimatedProps(bubbles(0.4));
  const third = useAnimatedProps(bubbles(0.7));
  return (
    <Stage>
      <Drawing>
        <Path d="M56 82h88l-10 104H66z" fill="#FFFFFF" fillOpacity={0.6} {...inked} />
        <Path d="M60 104h80l-7 78H67z" fill={WATER} />
        <AnimatedPath d="M60 104h80l-7 78H67z" fill="#F0E2B8" animatedProps={mixed} />
        <AnimatedCircle cx={84} r={5} fill="#FFFFFF" {...inked} strokeWidth={2.5} animatedProps={first} />
        <AnimatedCircle cx={104} r={4} fill="#FFFFFF" {...inked} strokeWidth={2.5} animatedProps={second} />
        <AnimatedCircle cx={120} r={6} fill="#FFFFFF" {...inked} strokeWidth={2.5} animatedProps={third} />
        <Drip progress={progress} x={92} y={66} fall={34} color="#F0E2B8" />
      </Drawing>
      <Moving progress={progress} at={[0, 0.2, 0.7, 1]} x={[150, 100, 104, 170]} y={[-10, 40, 40, -20]}>
        <G transform="rotate(200 100 100)">
          <Path d="M80 68h44v58H80z" fill="#9C7BD0" {...inked} />
          <Path d="M88 84h28M88 94h20" {...detail} stroke="#FFFFFF" strokeWidth={4} />
          <Path d="M80 126l22-6 22 6" {...detail} strokeWidth={4} />
        </G>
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
        <Path d="M20 176h170v30H20z" fill={clinic.bed} {...inked} />
        <Path d="M72 -10v110c0 20-4 30-4 46 0 18 10 26 28 26h72c18 0 20-20 4-26l-40-18c-8-6-8-18-8-30V-10z" fill={appearance.skin} {...inked} />
        <Path d="M62 -10h72v52H62z" fill={appearance.trousers} {...inked} />
        <Path d="M158 158l4 10M170 160l2 8M104 126q8 4 4 12" {...detail} />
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

/** How each treatment is given. It plays the same way whether or not the treatment suits the patient. */
export const treatmentScenes: Record<TreatmentId, Scene> = {
  'treat.nilByMouth': Fasting,
  'treat.rest': Rest,
  'treat.monitoring': Monitoring,
  'treat.analgesia': tablets('#E4572E', capsule('#E4572E', '#FFFFFF')),
  'treat.intravenousAccess': IntravenousAccess,
  'treat.oxygen': Oxygen,
  'treat.inhaler': Inhaler,
  'treat.aspirin': tablets('#3C9D5D', roundTablet),
  'treat.epinephrine': AutoInjector,
  'treat.oralGlucose': spoon('#FFFFFF'),
  'treat.oralFluids': Drinking,
  'treat.laxative': Dissolving,
  'treat.antidiarrheal': tablets('#4A90D9', capsule('#4A90D9', MEDICINE)),
  'treat.antacid': spoon('#F4A6B7'),
  'treat.cooling': Cooling,
  'treat.immobilization': Splinting,
  'treat.activity': Activity,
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

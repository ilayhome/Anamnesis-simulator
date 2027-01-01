import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { clinic, detail, inked } from '@/components/drawing/comic';
import { Drawing, Stage } from '@/components/drawing/parts';

import { BLOOD, Glow, Layer, PUS, SORE, type FindingProps, type FindingScene } from './layers';

/*
 * What happens inside the body. Shown only in the debriefing: nobody can see
 * this in the clinic. Simplified drawings, not real images.
 */

const NIGHT = '#0E2233';
const BONE = '#DCE9F2';
const BODY = '#1F4460';
const PINK = '#E58A8C';
const AIR = '#8ED6F8';
const bone = { fill: BONE, ...inked, strokeWidth: 2.5 } as const;
const dots = (points: string) => points.split(' ').map((point) => `M${point.replace(',', ' ')}h.1`).join('');

function Inside({ children, still }: { children?: ReactNode; still: ReactNode }) {
  return (
    <Stage>
      <Drawing>
        <Rect width={200} height={200} fill={NIGHT} />
        {still}
      </Drawing>
      {children}
    </Stage>
  );
}

/** Nothing is wrong here. */
const AllWell = ({ progress, at: [x, y] = [160, 50] }: { progress: FindingProps['progress']; at?: readonly [number, number] }) => (
  <Layer progress={progress} show={[0.35, 0.55]} grow={0.5} origin={[x, y]}>
    <Circle cx={x} cy={y} r={22} fill="#3C9D5D" {...inked} />
    <Path d={`M${x - 11} ${y + 1}l8 8 14-17`} {...detail} stroke="#FFFFFF" strokeWidth={5} />
  </Layer>
);

const Torso = () => <Path d="M34 210c-2-50-10-90-4-124 4-24 30-32 50-38V-10h40v58c20 6 46 14 50 38 6 34-2 74-4 124z" fill={BODY} stroke="#3C7397" strokeWidth={3} />;

/* Bones. */

const Crack = ({ d }: { d: string }) => <Path d={d} {...detail} stroke={SORE} strokeWidth={4} />;

/** The end of the radius breaks off and moves. */
function WristFracture({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          <Path d="M58 210V150q-6-18 8-20 14 2 8 20v60z" {...bone} />
          <Path d="M96 210V134l40-4v80z" {...bone} />
          {[[74, 96, 13], [98, 90, 14], [122, 94, 13], [84, 72, 12], [108, 68, 12], [130, 74, 10]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} {...bone} />)}
          <Path d="M70 58L60-10h16l8 66zM92 54V-10h16v62zM116 54l8-64h16l-10 68zM140 72l34-44 12 10-36 46z" {...bone} />
        </>
      }
    >
      <Layer progress={progress} show={[0, 0.05]} opacity={[1, 1]} origin={[116, 126]} move={{ at: [0.3, 0.4], x: [0, 9], y: [0, -3] }} turn={{ at: [0.3, 0.4], degrees: [0, 13] }}>
        <Path d="M96 131c0-14-6-18 2-22 12-4 30-4 40 0 6 4 0 12-2 18z" {...bone} />
      </Layer>
      <Layer progress={progress} show={[0.28, 0.36]} pulse={0.05} origin={[116, 132]}>
        <Glow x={116} y={132} rx={44} ry={26} strength={0.6} />
        <Crack d="M92 134l9-4 7 5 9-6 8 5 14-6" />
      </Layer>
    </Inside>
  );
}

const Shank = () => (
  <>
    <Path d="M84-10v118q-6 18 4 24h42q12-6 4-24V-10z" {...bone} />
    <Path d="M88 142c0-10 40-10 42 0l6 18H84z" {...bone} />
    <Path d="M58 176c4-16 30-16 76-14 20 6 44 8 50 20 2 8-10 10-20 10H72c-12 0-16-8-14-16z" {...bone} />
  </>
);

/** The fibula, on the outer side of the ankle. */
function AnkleFracture({ progress }: FindingProps) {
  return (
    <Inside still={<><Shank /><Path d="M54-10v116l18-6V-10z" {...bone} /></>}>
      <Layer progress={progress} show={[0, 0.05]} opacity={[1, 1]} origin={[64, 110]} move={{ at: [0.3, 0.4], x: [0, -7], y: [0, 4] }} turn={{ at: [0.3, 0.4], degrees: [0, 12] }}>
        <Path d="M54 109l18-7c2 20 6 34 2 46-4 8-18 6-20-4-4-12 0-24 0-35z" {...bone} />
      </Layer>
      <Layer progress={progress} show={[0.28, 0.36]} pulse={0.06} origin={[64, 110]}>
        <Glow x={64} y={112} rx={36} ry={32} strength={0.6} />
        <Crack d="M46 112l8-5 5 4 6-8 5 4 8-7" />
      </Layer>
    </Inside>
  );
}

function StressFracture({ progress }: FindingProps) {
  return (
    <Inside still={<><Path d="M70-10c6 70 4 140 0 220h48c-6-80-6-150 0-220z" {...bone} /><Path d="M138-10c-4 70-4 150 2 220h16V-10z" {...bone} /><Path d="M88 0c2 60 2 130 0 200" {...detail} strokeOpacity={0.25} strokeWidth={4} /></>}>
      {/* Each step loads the bone a little more. */}
      <Layer progress={progress} show={[0, 0.05]} opacity={[1, 0.9]} move={{ at: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], y: [-10, 4, -10, 4, -10, 4, 0] }}>
        <Path d="M30 30v40M18 56l12 14 12-14" {...detail} stroke={clinic.highlight} strokeWidth={6} />
      </Layer>
      <Layer progress={progress} show={[0.45, 0.7]} grow={0.3} origin={[72, 108]} pulse={0.08}>
        <Glow x={78} y={108} rx={34} ry={28} strength={0.55} />
        <Crack d="M71 104l9 3 7-3 8 5" />
      </Layer>
    </Inside>
  );
}

function ShoulderDislocation({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          <Path d="M196 20L86 40q-16 4-16 14l20 2 106-16z" {...bone} />
          <Path d="M196 60l-66 6c-16 2-22 10-20 24 2 16 10 22 20 24l40 76 26-10z" {...bone} />
          <Path d="M112 78q12 14 8 34" {...detail} strokeWidth={4} />
        </>
      }
    >
      {/* The head of the humerus leaves its socket. */}
      <Layer progress={progress} show={[0, 0.05]} opacity={[1, 1]} origin={[84, 94]} move={{ at: [0.25, 0.45], x: [0, 10], y: [0, 40] }} turn={{ at: [0.25, 0.45], degrees: [0, 10] }}>
        <Path d="M52 210l4-92c-6-46 54-54 56-22 2 22-14 28-22 34l-8 80z" {...bone} />
      </Layer>
      <Layer progress={progress} show={[0.45, 0.65]}>
        <Circle cx={88} cy={88} r={24} fill="none" stroke={clinic.highlight} strokeWidth={4} strokeDasharray="8 8" />
      </Layer>
    </Inside>
  );
}

const KneeBones = () => (
  <>
    <Path d="M78-10c0 50 0 62-16 76-6 24 16 30 34 22 20 8 46 2 40-22-16-14-18-26-18-76z" {...bone} />
    <Path d="M64 110h72c4 16-12 22-16 34v66H82v-66c-4-12-22-18-18-34z" {...bone} />
    <Path d="M146 118h16v92h-14z" {...bone} />
  </>
);

/** Both ends of a torn ligament pull apart. */
function KneeLigament({ progress }: FindingProps) {
  const fiber = { ...detail, stroke: '#F2B8A0', strokeWidth: 9 } as const;
  return (
    <Inside still={<><KneeBones /><Path d="M140 62q12 30 12 62" {...fiber} /></>}>
      <Layer progress={progress} show={[0.35, 0.45]} opacity={[1, 0]}><Path d="M60 62q-10 34 6 72" {...fiber} /></Layer>
      <Layer progress={progress} show={[0.35, 0.4]} move={{ at: [0.35, 0.5], y: [6, 0] }}><Path d="M60 62q-8 12-6 24M50 84l-4 8M56 86v9" {...fiber} strokeWidth={6} /></Layer>
      <Layer progress={progress} show={[0.35, 0.4]} move={{ at: [0.35, 0.5], y: [-6, 0] }}><Path d="M66 136q-10-8-10-20M52 118l-4-8M58 116l1-9" {...fiber} strokeWidth={6} /></Layer>
      <Layer progress={progress} show={[0.4, 0.6]} pulse={0.06} origin={[56, 100]}><Glow x={56} y={100} rx={32} ry={36} strength={0.6} /></Layer>
    </Inside>
  );
}

function PatellaPain({ progress }: FindingProps) {
  return (
    <Inside still={<KneeBones />}>
      <Layer progress={progress} show={[0.2, 0.5]} pulse={0.06} origin={[98, 76]}><Glow x={98} y={76} rx={44} ry={42} /></Layer>
      <Layer progress={progress} show={[0, 0.05]} opacity={[1, 1]} move={{ at: [0, 0.2, 0.4, 0.6, 0.8, 1], y: [0, 16, 0, 16, 0, 0] }}>
        <Path d="M78 70c2-22 38-22 40 0 0 14-12 26-20 28-8-2-20-14-20-28z" {...bone} />
      </Layer>
    </Inside>
  );
}

function AnkleLigament({ progress }: FindingProps) {
  const fiber = { ...detail, stroke: '#F2B8A0', strokeWidth: 8 } as const;
  return (
    <Inside still={<><Shank /><Path d="M54-10v120c-4 20-2 36 8 40 12 2 12-20 10-40V-10z" {...bone} /></>}>
      <Layer progress={progress} show={[0.3, 0.4]} opacity={[1, 0]}><Path d="M66 146q18 4 32 18M62 148v26" {...fiber} /></Layer>
      <Layer progress={progress} show={[0.3, 0.36]}><Path d="M66 146l10 3-2 6M98 164l-10-8 1-5M62 148v8l-5 4M62 174v-7" {...fiber} strokeWidth={6} /></Layer>
      <Layer progress={progress} show={[0.35, 0.6]} grow={0.5} origin={[76, 156]} pulse={0.06}><Glow x={76} y={156} rx={40} ry={32} strength={0.7} /></Layer>
    </Inside>
  );
}

/** The same ankle with nothing wrong: whole bones and whole ligaments. */
function HealthyAnkle({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          <Shank />
          <Path d="M54-10v120c-4 20-2 36 8 40 12 2 12-20 10-40V-10z" {...bone} />
          <Path d="M66 146q18 4 32 18M62 148v26" {...detail} stroke="#F2B8A0" strokeWidth={8} />
        </>
      }
    >
      <AllWell progress={progress} />
    </Inside>
  );
}

/** A disc presses on the nerves at the end of the spinal canal. */
function PressedNerves({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          {[0, 52, 104, 156].map((y) => <Rect key={y} x={34} y={y - 8} width={66} height={38} rx={7} {...bone} />)}
          {[32, 84, 136].map((y) => <Rect key={y} x={38} y={y} width={60} height={10} rx={4} fill="#6FA8C9" {...inked} strokeWidth={2} />)}
          <Path d="M118-10v220M128-10v220M138-10v220" stroke="#F2D27A" strokeWidth={6} />
          {[10, 64, 118, 172].map((y) => <Path key={y} d={`M152 ${y}l34 10v16l-34-6z`} {...bone} />)}
        </>
      }
    >
      <Layer progress={progress} show={[0.1, 0.5]} grow={0.2} origin={[96, 89]}>
        <Path d="M94 80h20c22 0 30 4 30 9s-8 9-30 9H94z" fill="#4F8FB8" {...inked} strokeWidth={2.5} />
      </Layer>
      <Layer progress={progress} show={[0.5, 0.65]} pulse={0.08} origin={[128, 90]}>
        <Glow x={128} y={90} rx={28} ry={30} strength={0.7} />
        <Path d="M118 120v90M128 120v90M138 120v90" stroke="#7D858F" strokeWidth={6} />
      </Layer>
    </Inside>
  );
}

/* Muscles. */

type MuscleState = 'healthy' | 'sore' | 'strained' | 'broken';
function muscle(state: MuscleState): FindingScene {
  const rows = [30, 56, 82, 108, 134, 160];
  const hurt = state === 'broken' ? rows : state === 'strained' ? [82, 108] : [];
  return function Muscle({ progress }) {
    return (
      <Inside still={rows.map((y) => <Path key={y} d={`M-10 ${y + 4}q110-16 220 0v18q-110-16-220 0z`} fill={hurt.includes(y) ? '#6E2127' : '#C4494B'} {...inked} strokeWidth={2.5} />)}>
        {hurt.map((y, index) => {
          const from = 0.15 + index * 0.06;
          return ([-1, 1] as const).map((side) => (
            <Layer key={`${y}${side}`} progress={progress} show={[0, 0.02]} opacity={[1, 1]} move={{ at: [from, from + 0.15], x: [0, side * (state === 'broken' ? 13 : 9)] }}>
              <Path d={side < 0 ? `M-30 ${y + 6}q70-12 130-10l-5 6 5 5-4 7q-66-2-126 10z` : `M230 ${y + 6}q-70-12-130-10l-5 6 5 5-4 7q74-2 134 10z`} fill="#C4494B" {...inked} strokeWidth={2.5} />
            </Layer>
          ));
        })}
        {state === 'healthy' ? <AllWell progress={progress} /> : <Layer progress={progress} show={[0.3, 0.6]} pulse={0.04}>
          <Glow x={100} y={100} rx={state === 'strained' ? 48 : 92} ry={state === 'strained' ? 40 : 84} strength={state === 'sore' ? 0.6 : 0.5} />
          {state === 'sore' && <Path d="M52 64l8 6-6 6 8 6M126 118l8 6-6 6 8 6M92 92l8 6-6 6 8 6" {...detail} stroke="#FFFFFF" strokeWidth={3.5} />}
        </Layer>}
        {state === 'broken' && (
          // What leaks out of the muscle reaches the blood, and makes the urine dark.
          <Layer progress={progress} show={[0.4, 0.6]} move={{ at: [0.4, 1], y: [-30, 0] }}>
            <Path d={dots('92,50 108,74 96,98 104,122 94,146 110,164 102,184 88,120 114,140')} stroke="#4A2410" strokeWidth={9} strokeLinecap="round" />
          </Layer>
        )}
      </Inside>
    );
  };
}

/* Chest. */

const LUNG_RIGHT = 'M90 62c-26 4-46 48-44 100 16 12 38 6 44-4z';
const LUNG_LEFT = 'M110 62c26 4 46 48 44 100-16 12-38 6-44-4z';

function Pneumonia({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          <Torso />
          <Path d={`${LUNG_RIGHT}${LUNG_LEFT}`} fill={PINK} {...inked} strokeWidth={2.5} />
          <Path d="M100 20v44M100 64l-26 34M100 64l26 34" {...detail} stroke={BONE} strokeWidth={7} />
        </>
      }
    >
      {/* The lower part of the right lung fills with fluid. */}
      <Layer progress={progress} show={[0.1, 0.6]} grow={0.4} origin={[70, 164]}>
        <Path d="M50 126q20-10 40 0v32c-6 10-28 16-44 4 0-14 2-26 4-36z" fill="#D9A04A" {...inked} strokeWidth={2.5} />
        <Path d={dots('58,136 72,134 82,142 62,150 76,154 54,160 84,156')} stroke={PUS} strokeWidth={6} strokeLinecap="round" />
      </Layer>
      <Layer progress={progress} show={[0.5, 0.7]} pulse={0.06} origin={[70, 146]}><Glow x={70} y={146} rx={40} ry={34} strength={0.5} /></Layer>
    </Inside>
  );
}

/** A cut through a small airway: its wall swells and less air passes. */
function airway(mucus: boolean): FindingScene {
  return function Airway({ progress }) {
    return (
      <Inside still={<><Circle cx={100} cy={100} r={88} fill="#A8383E" {...inked} /><Circle cx={100} cy={100} r={74} fill={PINK} {...inked} strokeWidth={2.5} /></>}>
        <Layer progress={progress} show={[0.15, 0.6]} opacity={[1, 1]} grow={2.1}><Circle cx={100} cy={100} r={28} fill="#06121C" {...inked} /></Layer>
        <Layer progress={progress} show={[0.15, 0.6]}>
          <Glow x={100} y={100} rx={88} strength={0.35} />
          <Path d="M100 30v24M100 170v-24M30 100h24M170 100h-24" {...detail} stroke="#FFFFFF" strokeWidth={6} />
          <Path d="M92 46l8 10 8-10M92 154l8-10 8 10M46 92l10 8-10 8M154 92l-10 8 10 8" {...detail} stroke="#FFFFFF" strokeWidth={6} />
        </Layer>
        {mucus && <Layer progress={progress} show={[0.55, 0.75]}><Path d="M76 114q14-8 24 2 12-6 22 0-8 14-22 13-16 0-24-15z" fill={PUS} {...inked} strokeWidth={2} /></Layer>}
        <Layer progress={progress} show={[0.6, 0.75]} pulse={0.2} beats={4}><Path d="M90 94q5-7 10 0t10 0" {...detail} stroke={AIR} strokeWidth={4} /></Layer>
      </Inside>
    );
  };
}

/** Nothing is blocked; the lining is still irritated. */
function IrritatedAirway({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          <Path d="M72-10v104L26 170l26 18 48-64 48 64 26-18-46-76V-10z" fill={PINK} {...inked} />
          <Path d="M76 10h48M76 30h48M76 50h48M76 70h48M76 90h48" {...detail} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={5} />
        </>
      }
    >
      <Layer progress={progress} pulse={0.05}><Glow x={100} y={92} rx={36} ry={82} strength={0.7} /></Layer>
      {[0.25, 0.5, 0.75].map((from) => (
        <Layer key={from} progress={progress} show={[from, from + 0.15]} opacity={[1, 0]} move={{ at: [from, from + 0.15], y: [30, -60] }}>
          <Path d="M88 90l12-14 12 14M88 108l12-14 12 14" {...detail} stroke={AIR} strokeWidth={6} />
        </Layer>
      ))}
    </Inside>
  );
}

function BlockedHeart({ progress }: FindingProps) {
  return (
    <Inside
      still={
        <>
          <Path d="M100 184C40 150 24 110 34 78c8-26 44-30 62-8 20-26 62-18 70 12 8 36-22 74-66 102z" fill="#C4373F" {...inked} />
          <Path d="M76 60V16h26v44M112 62c0-30 8-40 30-42" {...detail} stroke="#D8635E" strokeWidth={15} />
        </>
      }
    >
      {/* Beyond the clot the muscle gets no blood. */}
      <Layer progress={progress} show={[0.4, 0.8]} grow={0.5} origin={[118, 110]}>
        <Path d="M112 108c26-10 44-2 50 2-8 30-32 54-60 70-6-26-4-54 10-72z" fill="#4B2A48" opacity={0.85} />
      </Layer>
      <Drawing><Path d="M100 64c4 22 16 30 12 54-2 18-10 30-12 46M112 92c18-4 30 4 42 2M64 74c-8 24 6 40 2 62" {...detail} stroke="#F6C85F" strokeWidth={6} /></Drawing>
      <Layer progress={progress} show={[0.15, 0.25]} move={{ at: [0.15, 0.35], x: [-10, 0], y: [-24, 0] }}>
        <Circle cx={111} cy={92} r={10} fill="#5E0F18" {...inked} strokeWidth={2.5} />
      </Layer>
      <Layer progress={progress} show={[0.45, 0.6]} pulse={0.15} origin={[111, 92]}><Circle cx={111} cy={92} r={18} fill="none" stroke="#FFFFFF" strokeWidth={4} /></Layer>
    </Inside>
  );
}

/* Head. */

const HEAD = 'M56 210v-38C26 152 18 118 26 84 38 36 92 10 138 30c34 16 44 48 40 78 4 12 14 20 11 26-2 5-10 5-12 7 1 16-1 30-10 34-10 4-24-1-32 3v32z';
const BRAIN = 'M46 92c-4-32 24-56 60-52 32 2 52 26 46 52-4 18-24 20-42 20-10 14-32 14-42 4-14 0-20-12-22-24z';
const FOLDS = 'M62 78q12-16 24-4t22-8M96 50q6 12 20 8t18 12M60 98q14-8 24 2t20-6 22 2 18-10';

type HeadState = 'healthy' | 'stroke' | 'meninges' | 'concussion' | 'migraine' | 'tension';
function head(state: HeadState): FindingScene {
  return function Head({ progress }) {
    const drawing = (
      <Inside still={<><Path d={HEAD} fill={BODY} stroke="#3C7397" strokeWidth={3} /><Path d="M38 92C34 48 70 28 108 30c38 2 60 30 54 64-4 22-26 28-44 28-16 14-44 12-54 2-16-2-24-16-26-32z" fill="#0A1A28" stroke={BONE} strokeWidth={4} /></>}>
        <Layer
          progress={progress}
          show={[0, 0.02]}
          opacity={[1, 1]}
          move={state === 'concussion' ? { at: [0.1, 0.18, 0.26, 0.34, 0.42, 0.5, 0.6], x: [0, 9, -9, 8, -7, 4, 0] } : undefined}
        >
          <Path d={BRAIN} fill="#EBA9AC" {...inked} strokeWidth={2.5} />
          <Path d={FOLDS} {...detail} strokeWidth={3} />
        </Layer>
        {state === 'healthy' && <AllWell progress={progress} at={[166, 34]} />}
        {state === 'stroke' && (
          <>
            <Layer progress={progress} show={[0.35, 0.8]} grow={0.3} origin={[104, 84]}><Path d="M96 88c0-24 20-42 44-32 14 10 16 30 6 42-16 14-46 10-50-10z" fill="#54304F" opacity={0.88} /></Layer>
            <Drawing><Path d="M88 130c2-20 8-32 18-46 10-10 20-14 32-14M106 84q14 8 30 6" {...detail} stroke={SORE} strokeWidth={5} /></Drawing>
            <Layer progress={progress} show={[0.1, 0.2]} move={{ at: [0.1, 0.35], x: [-16, 0], y: [40, 0] }}><Circle cx={105} cy={86} r={7} fill="#4A0A12" {...inked} strokeWidth={2} /></Layer>
          </>
        )}
        {state === 'meninges' && (
          <Layer progress={progress} show={[0.1, 0.55]} pulse={0.03} origin={[100, 76]}>
            <Path d="M38 92C34 48 70 28 108 30c38 2 60 30 54 64-4 22-26 28-44 28-16 14-44 12-54 2-16-2-24-16-26-32z" fill="none" stroke={SORE} strokeWidth={11} strokeOpacity={0.85} />
            <Path d={dots('40,70 62,42 96,32 134,40 158,66 150,110 110,124 60,120')} stroke={PUS} strokeWidth={6} strokeLinecap="round" />
          </Layer>
        )}
        {state === 'concussion' && <Layer progress={progress} show={[0.15, 0.45]} pulse={0.08} origin={[146, 74]}><Glow x={146} y={74} rx={28} ry={34} strength={0.65} /><Glow x={50} y={88} rx={22} ry={28} strength={0.55} /></Layer>}
        {state === 'migraine' && (
          <Layer progress={progress} show={[0.1, 0.4]} pulse={0.14} beats={5} origin={[112, 74]}>
            <Glow x={112} y={74} rx={48} ry={42} strength={0.7} />
            <Path d="M78 108q10-20 24-24t18-20 22-8M102 84q16 6 32 0" {...detail} stroke={SORE} strokeWidth={6} />
          </Layer>
        )}
        {state === 'tension' && (
          <Layer progress={progress} show={[0.1, 0.45]} grow={1.15} pulse={0.03} origin={[100, 80]}>
            <Path d="M24 88q76-34 154-4v20q-78-28-155 4z" fill={SORE} fillOpacity={0.75} {...inked} strokeWidth={2.5} />
            <Glow x={60} y={164} rx={34} ry={42} strength={0.7} />
          </Layer>
        )}
      </Inside>
    );
    // The weakness is on the right, so the left side of the brain is shown.
    return state === 'stroke' ? <View style={styles.mirrored}>{drawing}</View> : drawing;
  };
}

/** Loud noise bends the hair cells of the inner ear, and some do not get up again. */
function NoiseDamage({ progress }: FindingProps) {
  const cells = [30, 58, 86, 114, 142, 170];
  return (
    <Inside still={<><Path d="M0 150q100-16 200 0v60H0z" fill={PINK} {...inked} />{cells.map((x) => <Ellipse key={x} cx={x} cy={150} rx={11} ry={17} fill="#F4B7B9" {...inked} strokeWidth={2.5} />)}</>}>
      {[0.05, 0.2, 0.35].map((from) => (
        <Layer key={from} progress={progress} show={[from + 0.15, from + 0.25]} opacity={[1, 0]} move={{ at: [from, from + 0.25], x: [-150, 150] }}>
          <Path d="M90 20q24 38 0 76M70 30q16 28 0 56" {...detail} stroke={clinic.highlight} strokeWidth={8} />
        </Layer>
      ))}
      {cells.map((x, index) => (
        <Layer key={x} progress={progress} show={[0, 0.02]} opacity={[1, 1]} origin={[x, 136]} turn={{ at: [0.15, 0.3, 0.45, 0.6], degrees: [0, 50, 20, index % 3 === 2 ? 0 : 82] }}>
          <Path d={`M${x - 5} 135V98M${x} 134V92M${x + 5} 135V98`} {...detail} stroke="#F6E6C8" strokeWidth={4} />
        </Layer>
      ))}
    </Inside>
  );
}

/* Abdomen. */

const COLON = 'M60 158V82q0-14 14-14h54q14 0 14 14v64q0 14-14 14h-14v26';
const Colon = ({ color = PINK }: { color?: string }) => (
  <>
    <Path d={COLON} {...inked} strokeWidth={27} fill="none" />
    <Path d={COLON} {...inked} stroke={color} strokeWidth={21} fill="none" />
  </>
);

function Appendix({ progress }: FindingProps) {
  return (
    <Inside still={<><Torso /><Colon /><Path d="M84 96q34-10 30 8t-30 10 2 18 28 2" {...detail} stroke="#F2B8A0" strokeWidth={9} /></>}>
      <Layer progress={progress} show={[0.1, 0.55]} opacity={[1, 1]} grow={0.5} origin={[58, 164]} pulse={0.08}>
        <Path d="M58 164q-4 20 12 30" {...inked} strokeWidth={21} fill="none" />
        <Path d="M58 164q-4 20 12 30" {...inked} stroke="#D8352C" strokeWidth={15} fill="none" />
        <Path d="M56 168q-2 10 4 18" {...detail} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} />
      </Layer>
      <Layer progress={progress} show={[0.35, 0.65]} pulse={0.1} origin={[62, 180]}><Glow x={62} y={178} rx={38} ry={32} strength={0.65} /></Layer>
    </Inside>
  );
}

function HealthyBowel({ progress }: FindingProps) {
  return (
    <Inside still={<><Torso /><Colon /></>}>
      <AllWell progress={progress} at={[100, 116]} />
    </Inside>
  );
}

function Constipation({ progress }: FindingProps) {
  return (
    <Inside still={<><Torso /><Colon /></>}>
      {[[117, 168], [130, 159], [142, 148], [142, 130], [142, 110], [142, 90], [126, 70], [106, 68]].map(([x, y], index) => (
        <Layer key={`${x}-${y}`} progress={progress} show={[0.08 + index * 0.1, 0.16 + index * 0.1]} grow={0.3} origin={[x, y]}>
          <Ellipse cx={x} cy={y} rx={10} ry={10} fill="#7A4A26" {...inked} strokeWidth={2} />
        </Layer>
      ))}
    </Inside>
  );
}

/** The bowel moves fast and water stays inside; `germs` shows an infection of the stomach too. */
function fastBowel(germs: boolean): FindingScene {
  return function FastBowel({ progress }) {
    return (
      <Inside still={<><Torso /><Colon />{germs && <Path d="M94-10v40c0 8 20-2 34 6 14 10 6 22-10 22-22 0-36-8-36-26V-10z" fill="#F2B8A0" {...inked} strokeWidth={2.5} />}<Path d="M82 92q40-10 36 8t-36 10 2 20 32 4" {...detail} stroke="#F2B8A0" strokeWidth={12} /></>}>
        <Layer progress={progress} pulse={0.05} beats={6} origin={[100, 110]}><Glow x={100} y={112} rx={50} ry={46} strength={germs ? 0.7 : 0.4} /></Layer>
        {[0.1, 0.3, 0.5].map((from) => (
          <Layer key={from} progress={progress} show={[from + 0.25, from + 0.35]} opacity={[1, 0]} move={{ at: [from, from + 0.3], y: [-50, 40] }}>
            <Path d="M142 96c8 12 10 16 10 21a10 10 0 0 1-20 0c0-5 2-9 10-21z" fill={AIR} {...inked} strokeWidth={2} />
          </Layer>
        ))}
        {germs && (
          <Layer progress={progress} show={[0.25, 0.5]} pulse={0.06}>
            <Path d="M88 94l-7-7M88 94l8-6M88 94v11M116 104l8-7M116 104l8 5M116 104l-10 3M96 130l-8-5M96 130l8-6M96 130l2 10M118 46l-7-6M118 46l8-4M118 46l1 8" stroke="#3F7A3A" strokeWidth={3} strokeLinecap="round" />
            <Path d={dots('88,94 116,104 96,130 118,46')} stroke="#7ED957" strokeWidth={12} strokeLinecap="round" />
          </Layer>
        )}
      </Inside>
    );
  };
}

function InflamedBowel({ progress }: FindingProps) {
  return (
    <Inside still={<><Torso /><Colon /></>}>
      <Layer progress={progress} show={[0.1, 0.5]} pulse={0.03} origin={[140, 120]}>
        <Path d="M142 92v54q0 14-14 14h-14v20" {...detail} stroke="#C9302C" strokeWidth={21} />
        <Glow x={136} y={130} rx={44} ry={54} strength={0.45} />
      </Layer>
      <Layer progress={progress} show={[0.45, 0.7]}>
        <Path d={dots('138,100 146,114 138,130 145,146 128,160 114,172')} stroke={PUS} strokeWidth={9} strokeLinecap="round" />
        <Path d={dots('138,100 146,114 138,130 145,146 128,160 114,172')} stroke={BLOOD} strokeWidth={4} strokeLinecap="round" />
      </Layer>
    </Inside>
  );
}

function Reflux({ progress }: FindingProps) {
  return (
    <Inside still={<><Torso /><Path d="M88-10v84c-8 20-30 24-30 56 0 34 40 44 66 28 26-18 34-54 16-74-14-12-26 0-34-10V-10z" fill="#F2B8A0" {...inked} /><Path d="M62 126q40-12 84-2c-2 14-12 28-24 36-26 14-60 4-60-34z" fill="#B8D94A" {...inked} strokeWidth={2.5} /></>}>
      {[0.1, 0.35, 0.6].map((from) => (
        <Layer key={from} progress={progress} show={[from, from + 0.08]} move={{ at: [from, from + 0.3], y: [62, from === 0.6 ? 10 : -20] }}>
          <Path d="M97 24c6 9 8 12 8 17a8 8 0 0 1-16 0c0-5 2-8 8-17z" fill="#B8D94A" {...inked} strokeWidth={2} />
        </Layer>
      ))}
      <Layer progress={progress} show={[0.25, 0.6]} pulse={0.04} origin={[98, 46]}><Glow x={98} y={44} rx={26} ry={54} strength={0.75} /></Layer>
    </Inside>
  );
}

function BladderInfection({ progress }: FindingProps) {
  return (
    <Inside still={<><Path d="M52-10c0 40 10 50 24 62M148-10c0 40-10 50-24 62" {...detail} stroke="#F2B8A0" strokeWidth={11} /><Path d="M88 156h24v54H88z" fill="#F2B8A0" {...inked} /><Path d="M100 44c42 0 64 24 62 58-2 32-32 62-62 62s-60-30-62-62c-2-34 20-58 62-58z" fill="#F2B8A0" {...inked} /><Path d="M52 92q48-12 96 0c2 30-20 58-48 58S50 122 52 92z" fill="#EFD76A" {...inked} strokeWidth={2.5} /></>}>
      <Layer progress={progress} show={[0.3, 0.65]} pulse={0.03} origin={[100, 104]}><Path d="M100 51c38 0 57 21 55 51-2 29-28 55-55 55s-53-26-55-55c-2-30 17-51 55-51z" fill="none" stroke={SORE} strokeOpacity={0.8} strokeWidth={13} /></Layer>
      {/* Bacteria climb from below and multiply. */}
      {[[100, 140], [80, 118], [120, 122], [98, 104], [68, 104], [132, 104]].map(([x, y], index) => (
        <Layer key={x} progress={progress} show={[0.05 + index * 0.1, 0.1 + index * 0.1]} move={{ at: [0.05 + index * 0.1, 0.3 + index * 0.1], x: [100 - x, 0], y: [190 - y, 0] }}>
          <Rect x={x - 9} y={y - 5} width={18} height={10} rx={5} fill="#5FB84A" {...inked} strokeWidth={2} />
        </Layer>
      ))}
    </Inside>
  );
}

/** Private by design: only a cord that is twisted until no blood passes. */
function TwistedCord({ progress }: FindingProps) {
  const cord = { ...inked, fill: 'none' } as const;
  return (
    <Inside still={<><Path d="M76-10v74M100-10v74M124-10v74" {...cord} strokeWidth={17} /><Path d="M76-10v74M124-10v74" {...cord} stroke={SORE} strokeWidth={11} /><Path d="M100-10v74" {...cord} stroke="#3A6FC0" strokeWidth={11} /></>}>
      <Layer progress={progress} show={[0.3, 0.45]} opacity={[1, 0]}><Path d="M76 64v146M100 64v146M124 64v146" {...cord} strokeWidth={17} /><Path d="M76 64v146M124 64v146" {...cord} stroke={SORE} strokeWidth={11} /><Path d="M100 64v146" {...cord} stroke="#3A6FC0" strokeWidth={11} /></Layer>
      <Layer progress={progress} show={[0.3, 0.45]}>
        <Path d="M76 64c0 22 48 22 48 44s-48 22-48 44v58M124 64c0 22-48 22-48 44s48 22 48 44v58M100 64v24M100 128v82" {...cord} strokeWidth={17} />
        <Path d="M76 64c0 22 48 22 48 44s-48 22-48 44v58M100 128v82" {...cord} stroke="#7B4A68" strokeWidth={11} />
        <Path d="M124 64c0 22-48 22-48 44s48 22 48 44v58" {...cord} stroke="#8C5A74" strokeWidth={11} />
      </Layer>
      <Layer progress={progress} show={[0.15, 0.3]} origin={[100, 108]} turn={{ at: [0.15, 0.6], degrees: [-120, 0] }}><Path d="M42 92a62 30 0 0 1 116 0M146 80l13 13 8-16" {...detail} stroke={clinic.highlight} strokeWidth={7} /></Layer>
    </Inside>
  );
}

/* Whole body. */

/** Few cubes of sugar are left in the blood. */
function LowSugar({ progress }: FindingProps) {
  const cube = (x: number, y: number) => <G key={`${x}-${y}`}><Rect x={x} y={y} width={17} height={17} rx={3} fill="#FFFFFF" {...inked} strokeWidth={2} /><Path d={`M${x + 4} ${y + 5}h6`} {...detail} strokeOpacity={0.4} /></G>;
  return (
    <Inside still={<><Path d="M-10 36q110-20 220 0v128q-110 20-220 0z" fill="#A8383E" {...inked} /><Path d="M-10 52q110-18 220 0v96q-110 18-220 0z" fill="#5E1420" />{[[30, 84], [84, 124], [140, 76], [178, 122]].map(([x, y]) => <G key={x}><Ellipse cx={x} cy={y} rx={17} ry={12} fill="#D8433B" {...inked} strokeWidth={2} /><Ellipse cx={x} cy={y} rx={8} ry={5} fill="#A8282C" /></G>)}{cube(104, 84)}</>}>
      {[[50, 104], [20, 112], [66, 64], [112, 56], [132, 108], [156, 92], [160, 54]].map(([x, y], index) => (
        <Layer key={x} progress={progress} show={[0.1 + index * 0.09, 0.2 + index * 0.09]} opacity={[1, 0]}>{cube(x, y)}</Layer>
      ))}
      <Layer progress={progress} show={[0.75, 0.9]}><Path d="M100 8v22M90 20l10 12 10-12" {...detail} stroke={clinic.highlight} strokeWidth={6} /></Layer>
    </Inside>
  );
}

function Overheated({ progress }: FindingProps) {
  return (
    <Inside still={<><Circle cx={76} cy={42} r={26} fill={BODY} stroke="#3C7397" strokeWidth={3} /><Path d="M28 210V112c0-26 18-36 48-36s48 10 48 36v98z" fill={BODY} stroke="#3C7397" strokeWidth={3} /><Rect x={150} y={20} width={22} height={130} rx={11} fill="#FFFFFF" {...inked} /><Circle cx={161} cy={160} r={20} fill={SORE} {...inked} /><Path d="M172 40h10M172 62h10M172 84h10M172 106h10" {...detail} stroke="#FFFFFF" /></>}>
      <Layer progress={progress} show={[0, 0.05]} opacity={[1, 1]}><Rect x={156} y={112} width={10} height={40} fill={SORE} /></Layer>
      <Layer progress={progress} show={[0.1, 0.7]} grow={0.7} origin={[76, 110]} pulse={0.03}><Glow x={76} y={44} rx={42} ry={40} /><Glow x={76} y={136} rx={64} ry={80} /></Layer>
      <Layer progress={progress} show={[0.3, 0.6]} move={{ at: [0.3, 0.7], y: [40, 0] }}><Rect x={156} y={34} width={10} height={80} fill={SORE} /></Layer>
    </Inside>
  );
}

/** Swollen lining leaves no way for the air. */
function BlockedNose({ progress }: FindingProps) {
  return (
    <Inside still={<><Path d={HEAD} fill={BODY} stroke="#3C7397" strokeWidth={3} /><Path d="M176 128H110q-26 2-24 34v48h22v-44q0-12 14-12h50z" fill="#0A1A28" stroke={PINK} strokeWidth={6} /></>}>
      <Layer progress={progress} show={[0.1, 0.5]} grow={0.5} origin={[140, 142]} pulse={0.03}>
        <Path d="M170 131h-56q-16 2-18 20 14-4 20 0h54q4-8 0-20z" fill="#DD5A58" {...inked} strokeWidth={2} />
      </Layer>
      <Layer progress={progress} show={[0.4, 0.6]} move={{ at: [0.4, 0.9], y: [-10, 0] }}><Path d="M182 146c6 9 8 12 8 17a8 8 0 0 1-16 0c0-5 2-8 8-17z" fill="#CFE8B0" {...inked} strokeWidth={2} /></Layer>
    </Inside>
  );
}

const styles = StyleSheet.create({ mirrored: { transform: [{ scaleX: -1 }] } });

export const internalFindings = {
  wristFracture: WristFracture,
  ankleFracture: AnkleFracture,
  stressFracture: StressFracture,
  shoulderDislocation: ShoulderDislocation,
  kneeLigament: KneeLigament,
  patellaPain: PatellaPain,
  ankleLigament: AnkleLigament,
  healthyAnkle: HealthyAnkle,
  healthyMuscle: muscle('healthy'),
  healthyHead: head('healthy'),
  healthyBowel: HealthyBowel,
  pressedNerves: PressedNerves,
  muscleSore: muscle('sore'),
  muscleStrained: muscle('strained'),
  muscleBroken: muscle('broken'),
  pneumonia: Pneumonia,
  asthma: airway(true),
  airwaySwollen: airway(false),
  airwayIrritated: IrritatedAirway,
  blockedHeart: BlockedHeart,
  stroke: head('stroke'),
  meningitis: head('meninges'),
  concussion: head('concussion'),
  migraine: head('migraine'),
  tensionHeadache: head('tension'),
  noiseDamage: NoiseDamage,
  appendix: Appendix,
  constipation: Constipation,
  gastroenteritis: fastBowel(true),
  diarrhea: fastBowel(false),
  inflamedBowel: InflamedBowel,
  reflux: Reflux,
  bladderInfection: BladderInfection,
  twistedCord: TwistedCord,
  lowSugar: LowSugar,
  overheated: Overheated,
  blockedNose: BlockedNose,
} satisfies Record<string, FindingScene>;

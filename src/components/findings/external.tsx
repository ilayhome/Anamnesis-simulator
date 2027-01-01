import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { clinic, detail, INK, inked, tone } from '@/components/drawing/comic';
import { Back, Belly, Chest, Drawing, Foot, Forearm, Portrait, Shoulders, Stage } from '@/components/drawing/parts';
import { OpenEyes } from '@/components/examination/scenes';
import type { PatientAppearance } from '@/presentation/patientAppearance';

import { BLOOD, BRUISE, Glow, Layer, LightOn, PUS, SORE, Tender, type FindingProps, type FindingScene } from './layers';

/*
 * What the examiner sees, hears or feels. The patient faces the viewer, so the
 * right side of the patient is on the left of the drawing, except from behind.
 */

const FLESH = '#E58A8C';
const dots = (points: string) => points.split(' ').map((point) => `M${point.replace(',', ' ')}h.1`).join('');

/* Mouth and throat. */

interface ThroatOptions {
  /** How red the back of the throat is, from 0 to 1. */
  red?: number;
  tonsils?: boolean;
  /** White spots on the tonsils. */
  exudate?: boolean;
  /** A bulge beside the left tonsil that pushes the uvula away. */
  abscess?: boolean;
  blood?: boolean;
  missingTooth?: boolean;
  dry?: boolean;
  /** Swollen lips and tongue. */
  swollen?: boolean;
}

function throat({ red = 0, tonsils, exudate, abscess, blood, missingTooth, dry, swollen }: ThroatOptions): FindingScene {
  return function ThroatFinding({ progress, appearance }) {
    const lip = tone(appearance.skin, -0.25);
    const tongue = dry ? '#C98083' : '#F07C82';
    return (
      <Stage>
        <Drawing>
          <Rect width={200} height={200} fill={appearance.skin} />
          <Ellipse cx={100} cy={104} rx={86} ry={84} fill="#5E1420" {...inked} strokeWidth={16} />
          <Ellipse cx={100} cy={104} rx={86} ry={84} fill="none" stroke={lip} strokeWidth={11} />
          <Ellipse cx={100} cy={100} rx={46} ry={40} fill="#C8666A" />
          <Path d="M24 104C26 44 174 44 176 104c-10-26-30-40-76-40s-66 14-76 40z" fill={FLESH} {...inked} strokeWidth={2.5} />
          <Path d="M46 54q54-34 108 0l-6 15q-48-24-96 0z" fill="#FFFFFF" {...inked} strokeWidth={2.5} />
          <Path d="M64 43l4 18M82 38l1 17M100 36v17M118 38l-1 17M136 43l-4 18" {...detail} strokeWidth={1.6} />
        </Drawing>
        {red > 0 && (
          <Layer progress={progress} opacity={[0, red]} pulse={0.05}>
            <Glow x={100} y={104} rx={80} ry={52} strength={0.95} />
          </Layer>
        )}
        {/* Tonsils, one picture for each side so they swell in place. */}
        {([56, 144] as const).map((x) => {
          const swells = tonsils || (abscess && x === 144);
          const size = abscess && x === 144 ? 1.5 : tonsils ? 1.25 : 1;
          return (
            <Layer key={x} progress={progress} show={[0.1, 0.5]} opacity={[1, 1]} grow={swells ? 0.6 : 1} origin={[x, 108]} pulse={swells ? 0.06 : 0}>
              <Ellipse cx={x + (abscess && x === 144 ? -6 : 0)} cy={108} rx={14 * size} ry={22 * size} fill={swells ? '#D9423C' : FLESH} {...inked} strokeWidth={2.5} />
              {swells && <Path d={`M${x - 7} ${98}q4-8 10-8`} {...detail} stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={3} />}
            </Layer>
          );
        })}
        <Layer progress={progress} opacity={[1, 1]} move={{ at: [0.15, 0.55], x: [0, abscess ? -20 : 0] }}>
          <Path d="M92 66h16v22q-8 16-16 0z" fill={red > 0.5 ? '#DD5A58' : FLESH} {...inked} strokeWidth={2.5} />
        </Layer>
        {exudate && (
          <Layer progress={progress} show={[0.4, 0.75]}>
            <Path d={dots('48,98 58,104 50,112 62,118 52,124 152,98 142,106 150,114 138,118 148,124')} stroke={PUS} strokeWidth={8} strokeLinecap="round" />
            <Path d="M46 104l10-2M144 102l10 4" stroke={PUS} strokeWidth={5} strokeLinecap="round" />
          </Layer>
        )}
        {blood && (
          <Layer progress={progress} show={[0.15, 0.5]} move={{ at: [0.15, 0.6], y: [-16, 0] }}>
            <Path d="M84 78q4 24-2 40M112 78q-4 20 2 34" stroke={BLOOD} strokeWidth={6} strokeLinecap="round" fill="none" />
          </Layer>
        )}
        <Layer progress={progress} show={[0.1, 0.5]} opacity={[1, 1]} grow={swollen ? 0.72 : 1} origin={[100, 180]}>
          <Path d="M38 152c6-36 118-36 124 0-16 42-108 42-124 0z" fill={tongue} {...inked} strokeWidth={2.5} />
          <Path d={dry ? 'M100 130v36M76 138l8 12-6 12M124 138l-8 12 6 12M60 148l8 8' : 'M100 130v34'} {...detail} />
        </Layer>
        {swollen && (
          <Layer progress={progress} show={[0.1, 0.5]} grow={0.92} pulse={0.02}>
            <Ellipse cx={100} cy={104} rx={85} ry={84} fill="none" {...inked} strokeWidth={30} />
            <Ellipse cx={100} cy={104} rx={85} ry={84} fill="none" stroke="#DB6F6C" strokeWidth={25} />
            <Path d="M42 50q24-22 52-24" {...detail} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
          </Layer>
        )}
        {missingTooth && (
          <>
            <Drawing>
              <Path d="M84 37l15-1v20l-15 1z" fill="#5E1420" />
              <Path d="M83 32h17v9H83z" fill="#C43C44" {...inked} strokeWidth={2} />
            </Drawing>
            <Layer progress={progress} show={[0.2, 0.35]} move={{ at: [0.2, 0.7], y: [0, 26] }}>
              <Path d="M91 42c5 8 7 11 7 15a7 7 0 0 1-14 0c0-4 2-7 7-15z" fill={BLOOD} {...inked} strokeWidth={2} />
            </Layer>
          </>
        )}
        <LightOn progress={progress} />
      </Stage>
    );
  };
}

/* Skin. */

/** Spots that come out one group after another over a still body. */
function spots(Body: (props: { appearance: PatientAppearance }) => ReactNode, groups: readonly ReactNode[]): FindingScene {
  return function SkinFinding({ progress, appearance }) {
    return (
      <Stage>
        <Drawing>{Body({ appearance })}</Drawing>
        {groups.map((group, index) => (
          <Layer key={index} progress={progress} show={[0.08 + index * 0.2, 0.3 + index * 0.2]}>{group}</Layer>
        ))}
      </Stage>
    );
  };
}

/** The skin of a leg, up close. */
const Shin = ({ appearance }: { appearance: PatientAppearance }) => (
  <>
    <Path d="M40-10c-8 70 4 120 14 220h92c10-100 22-150 14-220z" fill={appearance.skin} {...inked} />
    <Path d="M138-10c6 70-4 120-10 220h18c10-100 22-150 14-220z" fill={INK} opacity={0.16} />
    <Path d="M92 10q-6 80 2 170" {...detail} strokeOpacity={0.25} />
  </>
);

const petechiae = (many: boolean) =>
  spots(Shin, [
    <Path key="few" d={dots('88,82 108,104')} stroke="#9E1B32" strokeWidth={9} strokeLinecap="round" />,
    many && <Path key="more" d={dots('70,40 118,52 130,86 72,112 96,140 120,150 78,168 104,30')} stroke="#8A1538" strokeWidth={10} strokeLinecap="round" />,
    many && <Path key="large" d={dots('84,60 124,118 66,138 110,176 94,112')} stroke="#5E1446" strokeWidth={17} strokeLinecap="round" />,
  ]);

const Bites = ({ at }: { at: string }) => (
  <>
    <Path d={dots(at)} stroke={SORE} strokeOpacity={0.35} strokeWidth={27} strokeLinecap="round" />
    <Path d={dots(at)} stroke="#E8655C" strokeWidth={17} strokeLinecap="round" />
    <Path d={dots(at)} stroke="#7E1A1A" strokeWidth={4} strokeLinecap="round" />
  </>
);

/** Raised patches with a pale edge. */
const Hives = ({ paths }: { paths: string }) => (
  <>
    <Path d={paths} fill="none" stroke="#F9D2C4" strokeWidth={8} strokeLinejoin="round" />
    <Path d={paths} fill="#E5625A" stroke="#C8433F" strokeWidth={2.5} strokeLinejoin="round" />
  </>
);
const hives = spots(Belly, [
  <Hives key={0} paths="M66 74q14-10 24 0 8 12-6 18-22 4-18-18zM122 130q16-8 22 6-2 14-18 12-12-6-4-18z" />,
  <Hives key={1} paths="M118 66q18-4 22 10-6 14-20 8-10-8-2-18zM64 122q12-8 20 4 2 12-12 14-16-4-8-18z" />,
  <Hives key={2} paths="M94 96q10-4 14 6-4 10-14 6-6-6 0-12zM92 146q12-6 18 4-4 10-16 8-8-4-2-12zM134 100q8-2 10 6-4 8-10 4-4-4 0-10z" />,
]);

const crusts = spots(Forearm, [
  <G key="red">{[[62, 104], [78, 128], [50, 118], [92, 112], [70, 88]].map(([x, y]) => <Glow key={x} x={x} y={y} rx={15} />)}</G>,
  <Path key="crust" d="M56 104q4-8 12-4 4 8-4 10-10 0-8-6zM72 128q4-7 11-4 4 7-4 9-9 1-7-5zM45 118q4-6 10-3 2 6-4 8-8 0-6-5zM87 112q4-6 10-3 3 7-4 8-8 0-6-5zM65 88q4-6 10-3 2 6-4 7-7 0-6-4z" fill="#D9A53A" {...inked} strokeWidth={2} />,
]);

const scald = spots(Forearm, [
  <G key="red"><Glow x={74} y={114} rx={42} ry={32} /><Glow x={36} y={102} rx={28} ry={14} /></G>,
  <G key="blisters">
    {[[66, 108, 12, 9], [88, 124, 10, 7], [40, 101, 8, 5], [84, 102, 6, 5]].map(([x, y, rx, ry]) => (
      <G key={x}>
        <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#FBE3B4" fillOpacity={0.9} {...inked} strokeWidth={2} />
        <Path d={`M${x - rx * 0.5} ${y - ry * 0.3}q${rx * 0.3}-${ry * 0.4} ${rx * 0.7}-${ry * 0.3}`} {...detail} stroke="#FFFFFF" />
      </G>
    ))}
  </G>,
]);

const cut = spots(Forearm, [
  <Path key="red" d="M112 124q20-8 42-6" stroke="#E98B7E" strokeWidth={13} strokeLinecap="round" fill="none" />,
  <Path key="wound" d="M112 124q20-8 42-6" stroke={BLOOD} strokeWidth={5} strokeLinecap="round" fill="none" />,
  <Path key="dirt" d={dots('120,114 132,128 146,112 138,110 124,130')} stroke="#5C4633" strokeWidth={4} strokeLinecap="round" />,
]);

const Cheeks = ({ appearance }: { appearance: PatientAppearance }) => <Portrait appearance={appearance} />;
const Sweat = () => (
  <Path d="M64 58q5 8 0 12-6-3 0-12zM138 66q5 8 0 12-6-3 0-12zM82 46q4 7 0 10-5-3 0-10zM120 44q4 7 0 10-5-3 0-10zM66 104q4 7 0 10-5-3 0-10z" fill="#BFEAFF" stroke="#3E8DB8" strokeWidth={1.5} />
);

/** The same face in another color. */
function faceColor(change: (skin: string) => string, sweating: boolean): FindingScene {
  return function FaceColor({ progress, appearance }) {
    return (
      <Stage>
        <Drawing><Portrait appearance={appearance} /></Drawing>
        <Layer progress={progress} show={[0.08, 0.5]}><Portrait appearance={{ ...appearance, skin: change(appearance.skin) }} /></Layer>
        {sweating && <Layer progress={progress} show={[0.45, 0.6]} move={{ at: [0.45, 0.9], y: [-8, 0] }}><Sweat /></Layer>}
      </Stage>
    );
  };
}
const redder = (skin: string) => `#${Math.min(255, parseInt(skin.slice(1, 3), 16) + 14).toString(16).padStart(2, '0')}${[3, 5].map((start) => Math.round(parseInt(skin.slice(start, start + 2), 16) * 0.66).toString(16).padStart(2, '0')).join('')}`;
const flushed = spots(Cheeks, [<G key="cheeks"><Glow x={70} y={112} rx={20} ry={16} /><Glow x={130} y={112} rx={20} ry={16} /></G>]);
const pale = faceColor((skin) => tone(skin, 0.5), false);
const paleSweaty = faceColor((skin) => tone(skin, 0.5), true);
const hotSkin = faceColor(redder, true);
const splashedCheek = spots(Cheeks, [<Glow key="red" x={72} y={114} rx={20} ry={16} />]);

/** Above the right ear. */
function HeadBump({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><Portrait appearance={appearance} /></Drawing>
      <Layer progress={progress} grow={0.3} origin={[62, 66]} pulse={0.06}>
        <Ellipse cx={60} cy={70} rx={12} ry={14} fill={tone(appearance.skin, -0.05)} {...inked} strokeWidth={2.5} />
        <Glow x={61} y={71} rx={14} ry={16} color={BRUISE} strength={0.75} />
      </Layer>
    </Stage>
  );
}

function RedNose({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><Portrait appearance={appearance} /></Drawing>
      <Layer progress={progress}><Glow x={100} y={106} rx={13} ry={11} /></Layer>
    </Stage>
  );
}

function NoseBleed({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><G transform="translate(-70 -88) scale(1.7)"><Portrait appearance={appearance} /></G></Drawing>
      <Layer progress={progress} show={[0.08, 0.16]} grow={0.3} origin={[94, 98]}>
        <Path d="M94 98q-3 8-1 15" stroke={BLOOD} strokeWidth={7} strokeLinecap="round" fill="none" />
      </Layer>
      <Layer progress={progress} show={[0.3, 0.36]} move={{ at: [0.3, 0.75], y: [-14, 24] }}>
        <Path d="M93 116c5 7 6 10 6 13a6 6 0 0 1-12 0c0-3 1-6 6-13z" fill={BLOOD} {...inked} strokeWidth={2} />
      </Layer>
    </Stage>
  );
}

function LipBlisters({ progress, appearance }: FindingProps) {
  const lip = '#C96A66';
  return (
    <Stage>
      <Drawing>
        <Rect width={200} height={200} fill={appearance.skin} />
        <Path d="M84-10v44q16 12 32 0v-44" {...detail} strokeOpacity={0.6} />
        <Path d="M16 104c34-36 62-40 84-24 22-16 50-12 84 24-40 6-128 6-168 0z" fill={lip} {...inked} />
        <Path d="M16 104c34 58 134 58 168 0-40 8-128 8-168 0z" fill={tone(lip, 0.14)} {...inked} />
        <Path d="M70 128q28 12 52 4" {...detail} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={5} />
      </Drawing>
      <Layer progress={progress} pulse={0.05} origin={[142, 136]}><Glow x={142} y={136} rx={38} ry={28} /></Layer>
      {[[130, 132, 8], [144, 128, 9], [156, 134, 7], [140, 144, 8], [153, 146, 6]].map(([x, y, r], index) => (
        <Layer key={x} progress={progress} show={[0.25 + index * 0.08, 0.4 + index * 0.08]} grow={0.2} origin={[x, y]}>
          <Circle cx={x} cy={y} r={r} fill="#FDEBD8" {...inked} strokeWidth={2} />
          <Circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#FFFFFF" />
        </Layer>
      ))}
    </Stage>
  );
}

/* Feet. */

function HeelWound({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><Foot appearance={appearance} /></Drawing>
      <Layer progress={progress} grow={0.4} origin={[82, 152]} pulse={0.08}><Glow x={84} y={148} rx={38} ry={34} /></Layer>
      <Layer progress={progress} show={[0.3, 0.55]}>
        <Ellipse cx={80} cy={152} rx={13} ry={11} fill="#B9353A" {...inked} strokeWidth={2} />
        <Path d="M72 150q8-6 15 0-2 8-8 6-6 0-7-6z" fill={PUS} />
      </Layer>
      <Layer progress={progress} show={[0.5, 0.7]} move={{ at: [0.5, 0.9], y: [-6, 0] }}>
        <Path d="M78 160q-2 8 1 12" stroke={PUS} strokeWidth={5} strokeLinecap="round" fill="none" />
      </Layer>
    </Stage>
  );
}

/** The toes, from above. */
function ToeFungus({ progress, appearance }: FindingProps) {
  const toes = [[28, 78, 26], [60, 62, 27], [92, 52, 28], [124, 48, 29], [158, 50, 36]] as const;
  return (
    <Stage>
      <Drawing>
        {toes.map(([x, y, width]) => (
          <G key={x}>
            <Rect x={x - width / 2 + 4} y={y} width={width} height={80} rx={width / 2} fill={appearance.skin} {...inked} />
            <Path d={`M${x - width / 4 + 4} ${y + 18}v-6q${width / 4}-10 ${width / 2} 0v6z`} fill="#F9E4D8" {...inked} strokeWidth={2} />
          </G>
        ))}
        <Path d="M18 210V134c20-22 130-34 160-20v96z" fill={appearance.skin} {...inked} />
        <Path d="M17 138c20-22 130-36 160-22v12H17z" fill={appearance.skin} />
      </Drawing>
      <Layer progress={progress} pulse={0.03}>
        {[[48, 122], [80, 116], [112, 112], [144, 110]].map(([x, y]) => <Glow key={x} x={x} y={y} rx={17} ry={22} />)}
      </Layer>
      <Layer progress={progress} show={[0.35, 0.65]}>
        <Path d="M44 112l8 2-3 9 6 4-9 6-6-9zM76 106l8 2-2 9 5 5-9 6-6-10zM108 102l8 2-2 9 5 5-9 6-6-10zM140 100l8 2-2 9 5 5-9 6-6-10z" fill="#FFFDF4" stroke="#C9B9A0" strokeWidth={1.5} strokeLinejoin="round" />
        <Path d="M47 130l2 9M79 124l2 9M111 120l2 9M143 118l2 9" stroke="#8C2A26" strokeWidth={2.5} strokeLinecap="round" />
      </Layer>
    </Stage>
  );
}

function IngrownNail({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing>
        <Path d="M42 210V96c0-92 116-92 116 0v114z" fill={appearance.skin} {...inked} />
        <Path d="M60 152q40 12 80 0" {...detail} strokeOpacity={0.4} />
      </Drawing>
      <Layer progress={progress} grow={0.6} origin={[140, 92]} pulse={0.08}>
        <Path d="M128 58q26 8 24 42-4 26-22 28z" fill="#E2605A" {...inked} strokeWidth={2.5} />
        <Glow x={142} y={94} rx={30} ry={44} />
      </Layer>
      <Drawing>
        <Path d="M66 112V74c2-34 66-34 68 0l6 30-8 12q-32 10-66-4z" fill="#FBEADF" {...inked} />
        <Path d="M76 78q4-16 16-18" {...detail} stroke="#FFFFFF" strokeWidth={5} />
      </Drawing>
      <Tender progress={progress} x={148} y={106} size={15} />
    </Stage>
  );
}

/* Eyes and ears. */

const RIGHT_EYE = 52;
const LEFT_EYE = 148;
const Pupils = () => (
  <>
    <Path d="M52 99h.1M148 99h.1" stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <Path d="M58 93h.1M154 93h.1" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
  </>
);
const veins = (cx: number) =>
  `M${cx - 33} 100l7-3 4 2M${cx - 28} 106l6-2 4 3M${cx - 26} 93l5 3M${cx + 33} 100l-7-3-4 2M${cx + 28} 106l-6-2-4 3M${cx + 26} 93l-5 3M${cx - 12} 121l3-5M${cx + 12} 121l-3-5`;
const openEye = (cx: number) => `M${cx - 36} 100q36-36 72 0-36 32-72 0z`;

function redEye(cx: number, { discharge, tears, spot, lid }: { discharge?: boolean; tears?: boolean; spot?: boolean; lid?: boolean }): FindingScene {
  return function RedEye({ progress, appearance }) {
    return (
      <Stage>
        <Drawing><OpenEyes appearance={appearance} /></Drawing>
        <Layer progress={progress}>
          <Glow x={cx} y={102} rx={54} ry={42} strength={0.5} />
          <Path d={openEye(cx)} fill="#F08A84" {...inked} strokeWidth={5} />
          <Path d={veins(cx)} {...detail} stroke="#B3202A" />
          <Circle cx={cx} cy={99} r={spot ? 24 : 19} fill={spot ? SORE : 'none'} opacity={0.6} />
          <Circle cx={cx} cy={99} r={19} fill="#9A6A3C" {...inked} strokeWidth={3} />
        </Layer>
        <Drawing><Pupils /></Drawing>
        {lid && (
          <Layer progress={progress} show={[0.2, 0.5]} move={{ at: [0.2, 0.55], y: [-8, 0] }}>
            <Path d={`M${cx - 40} 98q40-46 80 0-40-20-80 0z`} fill={tone(appearance.skin, -0.14)} {...inked} strokeWidth={4} />
          </Layer>
        )}
        {spot && (
          <Layer progress={progress} show={[0.45, 0.7]} grow={0.2} origin={[cx - 8, 106]}>
            <Circle cx={cx - 8} cy={106} r={5.5} fill="#FFFFFF" stroke="#D7DCE2" strokeWidth={1.5} />
          </Layer>
        )}
        {discharge && (
          <Layer progress={progress} show={[0.4, 0.7]}>
            <Path d={`M${cx - 34} 104q10 14 26 14 20 2 36-12-6 20-34 20-22-2-28-22z`} fill="#F0DC7C" {...inked} strokeWidth={2} />
            <Path d={dots(`${cx - 32},98 ${cx - 20},88 ${cx + 20},88`)} stroke="#F0DC7C" strokeWidth={6} strokeLinecap="round" />
          </Layer>
        )}
        {tears && [0.3, 0.55].map((from) => (
          <Layer key={from} progress={progress} show={[from, from + 0.08]} move={{ at: [from, from + 0.4], y: [0, from * 90] }}>
            <Path d={`M${cx - 14 + from * 20} 118c6 9 8 13 8 17a8 8 0 0 1-16 0c0-4 2-8 8-17z`} fill="#9FE0FF" stroke="#3E8DB8" strokeWidth={2} />
          </Layer>
        ))}
      </Stage>
    );
  };
}

function ClosedEye({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><OpenEyes appearance={appearance} /><Pupils /></Drawing>
      <Layer progress={progress} grow={0.8} origin={[RIGHT_EYE, 100]} pulse={0.04}>
        <Ellipse cx={RIGHT_EYE} cy={100} rx={45} ry={32} fill={tone(appearance.skin, -0.06)} {...inked} />
        <Glow x={RIGHT_EYE} y={100} rx={46} ry={34} strength={0.75} />
        <Path d="M16 106q36 14 72 0M26 110l-5 8M42 114l-2 9M62 114l2 9M78 110l5 8" {...detail} strokeWidth={4} />
      </Layer>
    </Stage>
  );
}

function InfectedEar({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing>
        <Rect width={200} height={200} fill={appearance.skin} />
        <Path d="M54 104C44 30 80-4 120-2c52 0 74 42 66 86-8 44-38 54-46 84-8 30-26 42-48 36-24-6-26-28-18-46 6-14-18-26-20-54z" fill={tone(appearance.skin, -0.04)} {...inked} strokeWidth={5} />
        <Path d="M78 90c-4-46 18-68 46-66 28 0 42 24 36 52-4 22-20 32-28 44" {...detail} strokeWidth={4} />
      </Drawing>
      <Layer progress={progress} pulse={0.05} origin={[98, 112]}><Glow x={98} y={112} rx={46} ry={48} /></Layer>
      <Drawing><Ellipse cx={96} cy={112} rx={13} ry={17} fill="#4A1018" {...inked} /></Drawing>
      <Layer progress={progress} show={[0.3, 0.5]} grow={0.3} origin={[96, 116]}>
        <Path d="M86 116q10-8 20 0 2 14-4 22 2 16-4 26-6 4-8-4 0-14-4-22-4-12 0-22z" fill="#EBD878" {...inked} strokeWidth={2.5} />
      </Layer>
      <LightOn progress={progress} />
    </Stage>
  );
}

/** Swollen glands below the jaw. */
function nodes(sides: readonly ('left' | 'right')[]): FindingScene {
  return function LymphNodes({ progress, appearance }) {
    return (
      <Stage>
        <Drawing>
          <G transform="translate(-50 -96) scale(1.5)">
            <Portrait appearance={appearance} />
          </G>
        </Drawing>
        {sides.map((side) => {
          const x = side === 'right' ? 72 : 128;
          return (
            <Layer key={side} progress={progress} grow={0.3} origin={[x, 122]} pulse={0.1}>
              <Glow x={x} y={122} rx={22} />
              <Ellipse cx={x} cy={118} rx={9} ry={7} fill={tone(appearance.skin, 0.1)} {...inked} strokeWidth={2} />
              <Ellipse cx={x + (side === 'right' ? 5 : -5)} cy={133} rx={7} ry={6} fill={tone(appearance.skin, 0.1)} {...inked} strokeWidth={2} />
            </Layer>
          );
        })}
      </Stage>
    );
  };
}

/* Arms and legs. */

interface SwellingProps extends FindingProps {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** The part of the body, drawn over the outline of the swelling, so the two look like one shape. */
  body: ReactNode;
  children: ReactNode;
}

function Swelling({ progress, appearance, x, y, rx, ry, body, children }: SwellingProps) {
  const swelling = { progress, show: [0.08, 0.5], grow: 0.5, origin: [x, y], pulse: 0.04 } as const;
  return (
    <>
      <Layer {...swelling} opacity={[1, 1]}><Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={appearance.skin} {...inked} /></Layer>
      <Drawing>{body}</Drawing>
      <Layer {...swelling}>
        <Ellipse cx={x} cy={y} rx={rx - 1.5} ry={ry - 1.5} fill={appearance.skin} />
        {children}
        <Path d={`M${x - rx * 0.7} ${y - ry * 0.35}q${rx * 0.2}-${ry * 0.35} ${rx * 0.6}-${ry * 0.4}`} {...detail} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={4} />
      </Layer>
    </>
  );
}

/** The arm is no longer straight above the wrist. */
function BentWrist({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Layer progress={progress} show={[0.1, 0.5]} opacity={[1, 1]} grow={0.3} origin={[120, 100]} pulse={0.05}>
        <Path d="M88 104q28-44 62-10l-4 20H92z" fill={appearance.skin} {...inked} />
      </Layer>
      <Drawing><Forearm appearance={appearance} /></Drawing>
      <Layer progress={progress} show={[0.1, 0.5]} grow={0.3} origin={[120, 100]} pulse={0.05}>
        <Path d="M90 102q28-38 58-8l-4 24H94z" fill={appearance.skin} />
        <Glow x={118} y={104} rx={36} ry={28} />
        <Glow x={122} y={112} rx={20} ry={12} color={BRUISE} strength={0.6} />
      </Layer>
      <Tender progress={progress} x={118} y={100} size={18} />
    </Stage>
  );
}

function swollenAnkle(bruised: boolean): FindingScene {
  const size = bruised ? 1.15 : 0.9;
  return function SwollenAnkle(props) {
    const { progress, appearance } = props;
    return (
      <Stage>
        <Swelling {...props} x={96} y={134} rx={38 * size} ry={30 * size} body={<Foot appearance={appearance} />}>
          <Glow x={98} y={134} rx={36 * size} ry={27 * size} strength={0.6} />
          {bruised && <Glow x={100} y={146} rx={32} ry={16} color={BRUISE} strength={0.9} />}
        </Swelling>
        <Tender progress={progress} x={bruised ? 92 : 108} y={bruised ? 126 : 142} size={bruised ? 19 : 15} />
      </Stage>
    );
  };
}

const Leg = ({ appearance }: { appearance: PatientAppearance }) => (
  <>
    <Path d="M52-10c4 50 16 74 14 96-2 22-4 32 2 54l4 70h56l4-70c6-22 4-32 2-54-2-22 10-46 14-96z" fill={appearance.skin} {...inked} />
    <Path d="M126-10c-2 60-6 80-4 104s-4 60-6 116h12l4-70c6-22 4-32 2-54-2-22 10-46 14-96z" fill={INK} opacity={0.16} />
    <Path d="M48-10h104l-6 40q-46 10-92 0z" fill={appearance.trousers} {...inked} />
  </>
);
const Patella = () => <Path d="M82 100c0-24 36-24 36 0 0 22-36 22-36 0zM78 126q22 10 44 0" {...detail} strokeOpacity={0.6} />;

function SwollenKnee(props: FindingProps) {
  const { progress, appearance } = props;
  return (
    <Stage>
      <Swelling {...props} x={100} y={102} rx={53} ry={46} body={<Leg appearance={appearance} />}>
        <Glow x={100} y={102} rx={52} ry={44} strength={0.55} />
        <Patella />
      </Swelling>
      {/* The inner side of the right knee. */}
      <Tender progress={progress} x={138} y={104} size={17} />
    </Stage>
  );
}

function KneeTender({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><Leg appearance={appearance} /><Patella /></Drawing>
      <Tender progress={progress} x={100} y={100} size={30} />
    </Stage>
  );
}

function ShinPoint({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><Shin appearance={appearance} /></Drawing>
      <Layer progress={progress} grow={0.3} origin={[92, 112]}>
        <Ellipse cx={92} cy={112} rx={17} ry={22} fill={tone(appearance.skin, 0.2)} />
      </Layer>
      <Tender progress={progress} x={92} y={112} size={23} />
    </Stage>
  );
}

function thighs(swollen: boolean): FindingScene {
  const sides = [56, 144];
  return function Thighs({ progress, appearance }) {
    const size = { progress, show: [0.08, 0.5], grow: 0.8, pulse: 0.03 } as const;
    return (
      <Stage>
        {swollen && sides.map((x) => (
          <Layer key={x} {...size} opacity={[1, 1]} origin={[x, 96]}><Ellipse cx={x} cy={98} rx={45} ry={74} fill={appearance.skin} {...inked} /></Layer>
        ))}
        <Drawing><Path d="M18 30c0 70 14 110 16 180h44c4-70 18-110 18-180zM104 30c0 70 14 110 18 180h44c2-70 16-110 16-180z" fill={appearance.skin} {...inked} /></Drawing>
        {sides.map((x) => (
          <Layer key={x} {...size} origin={[x, 96]}>
            {swollen && <Ellipse cx={x} cy={98} rx={43.5} ry={72.5} fill={appearance.skin} />}
            <Glow x={x} y={102} rx={swollen ? 42 : 30} ry={56} strength={swollen ? 0.85 : 0.5} />
            <Path d={`M${x - 10} 66q-4 36 2 74M${x + 10} 66q4 36-2 74`} {...detail} strokeOpacity={0.5} />
          </Layer>
        ))}
        <Drawing><Path d="M10-10h180v56q-46 12-90 2-44 10-90-2z" fill={appearance.trousers} {...inked} /></Drawing>
      </Stage>
    );
  };
}

/** The right shoulder lost its round shape; the dashes show where it was. */
function SquareShoulder({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing>
        <Path d="M210 210V-10h-64c2 34-4 44-24 50l-62 12c-10 2-12 8-12 20 0 14 6 22 2 40L32 210z" fill={appearance.skin} {...inked} />
        <Path d="M210 60c-26 0-40 14-44 40l-8 110h52z" fill={clinic.paper} {...inked} />
        <Path d="M152 36q-30 12-62 14M96 110q-8 40-10 100" {...detail} />
      </Drawing>
      <Layer progress={progress} show={[0.1, 0.35]}>
        <Path d="M120 40C62 34 28 62 34 118" fill="none" stroke={clinic.highlight} strokeWidth={4} strokeDasharray="8 8" strokeLinecap="round" />
      </Layer>
      <Layer progress={progress} show={[0.4, 0.6]} move={{ at: [0.4, 0.55, 0.7, 0.85, 1], x: [-12, 0, -8, 0, 0] }}>
        <Path d="M6 78h30M26 68l12 10-12 10" {...detail} stroke={clinic.highlight} strokeWidth={6} />
      </Layer>
      <Tender progress={progress} x={64} y={72} size={22} />
    </Stage>
  );
}

function SwollenHand(props: FindingProps) {
  return (
    <Stage>
      <Swelling {...props} x={78} y={114} rx={31} ry={27} body={<Forearm appearance={props.appearance} />}>
        <Glow x={78} y={114} rx={30} ry={25} strength={0.7} />
      </Swelling>
    </Stage>
  );
}

/* Abdomen and back. */

function tenderBelly(points: readonly (readonly [number, number, number?])[], guarding = false): FindingScene {
  return function TenderBelly({ progress, appearance }) {
    return (
      <Stage>
        <Drawing>
          <Belly appearance={appearance} />
          <Path d="M100 58v112M50 112h100" {...detail} strokeOpacity={0.35} strokeDasharray="6 6" />
        </Drawing>
        {points.map(([x, y, size]) => <Tender key={`${x}-${y}`} progress={progress} x={x} y={y} size={size ?? 24} />)}
        {guarding && (
          // The muscles tighten over the painful place.
          <Layer progress={progress} show={[0.45, 0.65]} pulse={0.05} origin={[74, 138]}>
            <Path d="M52 118q22-10 44 0M50 138h46M54 158q20 8 40 0" {...detail} strokeWidth={4.5} />
          </Layer>
        )}
      </Stage>
    );
  };
}

/** From the side, where the swelling is easy to see; the dashes show a flat abdomen. */
function BloatedBelly({ progress, appearance }: FindingProps) {
  const flat = 'M84 58C74 84 74 118 84 152';
  return (
    <Stage>
      <Drawing>
        <Path d="M84 40h72c10 40 6 90 0 130H84C74 130 74 80 84 40z" fill={appearance.skin} {...inked} />
      </Drawing>
      <Layer progress={progress} show={[0.1, 0.6]} opacity={[1, 1]} grow={0.5} origin={[110, 106]} pulse={0.03}>
        <Path d="M112 52C64 54 34 78 34 110s30 50 78 52z" fill={appearance.skin} {...inked} />
        <Path d="M50 88q8-16 24-22" {...detail} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
        <Path d="M36 116l8 2" {...detail} strokeWidth={4} />
      </Layer>
      <Drawing>
        <Path d="M110 54h34v106h-34z" fill={appearance.skin} />
        <Path d="M76-10h88l-6 66q-38 10-78-2z" fill={appearance.shirt} {...inked} />
        <Path d="M78 156q40 14 80 0l6 54H76z" fill={appearance.trousers} {...inked} />
      </Drawing>
      <Layer progress={progress} show={[0.3, 0.5]}>
        <Path d={flat} fill="none" stroke={clinic.highlight} strokeWidth={4} strokeDasharray="8 8" strokeLinecap="round" />
      </Layer>
    </Stage>
  );
}

const injectionMarks = spots(Belly, [<Path key="marks" d={dots('76,120 84,128 72,132 124,122 130,130 118,132')} stroke="#A5484A" strokeWidth={5} strokeLinecap="round" />]);

function tenderBack(x: number, y: number, size: number): FindingScene {
  return function TenderBack({ progress, appearance }) {
    return (
      <Stage>
        <Drawing><Back appearance={appearance} /></Drawing>
        <Tender progress={progress} x={x} y={y} size={size} />
      </Stage>
    );
  };
}

/* What is heard. The marks show where, and not what is wrong inside. */

function lungSound(kind: 'crackles' | 'wheeze'): FindingScene {
  const places = kind === 'crackles' ? [[70, 126]] : [[70, 80], [130, 80], [70, 126], [130, 126]];
  return function LungSound({ progress, appearance }) {
    return (
      <Stage>
        <Drawing>
          <Chest appearance={appearance} />
          <Path d="M92 50c-24 4-42 44-40 92 14 10 34 6 40-4zM108 50c24 4 42 44 40 92-14 10-34 6-40-4z" fill="#F3C9C4" fillOpacity={0.9} {...inked} strokeWidth={2.5} />
          <Path d="M100 24v34M100 58l-16 16M100 58l16 16" {...detail} strokeWidth={5} />
        </Drawing>
        {places.map(([x, y], index) => (
          <Layer key={`${x}-${y}`} progress={progress} show={[0.1 + index * 0.06, 0.25 + index * 0.06]} origin={[x, y]} pulse={0.18} beats={5}>
            <Glow x={x} y={y} rx={22} color={kind === 'crackles' ? '#3A6FC0' : clinic.highlight} />
            {kind === 'crackles' ? (
              <Path d={dots(`${x - 9},${y - 6} ${x + 5},${y - 10} ${x + 10},${y + 3} ${x - 2},${y + 2} ${x - 10},${y + 9} ${x + 4},${y + 12}`)} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
            ) : (
              <Path d={`M${x - 14} ${y}q5-9 9 0t9 0 9 0`} {...detail} stroke="#FFFFFF" strokeWidth={4} />
            )}
          </Layer>
        ))}
      </Stage>
    );
  };
}

function IrregularPulse({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing>
        <Chest appearance={appearance} />
        <Rect x={12} y={126} width={176} height={60} rx={8} fill="#04141C" {...inked} />
      </Drawing>
      <Layer progress={progress} show={[0, 0.1]} origin={[118, 84]} pulse={0.2} beats={7}>
        <Path d="M118 106c-32-20-26-42-12-42 6 0 10 4 12 8 2-4 6-8 12-8 14 0 20 22-12 42z" fill="#D8433B" {...inked} />
      </Layer>
      <Layer progress={progress} show={[0.1, 0.5]} move={{ at: [0, 0.8], x: [60, 0] }}>
        <Path d="M18 160h12l4-22 5 30 4-8h10l4-22 5 30 4-8h34l4-22 5 30 4-8h6l4-22 5 30 4-8h26l4-22 5 30 4-8h6" {...detail} stroke="#3BE8A0" strokeWidth={3} />
      </Layer>
    </Stage>
  );
}

/* Nerves. */

/** The right corner of the mouth hangs when smiling. */
function FaceDroop({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing>
        <Path d="M10-10h180v110c0 60-40 96-90 96S10 160 10 100z" fill={appearance.skin} {...inked} />
        <Path d="M86-10v66c-8 12 0 18 14 18s22-6 14-18v-66" {...detail} strokeOpacity={0.6} />
        <Path d="M100 112q30 10 46-12M150 92q8 8 4 20" {...detail} strokeWidth={6} />
      </Drawing>
      <Layer progress={progress} show={[0.1, 0.5]} opacity={[1, 1]} origin={[100, 112]} turn={{ at: [0.1, 0.55], degrees: [24, 0] }}>
        <Path d="M101 112q-26 2-44 26" {...detail} strokeWidth={6} />
      </Layer>
      <Layer progress={progress} show={[0.5, 0.7]} move={{ at: [0.5, 0.65, 0.8, 1], y: [-8, 0, -6, 0] }}>
        <Path d="M36 104v34M26 128l10 12 10-12" {...detail} stroke={clinic.highlight} strokeWidth={6} />
        <Path d="M42 60q-8 24 4 40" {...detail} strokeOpacity={0.5} strokeWidth={4} />
      </Layer>
    </Stage>
  );
}

const Arm = ({ x, appearance }: { x: number; appearance: PatientAppearance }) => (
  <>
    <Path d={`M${x - 11} 136V34a11 12 0 0 1 22 0v102z`} fill={appearance.skin} {...inked} />
    <Path d={`M${x - 15} 176V92h30v84z`} fill={appearance.shirt} {...inked} />
    <Path d={`M${x - 4} 24v12M${x + 4} 24v12`} {...detail} />
  </>
);

/** Both arms are raised, and the right one sinks. */
function ArmDrift({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing>
        <G transform="translate(24 50) scale(0.7)"><Arm x={166} appearance={appearance} /></G>
        <G transform="translate(40 60) scale(0.6)"><Portrait appearance={appearance} /></G>
      </Drawing>
      <Layer progress={progress} opacity={[1, 1]} origin={[60, 168]} turn={{ at: [0.2, 0.75], degrees: [0, -34] }}>
        <G transform="translate(36 50) scale(0.7)"><Arm x={34} appearance={appearance} /></G>
      </Layer>
      <Layer progress={progress} show={[0.55, 0.75]}>
        <Path d="M36 24q-20 8-24 32M4 42l8 15 14-9" {...detail} stroke={clinic.highlight} strokeWidth={6} />
      </Layer>
    </Stage>
  );
}

/** Two bare feet: both are weak, and part of the skin feels less. */
function WeakFeet({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><Path d="M20 210V96h52v114zM128 210V96h52v114z" fill={appearance.skin} {...inked} /></Drawing>
      {[46, 154].map((x) => (
        <Layer key={x} progress={progress} opacity={[1, 1]} origin={[x, 120]} turn={{ at: [0.1, 0.25, 0.4, 0.65], degrees: [0, 7, 0, x < 100 ? -26 : 26] }}>
          <Path d={`M${x - 26} 128V70c0-46 52-46 52 0v58q-26 12-52 0z`} fill={appearance.skin} {...inked} />
          <Path d={`M${x - 14} 48v12M${x - 4} 42v13M${x + 6} 42v13M${x + 15} 48v12`} {...detail} />
        </Layer>
      ))}
      <Layer progress={progress} show={[0.5, 0.75]}>
        <Path d={dots('34,150 46,160 58,150 34,172 46,182 58,172 142,150 154,160 166,150 142,172 154,182 166,172')} stroke="#3A6FC0" strokeWidth={6} strokeLinecap="round" />
      </Layer>
    </Stage>
  );
}

/** The head is bent forward, and stops long before the chin reaches the chest. */
function StiffNeck({ progress, appearance }: FindingProps) {
  const y = { at: [0, 0.25, 0.35, 0.6, 0.7, 1], y: [0, 9, 0, 9, 0, 0] };
  return (
    <Stage>
      <Drawing><Shoulders appearance={appearance} /></Drawing>
      <Layer progress={progress} opacity={[1, 1]} move={y}><Portrait appearance={appearance} shoulders={false} /></Layer>
      <Layer progress={progress} show={[0.2, 0.35]} pulse={0.06} origin={[100, 140]}>
        <Glow x={66} y={142} rx={20} ry={26} />
        <Glow x={134} y={142} rx={20} ry={26} />
        <Path d="M42 120l-16-8M38 138H20M42 156l-16 8M158 120l16-8M162 138h18M158 156l16 8" {...detail} stroke={SORE} strokeWidth={5} />
      </Layer>
    </Stage>
  );
}

function Confused({ progress, appearance }: FindingProps) {
  return (
    <Stage>
      <Drawing><G transform="translate(20 40) scale(0.8)"><Portrait appearance={appearance} /></G></Drawing>
      {[[34, 50], [100, 26], [166, 50]].map(([x, y], index) => (
        <Layer key={x} progress={progress} show={[0.1 + index * 0.15, 0.25 + index * 0.15]} origin={[x, y]} grow={0.3} pulse={0.15} beats={3 + index}>
          <Path d={`M${x - 9} ${y - 8}c0-14 20-14 19 1 0 8-9 8-9 15M${x + 1} ${y + 18}h.1`} {...detail} stroke="#FFFFFF" strokeWidth={6} />
        </Layer>
      ))}
    </Stage>
  );
}

/* Urine. */

function urine(color: string, pads: readonly string[]): FindingScene {
  return function Urine({ progress }) {
    return (
      <Stage>
        <Drawing>
          <Path d="M24 60h92l-10 126H34z" fill="#FFFFFF" {...inked} />
          <Path d="M27 96h86l-7 90H34z" fill={color} {...inked} />
          <Path d="M36 104l5 70" {...detail} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={5} />
          <Path d="M140 14h32v172h-32z" fill="#FFFFFF" {...inked} />
          {pads.map((_, index) => <Rect key={index} x={145} y={24 + index * 32} width={22} height={22} fill="#F3EAC8" {...inked} strokeWidth={2} />)}
        </Drawing>
        {pads.map((pad, index) => (
          <Layer key={index} progress={progress} show={[0.15 + index * 0.12, 0.4 + index * 0.12]}>
            <Rect x={145} y={24 + index * 32} width={22} height={22} fill={pad} {...inked} strokeWidth={2} />
          </Layer>
        ))}
      </Stage>
    );
  };
}
const NEGATIVE = '#F3EAC8';

export const externalFindings = {
  throatInfected: throat({ red: 1, tonsils: true, exudate: true }),
  throatPink: throat({ red: 0.45 }),
  throatAbscess: throat({ red: 0.9, abscess: true }),
  throatBlood: throat({ blood: true }),
  throatDry: throat({ dry: true }),
  throatSwollen: throat({ red: 0.5, swollen: true }),
  toothMissing: throat({ missingTooth: true }),
  petechiaeFew: petechiae(false),
  petechiaeMany: petechiae(true),
  bites: spots(Shin, [<Bites key={0} at="82,50 102,60" />, <Bites key={1} at="74,104 96,112 84,128" />, <Bites key={2} at="118,92 116,158" />]),
  hives,
  crusts,
  scald,
  cut,
  flushed,
  pale,
  paleSweaty,
  hotSkin,
  splashedCheek,
  headBump: HeadBump,
  redNose: RedNose,
  noseBleed: NoseBleed,
  lipBlisters: LipBlisters,
  heelWound: HeelWound,
  toeFungus: ToeFungus,
  ingrownNail: IngrownNail,
  eyeDischarge: redEye(LEFT_EYE, { discharge: true, lid: true }),
  eyeChemical: redEye(RIGHT_EYE, { tears: true, lid: true }),
  eyeClosed: ClosedEye,
  eyeCornea: redEye(RIGHT_EYE, { tears: true, spot: true }),
  earInfected: InfectedEar,
  nodesBoth: nodes(['left', 'right']),
  nodesRight: nodes(['right']),
  nodesLeft: nodes(['left']),
  bentWrist: BentWrist,
  ankleSwollen: swollenAnkle(false),
  ankleBruised: swollenAnkle(true),
  kneeSwollen: SwollenKnee,
  kneeTender: KneeTender,
  shinPoint: ShinPoint,
  thighsSore: thighs(false),
  thighsSwollen: thighs(true),
  shoulderSquare: SquareShoulder,
  handSwollen: SwollenHand,
  bellyBloated: BloatedBelly,
  bellyGuarding: tenderBelly([[74, 138]], true),
  bellyUpper: tenderBelly([[100, 72]]),
  bellyLowerLeft: tenderBelly([[128, 138]]),
  bellyLowerMiddle: tenderBelly([[100, 156, 20]]),
  bellyAllOver: tenderBelly([[74, 84, 18], [126, 84, 18], [100, 112, 18], [74, 140, 18], [126, 140, 18]]),
  injectionMarks,
  backMuscle: tenderBack(124, 150, 26),
  backMidline: tenderBack(100, 156, 22),
  crackles: lungSound('crackles'),
  wheeze: lungSound('wheeze'),
  pulseIrregular: IrregularPulse,
  faceDroop: FaceDroop,
  armDrift: ArmDrift,
  feetWeak: WeakFeet,
  neckStiff: StiffNeck,
  confused: Confused,
  urineBrown: urine('#6B3A1E', ['#2E6B4F', NEGATIVE, NEGATIVE, NEGATIVE, NEGATIVE]),
  urineDark: urine('#C98A2B', [NEGATIVE, NEGATIVE, NEGATIVE, NEGATIVE, NEGATIVE]),
  urineInfected: urine('#EFD76A', [NEGATIVE, '#8C5AA8', '#E68AA8', NEGATIVE, NEGATIVE]),
} satisfies Record<string, FindingScene>;

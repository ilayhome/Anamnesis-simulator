import type { ReactElement } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { clinic, detail, inked } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
import type { SupplyId } from '@/data/medicines';
import type { TreatmentId } from '@/engine/managementActions';

export const PACKAGE = { width: 60, height: 50 } as const;
const LINE = 1.8;
const GLASS = '#8A4B2A';
const WHITE = '#F4F7FB';

/** What the symbol on a package shows. All packages stand on y = 48. */
type Symbol = ReactElement;
const line = { ...detail, strokeWidth: 1.7 } as const;
const white = { ...line, stroke: '#FFFFFF' } as const;

const symbols = {
  lips: <Path d="M23 29q4-5 7-2 3-3 7 2-7 7-14 0zM23 29h14" {...line} />,
  foot: <Path d="M26 23h7v7l6 3v4H26z" {...line} />,
  joint: <Path d="M25 22l5 7-3 8M30 29l6 3" {...line} strokeWidth={2.6} />,
  pill: <Path d="M25 33l8-8a3.5 3.5 0 0 1 5 5l-8 8a3.5 3.5 0 0 1-5-5zM29 29l5 5" {...line} />,
  round: <Path d="M23 31a7 7 0 1 0 14 0 7 7 0 1 0-14 0M25 31h10" {...line} />,
  heart: <Path d="M30 38l-7-7q-3-6 3-7 3 0 4 3 1-3 4-3 6 1 3 7z" {...line} />,
  stop: <Path d="M23 31a7 7 0 1 0 14 0 7 7 0 1 0-14 0M25 26l10 10" {...line} />,
  flame: <Path d="M30 22q8 7 5 13-5 6-10 0-2-5 3-7 1-3 2-6z" {...line} />,
  leaf: <Path d="M23 38q0-14 14-15 0 14-14 15zM23 38l9-9" {...line} />,
};

function Box({ color, symbol }: { color: string; symbol: Symbol }) {
  return (
    <>
      <Shading color={color} direction="across" depth={0.25} />
      <Path d="M6 20l5-5h43l-5 5z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Path d="M49 20l5-5v28l-5 5z" fill={shaded(color, 'across')} {...inked} strokeWidth={LINE} />
      <Rect x={6} y={20} width={43} height={28} fill={WHITE} {...inked} strokeWidth={LINE} />
      <Path d="M6 20h12v28H6z" fill={shaded(color, 'across')} {...inked} strokeWidth={LINE} />
      <Path d="M10 25v10M14 25v6" {...white} />
      <G transform="translate(4 3)">{symbol}</G>
    </>
  );
}

function Tube({ color, symbol }: { color: string; symbol: Symbol }) {
  return (
    <>
      <Shading color={color} direction="across" />
      <Path d="M12 6h36v5H12z" fill={clinic.metal} {...inked} strokeWidth={LINE} />
      <Path d="M13 11h34l-7 27H20z" fill={shaded(color, 'across')} {...inked} strokeWidth={LINE} />
      <Path d="M23 38h14v10H23z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Path d="M27 40v6M30 40v6M33 40v6" {...line} strokeWidth={1.2} />
      <Circle cx={30} cy={23} r={9} fill={WHITE} />
      <G transform="translate(6 -1) scale(0.8)">{symbol}</G>
    </>
  );
}

function Bottle({ color, cap = WHITE, label = WHITE, children }: { color: string; cap?: string; label?: string; children?: ReactElement }) {
  return (
    <>
      <Shading color={color} direction="across" />
      <Rect x={23} y={3} width={14} height={8} rx={2} fill={cap} {...inked} strokeWidth={LINE} />
      <Path d="M25 11h10v4q8 2 8 9v20a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V24q0-7 8-9z" fill={shaded(color, 'across')} {...inked} strokeWidth={LINE} />
      <Path d="M17 26h26v15H17z" fill={label} {...inked} strokeWidth={LINE} />
      {children ?? <Path d="M22 31h16M22 36h10" {...line} />}
    </>
  );
}

function Dropper({ color }: { color: string }) {
  return (
    <>
      <Shading color={color} direction="across" />
      <Path d="M27 14V7q0-4 3-4t3 4v7z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Path d="M23 14h14v5H23z" fill={clinic.metal} {...inked} strokeWidth={LINE} />
      <Path d="M20 19h20v26a3 3 0 0 1-3 3H23a3 3 0 0 1-3-3z" fill={shaded(color, 'across')} {...inked} strokeWidth={LINE} />
      <Path d="M20 26h20v14H20z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Path d="M30 28q5 6 0 9-5-3 0-9z" {...line} fill="#8ED6F8" />
    </>
  );
}

const treatmentPackages: Partial<Record<TreatmentId, ReactElement>> = {
  'treat.antiviral': <Tube color="#3E9BC9" symbol={symbols.lips} />,
  'treat.antifungal': <Tube color="#3C9D5D" symbol={symbols.foot} />,
  'treat.painGel': <Tube color="#E08A2C" symbol={symbols.joint} />,
  'treat.soothingLotion': <Bottle color="#F2A9B8" cap="#E57F96" />,
  'treat.antiseptic': <Bottle color={GLASS} label="#F2C14E" />,
  'treat.footPowder': (
    <Bottle color={WHITE} cap="#4A90D9" label="#4A90D9"><Path d="M24 30h.1M30 33h.1M36 30h.1M27 37h.1M33 37h.1" {...white} strokeWidth={3} /></Bottle>
  ),
  'treat.dipyrone': <Box color="#3E7CC0" symbol={symbols.round} />,
  'treat.paracetamol': <Box color="#D9483B" symbol={symbols.pill} />,
  'treat.ibuprofen': <Box color="#8E5BB5" symbol={symbols.pill} />,
  'treat.diclofenac': <Box color="#E08A2C" symbol={symbols.joint} />,
  'treat.aspirin': <Box color="#3C9D5D" symbol={symbols.heart} />,
  'treat.antidiarrheal': <Box color="#2F6F9F" symbol={symbols.stop} />,
  'treat.antacid': <Box color="#3BB3A0" symbol={symbols.flame} />,
  'treat.laxative': <Box color="#7DA83A" symbol={symbols.leaf} />,
  'treat.lozenges': (
    <>
      <Rect x={7} y={14} width={46} height={34} rx={4} fill={clinic.metal} {...inked} strokeWidth={LINE} />
      {[16, 30, 44].flatMap((x) => [23, 38].map((y) => <Path key={`${x}-${y}`} d={`M${x} ${y - 6}l5 3v6l-5 3-5-3v-6z`} fill="#F2C14E" {...inked} strokeWidth={1.4} />))}
    </>
  ),
  'treat.nasalDrops': <Dropper color="#D9483B" />,
  'treat.earDrops': <Dropper color="#7BC47F" />,
  'treat.oralGlucose': (
    <>
      <Path d="M14 10h32l3 38H11z" fill="#FFFFFF" {...inked} strokeWidth={LINE} />
      <Path d="M14 10h32l1 9H13z" fill="#4A90D9" {...inked} strokeWidth={LINE} />
      <Path d="M22 28h9v9h-9zM32 32h8v8h-8z" {...line} fill="#E4EEF6" />
    </>
  ),
  'treat.rinsing': (
    <>
      {[8, 23, 38].map((x) => (
        <G key={x}>
          <Path d={`M${x} 10h14v6H${x}z`} fill="#7DD3FC" {...inked} strokeWidth={LINE} />
          <Path d={`M${x + 4} 16h6l3 8v20a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V24z`} fill="#D8F1FB" {...inked} strokeWidth={LINE} />
          <Path d={`M${x + 3} 32h8M${x + 3} 37h8`} {...line} stroke="#3A9BD0" />
        </G>
      ))}
    </>
  ),
  'treat.woundCare': (
    <>
      <Rect x={5} y={28} width={28} height={20} fill="#FFFFFF" {...inked} strokeWidth={LINE} />
      <Path d="M19 32v12M13 38h12" {...line} stroke="#3C9D5D" strokeWidth={3} />
      <Path d="M24 14h26v18H24z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Ellipse cx={50} cy={23} rx={5} ry={9} fill={WHITE} {...inked} strokeWidth={LINE} />
      <Ellipse cx={50} cy={23} rx={2} ry={4} {...line} fill={clinic.wood} />
      <Path d="M29 18v10M34 18v10M39 18v10" {...line} strokeOpacity={0.4} />
    </>
  ),
  'treat.localCooling': (
    <>
      <Shading color="#4A90D9" />
      <Rect x={6} y={18} width={48} height={30} rx={8} fill={shaded('#4A90D9')} {...inked} strokeWidth={LINE} />
      <Path d="M30 23v20M21 28l18 10M39 28l-18 10" {...white} strokeWidth={2.4} />
    </>
  ),
  'treat.inhaler': (
    <>
      <Path d="M20 4h14v16H20z" fill={clinic.metal} {...inked} strokeWidth={LINE} />
      <Path d="M17 14h20v20h13v14H17z" fill="#4A90D9" {...inked} strokeWidth={LINE} />
      <Path d="M44 36h9v10h-9z" fill="#2C5F99" {...inked} strokeWidth={LINE} />
    </>
  ),
  'treat.epinephrine': (
    <G transform="rotate(-24 30 30)">
      <Path d="M4 22h46v15H4z" fill="#F2C14E" {...inked} strokeWidth={LINE} />
      <Path d="M4 22h10v15H4z" fill="#4A90D9" {...inked} strokeWidth={LINE} />
      <Path d="M44 22h12v15H44z" fill="#E4572E" {...inked} strokeWidth={LINE} />
      <Path d="M20 27h18M20 32h12" {...line} />
    </G>
  ),
  'treat.intravenousAccess': (
    <>
      <Path d="M12 6h24v30q0 5-5 5H17q-5 0-5-5z" fill="#D8F1FB" {...inked} strokeWidth={LINE} />
      <Path d="M12 18h24v18q0 5-5 5H17q-5 0-5-5z" fill="#8ED6F8" />
      <Path d="M21 6V2h6v4M24 41v4q0 3 8 3h8q9 0 9-9V24" {...line} strokeWidth={2.4} />
      <Path d="M45 14h8v11h-8z" fill="#7BC47F" {...inked} strokeWidth={LINE} />
    </>
  ),
};

const pump = (color: string, label: string) => (
  <>
    <Path d="M30 14V6M30 6H16v4" {...line} strokeWidth={3} />
    <Shading color={color} direction="across" />
    <Path d="M23 13h14v5H23z" fill={clinic.metal} {...inked} strokeWidth={LINE} />
    <Path d="M16 18h28v27a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3z" fill={shaded(color, 'across')} {...inked} strokeWidth={LINE} />
    <Path d="M16 25h28v15H16z" fill={label} {...inked} strokeWidth={LINE} />
    <Path d="M30 27v10M25 32h10" {...white} strokeWidth={3} />
  </>
);

const supplyPackages: Record<SupplyId, ReactElement> = {
  handRub: pump('#CFEFFA', '#3A9BD0'),
  scrub: pump('#F2A9B8', '#C2476A'),
  surface: <Bottle color="#F2C14E" cap="#D9483B" />,
  paraffin: <Bottle color="#E4EEF6" cap="#5E7C92" label="#5E7C92"><Path d="M22 31h16M22 36h10" {...white} /></Bottle>,
  pads: (
    <>
      <Path d="M7 22h46v26H7z" fill="#3A9BD0" {...inked} strokeWidth={LINE} />
      <Path d="M18 12h24v16H18z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Path d="M12 34h20M12 40h12" {...white} />
    </>
  ),
  gloves: (
    <>
      <Path d="M20 24V9c0-4 5-4 5 0v7V6c0-4 5-4 5 0v10V8c0-4 5-4 5 0v16z" fill="#6FC8E8" {...inked} strokeWidth={LINE} />
      <Path d="M6 22h48v26H6z" fill={WHITE} {...inked} strokeWidth={LINE} />
      <Ellipse cx={30} cy={23} rx={14} ry={4} fill="#6FC8E8" {...inked} strokeWidth={LINE} />
      <Path d="M14 34h32M14 40h20" {...line} />
    </>
  ),
};

/** Our own drawing of a generic package, without any maker's design. */
export function Package({ id, scale = 1 }: { id: TreatmentId | SupplyId; scale?: number }) {
  const drawing = id in supplyPackages ? supplyPackages[id as SupplyId] : treatmentPackages[id as TreatmentId];
  return (
    <Svg width={PACKAGE.width * scale} height={PACKAGE.height * scale} viewBox={`0 0 ${PACKAGE.width} ${PACKAGE.height}`}>{drawing}</Svg>
  );
}

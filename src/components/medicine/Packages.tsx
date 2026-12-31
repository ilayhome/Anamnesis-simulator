import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { clinic, detail, INK, inked, tone } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
import type { SupplyId } from '@/data/medicines';
import type { TreatmentId } from '@/engine/managementActions';

interface PackageDrawing {
  width: number;
  height: number;
  /** Where the name is printed. */
  print: { x: number; y: number; width: number; height: number; color: string; size: number };
  drawing: ReactElement;
}

const WHITE = '#F6F8FB';
const AMBER = '#5A3420';
const LINE = 2;
const edge = { ...inked, strokeWidth: LINE } as const;
const fine = { ...detail, strokeWidth: 1.3 } as const;
const gloss = { ...detail, stroke: '#FFFFFF', strokeWidth: 2.4, strokeOpacity: 0.6 } as const;

/** A carton seen slightly from above, with a colored swoosh behind its symbol. */
function carton(width: number, height: number, face: string, accent: string, print: string, size: number, symbol?: ReactElement): PackageDrawing {
  const front = width - 7;
  const top = 7;
  return {
    width,
    height,
    print: { x: 2, y: top + 2, width: front - 3, height: (height - top) * (symbol ? 0.56 : 0.9), color: print, size },
    drawing: (
      <>
        <Shading color={face} depth={0.16} />
        <Path d={`M1 ${top}l6-6h${front - 1}l-6 6z`} fill={tone(face, 0.45)} {...edge} />
        <Path d={`M${front} ${top}l6-6v${height - top - 1}l-6 6z`} fill={tone(accent, -0.3)} {...edge} />
        <Path d={`M1 ${top}h${front - 1}v${height - top - 1}h-${front - 1}z`} fill={shaded(face)} {...edge} />
        <Path d={`M2 ${height - 11}q${front * 0.45} -7 ${front - 3} 1v${8}h-${front - 3}z`} fill={accent} />
        <Path d={`M4 ${top + 3}h${front * 0.3}`} {...gloss} strokeWidth={1.6} />
        {symbol && <G transform={`translate(${front - 14} ${height - 14})`}>{symbol}</G>}
      </>
    ),
  };
}

const pill = <G transform="rotate(-25 5 5)"><Rect x={-1} y={2} width={13} height={6.5} rx={3.2} fill="#FFFFFF" {...edge} strokeWidth={1.3} /><Path d="M5.5 2v6.5" {...fine} /></G>;
const tablet = <><Circle cx={6} cy={5} r={5} fill="#FFFFFF" {...edge} strokeWidth={1.3} /><Path d="M3 5h6" {...fine} /></>;
const flame = <Path d="M6-2q7 6 4 11-4 4-8 0-2-4 2-6 2-2 2-5z" fill="#FFFFFF" {...edge} strokeWidth={1.3} />;
const lozenge = <Path d="M6-1l6 3.5v6L6 12l-6-3.5v-6z" fill="#F2C14E" {...edge} strokeWidth={1.3} />;
const heart = <Path d="M6 11L0 5q-2-4 2-6 3 0 4 3 1-3 4-3 4 2 2 6z" fill="#FFFFFF" {...edge} strokeWidth={1.3} />;

/** A tube that stands on its cap. */
function tube(face: string, accent: string, print: string, size: number): PackageDrawing {
  return {
    width: 46,
    height: 60,
    print: { x: 5, y: 10, width: 36, height: 22, color: print, size },
    drawing: (
      <>
        <Shading color={face} direction="across" depth={0.22} />
        <Path d="M3 1h40v6H3z" fill={tone(face, -0.12)} {...edge} />
        <Path d="M8 3v3M13 3v3M18 3v3M23 3v3M28 3v3M33 3v3M38 3v3" {...fine} strokeOpacity={0.5} />
        <Path d="M4 7h38l-6 41H10z" fill={shaded(face, 'across')} {...edge} />
        <Path d="M7.4 32q15-6 31 0L36 48H10z" fill={accent} />
        <Path d="M4 7h38l-6 41H10z" fill="none" {...edge} />
        <Path d="M9 11l4 32" {...gloss} />
        <Path d="M13 48h20v11H13z" fill={accent} {...edge} />
        <Path d="M18 50v7M23 50v7M28 50v7" {...fine} />
      </>
    ),
  };
}

/** A bottle with square shoulders and a white cap, like those on the lower shelf. */
function bottle(color: string, print: string, size: number, options: { width?: number; height?: number; cap?: string; label?: string; pump?: boolean } = {}): PackageDrawing {
  const { width = 56, height = 78, cap = WHITE, label = WHITE, pump = false } = options;
  const middle = width / 2;
  const neck = pump ? 22 : 14;
  return {
    width,
    height,
    print: { x: 5, y: neck + 20, width: width - 10, height: (height - neck) * 0.48, color: print, size },
    drawing: (
      <>
        <Shading color={color} direction="across" depth={0.28} />
        {pump ? (
          <>
            <Path d={`M${middle} 14V5M${middle + 3} 4h-19q-3 0-3 5`} {...edge} strokeWidth={7} fill="none" />
            <Path d={`M${middle} 14V5M${middle + 3} 4h-19q-3 0-3 5`} {...edge} stroke={WHITE} strokeWidth={3.4} fill="none" />
            <Path d={`M${middle - 8} 13h16v10h-16z`} fill={cap} {...edge} />
          </>
        ) : (
          <>
            <Path d={`M${middle - 10} 1h20v13h-20z`} fill={cap} {...edge} />
            <Path d={`M${middle - 5} 3v9M${middle} 3v9M${middle + 5} 3v9`} {...fine} strokeOpacity={0.5} />
          </>
        )}
        <Path
          d={`M${middle - 9} ${neck}h18q3 6 10 8 ${middle - 21} 2 ${middle - 21} 9V${height - 6}a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V${neck + 17}q0-7 ${middle - 21}-9 7-2 10-8z`}
          fill={shaded(color, 'across')}
          {...edge}
        />
        <Rect x={5} y={neck + 20} width={width - 10} height={(height - neck) * 0.48} rx={2} fill={label} {...edge} strokeWidth={1.4} />
        <Path d={`M6 ${neck + 16}q1-3 6-4`} {...gloss} />
        <Path d={`M${width - 7} ${height - 9}q0 4-5 4`} {...gloss} />
      </>
    ),
  };
}

const packages: Record<string, PackageDrawing> = {
  'treat.antiviral': {
    width: 46,
    height: 60,
    print: { x: 4, y: 8, width: 36, height: 28, color: '#FFFFFF', size: 9.5 },
    drawing: (
      <>
        <Shading color="#1D7FC0" />
        <Circle cx={22} cy={22} r={20.5} fill={shaded('#1D7FC0')} {...edge} />
        <Path d="M7 13a17 17 0 0 1 12-8" {...gloss} />
        <Path d="M2 42l5-5h38l-5 5z" fill="#6FBCE8" {...edge} />
        <Path d="M40 42l5-5v17l-5 5z" fill="#155C8E" {...edge} />
        <Path d="M2 42h38v17H2z" fill="#2E9BD6" {...edge} />
        <Path d="M9 51h20l4-3v6l-4-3" {...detail} stroke="#FFFFFF" strokeWidth={3} />
        <Path d="M9 51h8" {...detail} stroke="#F08A3C" strokeWidth={3} />
      </>
    ),
  },
  'treat.vaseline': {
    width: 46,
    height: 46,
    print: { x: 6, y: 17, width: 34, height: 15, color: '#FFFFFF', size: 10 },
    drawing: (
      <>
        <Shading color="#24509C" />
        <Path d="M4 12h38q3 16-3 33H7Q1 28 4 12z" fill="#F4EFDC" {...edge} />
        <Path d="M3 17h40v15H3z" fill={shaded('#24509C')} {...edge} />
        <Path d="M4 1h38a2 2 0 0 1 2 2v9H2V3a2 2 0 0 1 2-2z" fill="#2F66C0" {...edge} />
        <Path d="M8 4v6M14 4v6M20 4v6M26 4v6M32 4v6M38 4v6" {...fine} strokeOpacity={0.5} />
        <Path d="M9 36q0 4 2 6" {...gloss} strokeOpacity={0.9} />
      </>
    ),
  },
  'treat.antifungal': tube(WHITE, '#3C9D5D', '#1D5E36', 9.5),
  'treat.footPowder': {
    width: 38,
    height: 60,
    print: { x: 2, y: 22, width: 34, height: 22, color: '#FFFFFF', size: 8.5 },
    drawing: (
      <>
        <Shading color="#E8D9B5" direction="across" />
        <Path d="M8 1h22v11H8z" fill="#5C4633" {...edge} />
        <Path d="M12 3.5h.1M17 3.5h.1M22 3.5h.1M26 3.5h.1" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
        <Path d="M6 12h26q4 2 4 7v36a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V19q0-5 4-7z" fill={shaded('#E8D9B5', 'across')} {...edge} />
        <Path d="M2 22h34v22H2z" fill="#2F5FA3" {...edge} strokeWidth={1.4} />
        <Path d="M12 48h6v4l6 2v3H12z" fill={WHITE} {...edge} strokeWidth={1.3} />
      </>
    ),
  },
  'treat.painGel': tube('#FFF3E2', '#EE8A2A', '#B4560C', 10),
  'treat.soothingLotion': carton(44, 64, '#F9C9D6', '#EC7F9F', '#8E2347', 10.5),
  'treat.sunscreen': {
    width: 42,
    height: 64,
    print: { x: 3, y: 25, width: 36, height: 28, color: '#5A2E08', size: 10 },
    drawing: (
      <>
        <Shading color="#D98A3D" direction="across" />
        <Path d="M10 1h22l2 12H8z" fill="#8C4A1C" {...edge} />
        <Path d="M8 13h26q6 4 6 14v30a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V27q0-10 6-14z" fill={shaded('#D98A3D', 'across')} {...edge} />
        <Rect x={3} y={25} width={36} height={28} rx={2} fill="#FFE9B8" {...edge} strokeWidth={1.4} />
        <Circle cx={21} cy={19.5} r={3.4} fill="#FFE27A" {...edge} strokeWidth={1.2} />
        <Path d="M6 24q0-5 4-8" {...gloss} />
      </>
    ),
  },
  'treat.paracetamol': carton(56, 46, '#2C63B4', '#12315F', '#FFFFFF', 12, pill),
  'treat.dipyrone': carton(56, 46, '#FFD23F', '#7A3F98', '#4E1F66', 11, tablet),
  'treat.antidiarrheal': carton(56, 46, '#E3F4F2', '#2A9D8F', '#0F5C53', 11, pill),
  'treat.antacid': carton(56, 46, WHITE, '#D9483B', '#8E1F16', 11, flame),
  'treat.lozenges': carton(56, 46, '#C5342B', '#F2A33C', '#FFFFFF', 8.6, lozenge),
  'treat.nasalDrops': {
    width: 54,
    height: 58,
    print: { x: 2, y: 10, width: 26, height: 30, color: '#FFFFFF', size: 9.5 },
    drawing: (
      <>
        <Shading color="#D9483B" />
        <Path d="M1 8l5-6h27l-5 6z" fill="#F08A7F" {...edge} />
        <Path d="M28 8l5-6v49l-5 6z" fill="#2C63B4" {...edge} />
        <Path d="M1 8h27v49H1z" fill={shaded('#D9483B')} {...edge} />
        <Path d="M1 44h27v13H1z" fill="#2C63B4" {...edge} strokeWidth={1.4} />
        <Path d="M40 33v-8q0-4 3-4t3 4v8z" fill={WHITE} {...edge} />
        <Path d="M36 33h14q3 2 3 6v15a3 3 0 0 1-3 3H36a3 3 0 0 1-3-3V39q0-4 3-6z" fill={WHITE} {...edge} />
        <Path d="M33 42h20v9H33z" fill="#D9483B" {...edge} strokeWidth={1.4} />
        <Path d="M43 44q3 4 0 5-3-1 0-5z" fill="#FFFFFF" />
      </>
    ),
  },
  'treat.woundCare': {
    width: 66,
    height: 50,
    print: { x: 6, y: 34, width: 54, height: 14, color: INK, size: 10.5 },
    drawing: (
      <>
        <Path d="M8 20h20v18H8zM32 14h28v6H32zM32 20h28v6H32zM32 26h28v6H32z" fill="#FFFFFF" {...edge} strokeWidth={1.6} />
        {[14, 26].map((cx) => (
          <G key={cx}>
            <Path d={`M${cx - 8} 14v20h12V14z`} fill="#EDE6D6" {...edge} />
            <Ellipse cx={cx - 2} cy={14} rx={6} ry={4} fill={WHITE} {...edge} />
            <Circle cx={cx - 2} cy={14} r={1.4} fill={INK} />
          </G>
        ))}
        <Path d="M1 31h64l-5 18H6z" fill={clinic.metal} {...edge} />
        <Path d="M5 34h22" {...gloss} />
      </>
    ),
  },
  'treat.localCooling': {
    width: 60,
    height: 42,
    print: { x: 4, y: 21, width: 52, height: 16, color: '#FFFFFF', size: 10.5 },
    drawing: (
      <>
        <Shading color="#3C8BD9" />
        <Path d="M5 4q25-5 50 0 5 18 0 34-25 5-50 0-5-17 0-34z" fill={shaded('#3C8BD9')} {...edge} />
        <Path d="M30 7v13M24 10l12 7M36 10l-12 7" {...detail} stroke="#FFFFFF" strokeWidth={2.2} />
        <Path d="M8 9q-2 9 0 18" {...gloss} />
      </>
    ),
  },
  gloves: {
    ...carton(68, 46, '#2B3440', '#3C9D5D', '#FFFFFF', 11),
    drawing: (
      <>
        <Path d="M1 13l7-10h59l-7 10z" fill="#46525F" {...edge} />
        <Path d="M60 13l7-10v32l-7 10z" fill="#1B222B" {...edge} />
        <Path d="M1 13h59v32H1z" fill="#2B3440" {...edge} />
        <Path d="M18 9q3-9 10-6 3-3 7 0 5-2 8 2 6 1 4 5-14 5-29-1z" fill="#3FA7E0" {...edge} />
        <Path d="M4 38h20" {...detail} stroke="#7ED957" strokeWidth={3} />
      </>
    ),
    print: { x: 2, y: 16, width: 57, height: 18, color: '#FFFFFF', size: 11 },
  },
  pads: carton(48, 40, WHITE, '#2E9BD6', '#14507A', 10.5),
  surface: bottle('#F2C14E', INK, 8.5, { width: 42, height: 58, cap: '#D9483B' }),
  'treat.epinephrine': {
    width: 60,
    height: 40,
    print: { x: 13, y: 15, width: 34, height: 17, color: INK, size: 10 },
    drawing: (
      <>
        <Shading color="#FFD23F" />
        <Path d="M10 13h38v21H10z" fill={shaded('#FFD23F')} {...edge} />
        <Path d="M1 16h9v15H1z" fill="#2C63B4" {...edge} />
        <Path d="M48 15h11v17H48z" fill="#E4572E" {...edge} />
        <Path d="M14 16h20" {...gloss} />
        <Path d="M40 6H20M26 2l-6 4 6 4" {...detail} stroke="#FFFFFF" strokeWidth={2.4} transform="translate(60 0) scale(-1 1)" />
      </>
    ),
  },
  'treat.inhaler': {
    width: 52,
    height: 54,
    print: { x: 3, y: 36, width: 46, height: 15, color: '#FFFFFF', size: 10 },
    drawing: (
      <>
        <Shading color="#3C8BD9" direction="across" />
        <Path d="M14 1h16v14H14z" fill={clinic.metal} {...edge} />
        <Path d="M10 11h24v22h17v20H15q-5 0-5-6z" fill={shaded('#3C8BD9', 'across')} {...edge} />
        <Path d="M44 33h7v20h-7z" fill="#1E4F86" {...edge} />
        <Path d="M14 16v14" {...gloss} />
      </>
    ),
  },
  'treat.aspirin': carton(56, 42, WHITE, '#D9483B', '#8E1F16', 10.5, heart),
  'treat.oralGlucose': {
    width: 46,
    height: 50,
    print: { x: 5, y: 16, width: 36, height: 15, color: '#14507A', size: 11 },
    drawing: (
      <>
        <Path d="M5 5h36l3 44H2z" fill={WHITE} {...edge} />
        <Path d="M5 5q18-7 36 0l1 9H4z" fill="#2E9BD6" {...edge} />
        <Path d="M11 34h10v10H11zM24 32h10v10H24z" fill="#FFFFFF" {...edge} strokeWidth={1.6} />
      </>
    ),
  },
  'treat.intravenousAccess': {
    width: 50,
    height: 56,
    print: { x: 5, y: 14, width: 28, height: 17, color: '#14507A', size: 10 },
    drawing: (
      <>
        <Path d="M4 4h30v38q0 6-6 6H10q-6 0-6-6z" fill="#D8F1FB" {...edge} />
        <Path d="M5 31h28v11q0 5-5 5H10q-5 0-5-5z" fill="#8ED6F8" />
        <Path d="M14 4V1h10v3M19 48v3q0 4 10 4t14-6V28" {...detail} strokeWidth={2.6} />
        <Path d="M39 15h8v14h-8z" fill="#7BC47F" {...edge} />
      </>
    ),
  },
  'treat.rinsing': bottle('#C9DDF0', '#14507A', 12),
  'treat.antiseptic': bottle('#C2662B', '#5A2A0C', 13),
  'treat.laxative': bottle(AMBER, INK, 10, { width: 44, height: 64 }),
  handRub: bottle('#A98BD6', '#3E2470', 10),
  scrub: bottle('#F3F6FA', '#14507A', 11, { pump: true, label: '#D3E9F7' }),
};

export const packageOf = (id: TreatmentId | SupplyId) => packages[id];

/** Our own drawing of a generic package. Only the name is real; no maker's design is copied. */
export function Package({ id, name, scale }: { id: TreatmentId | SupplyId; name: string; scale: number }) {
  const { width, height, print, drawing } = packageOf(id);
  return (
    <View style={{ width: width * scale, height: height * scale }}>
      <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`}>{drawing}</Svg>
      <View style={[styles.print, { left: print.x * scale, top: print.y * scale, width: print.width * scale, height: print.height * scale }]}>
        {/* Printed on the package, so it cannot grow with the font of the device. The full name is read aloud and shown above the table. */}
        <Text allowFontScaling={false} numberOfLines={2} style={[styles.name, { color: print.color, fontSize: print.size * scale, lineHeight: print.size * scale * 1.12 }]}>{name}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  print: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '800', textAlign: 'center', writingDirection: 'rtl' },
});

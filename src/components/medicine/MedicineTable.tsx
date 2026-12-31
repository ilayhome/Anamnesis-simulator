import Ionicons from '@expo/vector-icons/Ionicons';
import { Fragment, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { clinic, INK, inked } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
import { PressableScale } from '@/components/motion/PressableScale';
import { medicines, supplies, type MedicineInfo, type SupplyId } from '@/data/medicines';
import { needsConsultation, treatmentGroups, treatments, type TrainingLevel, type TreatmentId } from '@/engine/managementActions';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

import { Package, packageOf } from './Packages';

const t = he.simulation;

type ItemId = TreatmentId | SupplyId;

interface Row {
  label: string;
  /** Distance from the top of the drawing to the place where the packages stand, and to the label. */
  base: number;
  labelTop: number;
  height: number;
  items: readonly ItemId[];
}

/** Heights of the furniture, from the wall down to the floor. */
const TOP_BOARD = 84;
const SECOND_BOARD = 154;
const DESK_BACK = 200;
const DESK_FRONT = 326;
const DRAWER = 400;
const LOWER_BOARD = 524;
const FLOOR = 548;
const HEIGHT = 578;
const BOARD = 17;
const INSET = 12;
const TRAY_BASE = 312;

const external: readonly TreatmentId[] = ['treat.antiviral', 'treat.vaseline', 'treat.antifungal', 'treat.footPowder', 'treat.painGel', 'treat.soothingLotion', 'treat.sunscreen'];
const internal: readonly TreatmentId[] = ['treat.paracetamol', 'treat.dipyrone', 'treat.antidiarrheal', 'treat.antacid', 'treat.lozenges', 'treat.nasalDrops'];
const emergency: readonly TreatmentId[] = ['treat.epinephrine', 'treat.inhaler', 'treat.aspirin', 'treat.oralGlucose', 'treat.intravenousAccess'];

const tableRows: readonly Row[] = [
  { label: t.table.external, base: TOP_BOARD, labelTop: TOP_BOARD, height: 66, items: external },
  { label: t.table.internal, base: SECOND_BOARD, labelTop: SECOND_BOARD, height: 56, items: internal },
  { label: t.table.desk, base: DESK_BACK + 26, labelTop: DESK_FRONT, height: 50, items: ['treat.woundCare', 'gloves', 'pads', 'surface', 'treat.localCooling'] },
  { label: t.table.emergency, base: DRAWER, labelTop: DRAWER + 2, height: 54, items: emergency },
  { label: t.table.bottles, base: LOWER_BOARD, labelTop: LOWER_BOARD, height: 78, items: ['treat.rinsing', 'treat.antiseptic', 'treat.laxative', 'handRub', 'scrub'] },
];

const onTable = treatmentGroups.find((group) => group.onTable)!.treatments;
const isSupply = (id: ItemId): id is SupplyId => supplies.some((supply) => supply.id === id);

interface Props {
  chosen: readonly TreatmentId[];
  given: readonly TreatmentId[];
  level: TrainingLevel;
  consulted: boolean;
  onToggle(id: TreatmentId): void;
}

/** Medicines stand on shelves; pressing one moves it to the tray, and pressing again puts it back. */
export function MedicineTable({ chosen, given, level, consulted, onToggle }: Props) {
  const [width, setWidth] = useState(0);
  const [shown, setShown] = useState<TreatmentId | SupplyId>();
  const onTray = chosen.filter((id) => onTable.includes(id));
  const inner = Math.max(width - 2 * INSET, 0);
  const slot = Math.min(56, inner / Math.max(onTray.length, 1));

  const press = (id: TreatmentId) => {
    setShown(id);
    onToggle(id);
  };
  const supply = supplies.find(({ id }) => id === shown);
  const info: MedicineInfo | undefined = supply ?? medicines[shown as TreatmentId];

  return (
    <View style={styles.container}>
      {/* Above the shelves and with a fixed minimum height, so the table hardly moves under the finger. */}
      <View accessibilityLiveRegion="polite" style={styles.info}>
        {info && shown ? (
          <>
            <Text style={[typography.body, styles.infoName]}>{supply ? supply.name : treatments[shown as TreatmentId]}</Text>
            <Text style={typography.caption}><Text style={styles.infoTitle}>{t.table.use}: </Text>{info.use}</Text>
            <Text style={typography.caption}><Text style={styles.infoTitle}>{t.table.check}: </Text>{info.check}</Text>
            {!supply && needsConsultation(shown as TreatmentId, level) && (
              <Text style={[typography.caption, !consulted && styles.approval]}>{consulted ? t.approved : t.needsConsultation}</Text>
            )}
          </>
        ) : (
          <Text style={typography.caption}>{t.table.hint}</Text>
        )}
      </View>
      {/* Tests have no layout, so the packages are always there. */}
      <View style={styles.table} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
        {width > 0 && <Furniture width={width} />}
        {onTray.length === 0 && <Text style={styles.emptyTray}>{t.table.emptyTray}</Text>}
        {tableRows.map(({ label, base, labelTop, height, items }) => {
          const cell = inner / items.length;
          return (
            <Fragment key={label}>
              <Text accessibilityRole="header" style={[styles.label, { top: labelTop }]}>{label}</Text>
              {items.map((id, column) => {
                // The first one is on the right, like the text.
                const left = width - INSET - (column + 1) * cell;
                const place = { left, top: base - height, width: cell, height };
                if (isSupply(id)) {
                  const { name, short } = supplies.find((item) => item.id === id)!;
                  return (
                    <PressableScale key={id} accessibilityRole="button" accessibilityLabel={name} onPress={() => setShown(id)} style={[styles.place, place]}>
                      <Package id={id} name={short} scale={scaleOf(id, cell, height)} />
                    </PressableScale>
                  );
                }
                const index = onTray.indexOf(id);
                const needsApproval = needsConsultation(id, level);
                return (
                  <Medicine
                    key={id}
                    id={id}
                    place={place}
                    // Without a slot it stays, so the way back starts where it was.
                    toX={index < 0 ? undefined : width - INSET - (index + 0.5) * slot - (left + cell / 2)}
                    toY={TRAY_BASE - base}
                    selected={index >= 0}
                    given={given.includes(id)}
                    hint={needsApproval ? (consulted ? t.approved : t.needsConsultation) : undefined}
                    approval={needsApproval && !consulted}
                    onPress={() => press(id)}
                  />
                );
              })}
            </Fragment>
          );
        })}
      </View>
      <Text style={typography.caption}>{t.table.note}</Text>
    </View>
  );
}

/** Packages fill their place, and never overlap those next to them. */
const scaleOf = (id: ItemId, cell: number, height: number) => {
  const drawing = packageOf(id);
  return cell > 0 ? Math.min((cell - 2) / drawing.width, height / drawing.height, 1.3) : 1;
};

interface MedicineProps {
  id: TreatmentId;
  place: { left: number; top: number; width: number; height: number };
  toX?: number;
  toY: number;
  selected: boolean;
  given: boolean;
  hint?: string;
  approval: boolean;
  onPress(): void;
}

function Medicine({ id, place, toX, toY, selected, given, hint, approval, onPress }: MedicineProps) {
  const progress = useSharedValue(selected ? 1 : 0);
  const x = useSharedValue(toX ?? 0);
  useEffect(() => {
    progress.set(withTiming(selected ? 1 : 0, { duration: duration.move }));
  }, [selected, progress]);
  useEffect(() => {
    if (toX !== undefined) x.set(withTiming(toX, { duration: duration.move }));
  }, [toX, x]);

  const flying = useAnimatedStyle(() => {
    const p = progress.get();
    const height = Math.sin(p * Math.PI);
    return {
      // Above the other packages while it moves.
      zIndex: p > 0 ? 2 : 1,
      transform: [
        { translateX: x.get() * p },
        { translateY: toY * p - 26 * height },
        { scale: 1 + 0.35 * height },
        { rotate: `${-14 * height}deg` },
      ],
    };
  });

  const label = treatments[id];
  return (
    <Animated.View style={[styles.place, place, flying]}>
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityLabel={given ? `${label}, ${t.given}` : label}
        accessibilityHint={hint}
        accessibilityState={{ checked: selected, disabled: given }}
        disabled={given}
        onPress={onPress}
        style={styles.press}
      >
        <Package id={id} name={medicines[id]?.short ?? label} scale={scaleOf(id, place.width, place.height)} />
        {(given || approval) && (
          <View pointerEvents="none" style={[styles.badge, given ? styles.givenBadge : styles.approvalBadge]}>
            <Ionicons name={given ? 'checkmark' : 'call'} size={11} color={colors.background} />
          </View>
        )}
      </PressableScale>
    </Animated.View>
  );
}

const WOOD = '#1F4F9E';
const WALL = '#D9DDE6';
const STEEL = '#8F99A8';
const TILE = '#B98D70';

/** The blue desk with its shelves, a steel tray, an open drawer and a lower shelf on wheels. */
function Furniture({ width: w }: { width: number }) {
  const left = INSET - 6;
  const right = w - left;
  const screws = [left + 10, right - 10];
  return (
    <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={w} height={HEIGHT}>
        <Shading color={WALL} depth={0.18} />
        <Shading color={WOOD} depth={0.35} />
        <Shading color={STEEL} direction="across" depth={0.25} />
        <Shading color={clinic.metal} direction="across" />
        <Rect width={w} height={HEIGHT} fill={shaded(WALL)} />
        <Path d={Array.from({ length: 9 }, (_, index) => `M${((index + 0.5) * w) / 9} 0V${FLOOR - 20}`).join('')} stroke="#B4BAC8" strokeWidth={1} />
        <Path d={`M0 ${FLOOR - 20}h${w}V${HEIGHT}H0z`} fill={TILE} />
        <Path d={`M0 ${FLOOR - 20}h${w}M0 ${FLOOR + 12}h${w}M${w * 0.2} ${FLOOR - 20}l-14 50M${w * 0.5} ${FLOOR - 20}v50M${w * 0.8} ${FLOOR - 20}l14 50`} stroke="#8E674E" strokeWidth={1.6} />

        {/* The unit with the two shelves. */}
        <Path d={`M${left} ${TOP_BOARD}H${right}V${DESK_BACK}H${left}z`} fill="#143768" {...inked} strokeWidth={2.4} />
        <Path d={`M${left + 8} ${TOP_BOARD + BOARD}H${right - 8}v16H${left + 8}zM${left + 8} ${SECOND_BOARD + BOARD}H${right - 8}v12H${left + 8}z`} fill={INK} opacity={0.3} />
        <Path d={`M${left + 6} ${TOP_BOARD - 7}H${right - 6}l8 7H${left - 2}z`} fill="#4C82D1" {...inked} strokeWidth={2} />
        <Path d={`M${left - 2} ${TOP_BOARD}H${right + 2}v${BOARD}H${left - 2}z`} fill={shaded(WOOD)} {...inked} strokeWidth={2.2} />
        <Path d={`M${left + 6} ${SECOND_BOARD - 6}H${right - 6}v6H${left + 6}z`} fill="#4C82D1" />
        <Path d={`M${left + 2} ${SECOND_BOARD}H${right - 2}v${BOARD}H${left + 2}z`} fill={shaded(WOOD)} {...inked} strokeWidth={2.2} />

        {/* The top of the desk, and the steel tray on it. */}
        <Path d={`M${left} ${DESK_BACK}H${right}L${w - 2} ${DESK_FRONT}H2z`} fill={shaded(WOOD)} {...inked} strokeWidth={2.4} />
        <Path d={Array.from({ length: 8 }, (_, index) => `M${left - index * 0.6 + 3} ${DESK_BACK + 10 + index * 15}H${right + index * 0.6 - 3}`).join('')} stroke="#3F74C4" strokeWidth={1} strokeOpacity={0.6} />
        <Path d={`M22 ${DESK_BACK + 48}H${w - 22}q6 0 7 6l3 56q0 8-8 8H18q-8 0-8-8l3-56q1-6 9-6z`} fill={shaded(clinic.metal, 'across')} {...inked} strokeWidth={2.4} />
        <Path d={`M28 ${DESK_BACK + 55}H${w - 28}l5 52H23z`} fill="#E3E9F0" stroke="#7D8998" strokeWidth={1.8} strokeLinejoin="round" />
        <Path d={`M34 ${DESK_BACK + 60}h${w * 0.3}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
        <Path d={`M2 ${DESK_FRONT}H${w - 2}v${BOARD}H2z`} fill="#2F66BE" {...inked} strokeWidth={2.4} />

        {/* The open emergency drawer: dark inside, and its front below. */}
        <Path d={`M${left + 2} ${DESK_FRONT + BOARD}H${right - 2}V${LOWER_BOARD + 6}H${left + 2}z`} fill="#4A5566" {...inked} strokeWidth={2.4} />
        <Path d={`M${left + 10} ${DESK_FRONT + BOARD + 2}H${right - 10}V${DRAWER}H${left + 10}z`} fill="#222B38" />
        <Path d={`M${left} ${DRAWER}H${right}v24H${left}z`} fill={shaded(STEEL, 'across')} {...inked} strokeWidth={2.4} />
        <Path d={`M${left + 34} ${DRAWER + 9}v5h48v-5`} {...inked} strokeWidth={5} fill="none" />
        {screws.map((x) => <Circle key={x} cx={x} cy={DRAWER + 12} r={2.2} fill="#5B6675" />)}

        {/* The lower shelf and the wheels. */}
        <Path d={`M${left + 12} ${DRAWER + 25}H${right - 12}V${LOWER_BOARD - 12}H${left + 12}z`} fill="#1A2330" />
        <Path d={`M${left + 12} ${LOWER_BOARD - 12}H${right - 12}l8 12H${left + 4}z`} fill="#6D7888" />
        {[left + 14, right - 14].map((x) => (
          <G key={x}>
            <Path d={`M${x - 7} ${LOWER_BOARD + BOARD}h14v8h-14z`} fill={STEEL} {...inked} strokeWidth={2} />
            <Circle cx={x} cy={FLOOR + 10} r={12} fill="#2A313C" {...inked} strokeWidth={2.4} />
            <Circle cx={x} cy={FLOOR + 10} r={5} fill={clinic.metal} {...inked} strokeWidth={1.8} />
          </G>
        ))}
        <Path d={`M${left} ${LOWER_BOARD}H${right}v${BOARD}H${left}z`} fill={shaded(STEEL, 'across')} {...inked} strokeWidth={2.4} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  // Places are measured from the left on every device.
  table: { height: HEIGHT, direction: 'ltr', borderRadius: radius.md, overflow: 'hidden' },
  label: { ...typography.caption, position: 'absolute', left: INSET + 8, right: INSET + 8, color: '#FFFFFF', fontSize: 11, lineHeight: BOARD, fontWeight: '700', direction: 'rtl' },
  emptyTray: { ...typography.caption, position: 'absolute', top: DESK_BACK + 70, left: 0, right: 0, color: '#33475B', textAlign: 'center' },
  place: { position: 'absolute', alignItems: 'center', justifyContent: 'flex-end' },
  press: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  badge: { position: 'absolute', top: 0, right: 2, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  givenBadge: { backgroundColor: colors.heartTrace },
  approvalBadge: { backgroundColor: colors.warning },
  info: { gap: spacing.xs, minHeight: 124, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.surface },
  infoName: { fontWeight: '700' },
  infoTitle: { color: colors.accent, fontWeight: '700' },
  approval: { color: colors.warning },
});

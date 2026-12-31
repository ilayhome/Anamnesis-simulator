import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import { clinic, inked } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
import { PressableScale } from '@/components/motion/PressableScale';
import { medicines, supplies, type MedicineInfo, type SupplyId } from '@/data/medicines';
import { needsConsultation, treatmentGroups, treatments, type TrainingLevel, type TreatmentId } from '@/engine/managementActions';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

import { Package, PACKAGE } from './Packages';

const t = he.simulation;

const COLUMNS = 6;
const CAPTION = 20;
/** A package, its name below it, and the board it stands on. */
const ROW = 74;
const BOARD = 6;
const SHELF = CAPTION + ROW + BOARD;
const PADDING = 6;

const onTable = treatmentGroups.find((group) => group.onTable)!.treatments;
/** From top to bottom. The tray is between the medicines and the equipment, as on a real table. */
const rows = [t.table.external, t.table.internal, t.table.drops, t.table.tray, t.table.equipment, t.table.supplies];
const TRAY = 3;
const SUPPLIES = 5;
const HEIGHT = rows.length * SHELF + PADDING;
/** Four rows of medicine around the row of the tray. */
const rowOf = (index: number) => {
  const row = Math.floor(index / COLUMNS);
  return row < TRAY ? row : row + 1;
};
const topOf = (row: number) => row * SHELF + CAPTION;

const WOOD = '#2F6FA8';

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
  const cell = (width - 2 * PADDING) / COLUMNS;
  // The first one is on the right, like the text.
  const leftOf = (column: number) => width - PADDING - (column + 1) * cell;
  const traySpace = Math.min(cell, (width - 2 * PADDING) / Math.max(onTray.length, 1));
  const trayLeft = (index: number) => width - PADDING - cell - index * (onTray.length > COLUMNS ? (width - 2 * PADDING - cell) / (onTray.length - 1) : traySpace);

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
            <Text style={[typography.body, styles.infoName]}>{supply ? supply.short : treatments[shown as TreatmentId]}</Text>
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
        {rows.map((label, row) => (
          <Text key={label} accessibilityRole="header" style={[styles.shelfLabel, { top: row * SHELF }]}>{label}</Text>
        ))}
        {onTray.length === 0 && <Text style={[styles.emptyTray, { top: topOf(TRAY) + 26 }]}>{t.table.emptyTray}</Text>}
        {supplies.map(({ id, short }, index) => (
          <PressableScale
            key={id}
            accessibilityRole="button"
            accessibilityLabel={short}
            onPress={() => setShown(id)}
            style={[styles.place, { left: leftOf(index % COLUMNS), top: topOf(SUPPLIES), width: cell }]}
          >
            <Product id={id} short={short} cell={cell} />
          </PressableScale>
        ))}
        {onTable.map((id, index) => {
          const slot = onTray.indexOf(id);
          const home = { left: leftOf(index % COLUMNS), top: topOf(rowOf(index)) };
          const isGiven = given.includes(id);
          return (
            <Medicine
              key={id}
              id={id}
              cell={cell}
              left={home.left}
              top={home.top}
              // Without a slot it stays, so the way back starts where it was.
              toX={slot < 0 ? undefined : trayLeft(slot) - home.left}
              toY={topOf(TRAY) - home.top}
              selected={slot >= 0}
              given={isGiven}
              hint={needsConsultation(id, level) ? (consulted ? t.approved : t.needsConsultation) : undefined}
              approval={needsConsultation(id, level) && !consulted}
              onPress={() => press(id)}
            />
          );
        })}
      </View>
      <Text style={typography.caption}>{t.table.note}</Text>
    </View>
  );
}

interface MedicineProps {
  id: TreatmentId;
  cell: number;
  left: number;
  top: number;
  toX?: number;
  toY: number;
  selected: boolean;
  given: boolean;
  hint?: string;
  approval: boolean;
  onPress(): void;
}

function Medicine({ id, cell, left, top, toX, toY, selected, given, hint, approval, onPress }: MedicineProps) {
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
    <Animated.View style={[styles.place, { left, top, width: cell }, flying]}>
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityLabel={given ? `${label}, ${t.given}` : label}
        accessibilityHint={hint}
        accessibilityState={{ checked: selected, disabled: given }}
        disabled={given}
        onPress={onPress}
        style={styles.press}
      >
        <Product id={id} short={medicines[id]?.short ?? label} cell={cell} />
        {(given || approval) && (
          <View style={[styles.badge, given ? styles.givenBadge : styles.approvalBadge]}>
            <Ionicons name={given ? 'checkmark' : 'call'} size={11} color={colors.background} />
          </View>
        )}
      </PressableScale>
    </Animated.View>
  );
}

function Product({ id, short, cell }: { id: TreatmentId | SupplyId; short: string; cell: number }) {
  // The names are part of the drawing and have to fit in it; the full name is read aloud and shown below the table.
  return (
    <>
      <Package id={id} scale={Math.min(Math.max(cell, 48), 72) / (PACKAGE.width + 6)} />
      <Text maxFontSizeMultiplier={1.1} numberOfLines={2} style={styles.name}>{short}</Text>
    </>
  );
}

/** The blue desk with its shelves, and the steel tray in the middle. */
function Furniture({ width }: { width: number }) {
  const tray = topOf(TRAY);
  return (
    <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={HEIGHT}>
        <Shading color={WOOD} depth={0.45} />
        <Shading color={clinic.metal} direction="across" />
        <Rect x={1} y={1} width={width - 2} height={HEIGHT - 2} rx={12} fill={shaded(WOOD)} {...inked} />
        {rows.map((label, row) => (
          <Path key={label} d={`M4 ${(row + 1) * SHELF - BOARD}H${width - 4}v${BOARD}H4z`} fill="#5BA3DC" {...inked} strokeWidth={1.8} />
        ))}
        <Rect x={5} y={tray - 2} width={width - 10} height={ROW - 2} rx={12} fill={shaded(clinic.metal, 'across')} {...inked} />
        <Rect x={12} y={tray + 5} width={width - 24} height={ROW - 16} rx={8} fill="#E9EEF4" stroke="#8D99A8" strokeWidth={1.5} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  // Places are measured from the left on every device.
  table: { height: HEIGHT, direction: 'ltr' },
  shelfLabel: { ...typography.caption, position: 'absolute', left: 12, right: 12, color: '#FFFFFF', fontSize: 13, lineHeight: CAPTION, fontWeight: '700', direction: 'rtl' },
  emptyTray: { ...typography.caption, position: 'absolute', left: 0, right: 0, color: '#33475B', textAlign: 'center' },
  place: { position: 'absolute', height: ROW, alignItems: 'center' },
  press: { width: '100%', height: ROW, alignItems: 'center' },
  name: {
    alignSelf: 'stretch',
    marginHorizontal: 1,
    paddingHorizontal: 1,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#F4F7FB',
    color: '#141A26',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  badge: { position: 'absolute', top: 0, right: 2, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  givenBadge: { backgroundColor: colors.heartTrace },
  approvalBadge: { backgroundColor: colors.warning },
  info: { gap: spacing.xs, minHeight: 124, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.surface },
  infoName: { fontWeight: '700' },
  infoTitle: { color: colors.accent, fontWeight: '700' },
  approval: { color: colors.warning },
});

import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionOverlay } from '@/components/ActionOverlay';
import { BodyMap } from '@/components/bodyMap/BodyMap';
import { examinationRegions, type BodySide, type RegionId } from '@/components/bodyMap/regions';
import { ExaminationScene } from '@/components/findings';
import { PressableScale } from '@/components/motion/PressableScale';
import { SegmentedControl } from '@/components/SegmentedControl';
import { useActionRun } from '@/components/useActionRun';
import {
  examinationCategories,
  examinationCategoryIds,
  examinations,
  examinationIds,
  type ExaminationId,
} from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import { findingOf, insideOf } from '@/presentation/findings';
import { appearanceOf } from '@/presentation/patientAppearance';
import type { Session } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';
import type { Condition, PublicCase } from '@/types/medicalCase';

const t = he.simulation;
const available = new Set(examinationIds.flatMap((id) => examinationRegions[id]));

interface Props {
  patient: PublicCase;
  /** Some findings change with it. */
  condition: Condition;
  results: Session['examinations'];
  onExamine(examination: ExaminationId): void;
}

export function ExaminationPanel({ patient, condition, results, onExamine }: Props) {
  const [view, setView] = useState<'map' | 'list'>('map');
  const [side, setSide] = useState<BodySide>('front');
  const [region, setRegion] = useState<RegionId>('general');
  const drawingOf = (id: ExaminationId) => findingOf(patient.id, id, condition);
  const insideTime = (id: ExaminationId) => duration.examination + (drawingOf(id) ? duration.finding : 0);
  const totalTime = (id: ExaminationId) => insideTime(id) + (insideOf(patient.id, id) ? duration.inside : 0);
  const { active, start, stop } = useActionRun<ExaminationId>(totalTime, (id) => totalTime(id) > duration.examination);

  const examine = (id: ExaminationId) => {
    onExamine(id);
    start(id);
  };
  const turn = (next: BodySide) => {
    setSide(next);
    // The front of the torso cannot stay selected from behind, and the other way around.
    setRegion(next === 'back' ? 'back' : 'general');
  };
  const rows = (ids: ExaminationId[]) =>
    ids.map((id) => (
      // A finding stays hidden until its animation has finished.
      <ExaminationRow key={id} id={id} finding={id === active ? undefined : results[id]} onPress={() => examine(id)} />
    ));

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.content}>
        <SegmentedControl
          label={t.examination}
          options={[
            { value: 'map', label: t.bodyMap },
            { value: 'list', label: t.examinationList },
          ]}
          value={view}
          onChange={setView}
        />
        <Text style={typography.caption}>{t.examinationHint}</Text>

        {view === 'map' ? (
          <View style={styles.mapRow}>
            <View style={styles.mapColumn}>
              <SegmentedControl
                label={t.bodyMap}
                options={[
                  { value: 'front', label: t.front },
                  { value: 'back', label: t.back },
                ]}
                value={side}
                onChange={turn}
              />
              <BodyMap appearance={appearanceOf(patient.id)} side={side} selected={region} available={available} onSelect={setRegion} />
              <PressableScale
                accessibilityRole="button"
                accessibilityState={{ selected: region === 'general' }}
                onPress={() => setRegion('general')}
                style={[styles.general, region === 'general' && styles.examined]}
              >
                <Text style={typography.body}>{t.region.general}</Text>
              </PressableScale>
            </View>
            <View style={styles.regionExams}>
              <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={typography.heading}>
                {t.region[region]}
              </Text>
              {rows(examinationIds.filter((id) => examinationRegions[id].includes(region)))}
            </View>
          </View>
        ) : (
          examinationCategoryIds.map((category) => (
            <View key={category} style={styles.category}>
              <Text accessibilityRole="header" style={typography.heading}>{examinationCategories[category]}</Text>
              {rows(examinationIds.filter((id) => examinations[id].category === category))}
            </View>
          ))
        )}
      </ScrollView>
      {active && (
        <ActionOverlay
          key={active}
          label={examinations[active].label}
          time={totalTime(active)}
          note={t.examinationNote}
          reveal={[
            ...(results[active] && totalTime(active) > duration.examination ? [{ at: duration.examination / totalTime(active), text: results[active] }] : []),
            ...(insideOf(patient.id, active) ? [{ at: insideTime(active) / totalTime(active), text: t.insideNote }] : []),
          ]}
          render={(progress) => (
            <ExaminationScene
              examination={active}
              finding={drawingOf(active)}
              inside={insideOf(patient.id, active)}
              findingAt={duration.examination / totalTime(active)}
              insideAt={insideTime(active) / totalTime(active)}
              progress={progress}
              appearance={appearanceOf(patient.id)}
            />
          )}
          onSkip={stop}
        />
      )}
    </View>
  );
}

function ExaminationRow({ id, finding, onPress }: { id: ExaminationId; finding?: string; onPress(): void }) {
  const { label } = examinations[id];
  const examined = finding !== undefined;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={examined ? `${label}: ${finding}` : label}
      accessibilityHint={examined ? t.again : undefined}
      onPress={onPress}
      style={[styles.row, examined && styles.examined]}
    >
      <View style={styles.texts}>
        <Text style={[typography.body, examined && styles.examinedLabel]}>{label}</Text>
        {examined && <Text style={typography.body}>{finding}</Text>}
      </View>
      <Ionicons name={examined ? 'refresh' : 'add-circle-outline'} size={22} color={colors.accent} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  content: { gap: spacing.md, paddingVertical: spacing.md },
  mapRow: { flexDirection: 'row', gap: spacing.md },
  mapColumn: { gap: spacing.sm },
  general: {
    minHeight: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  regionExams: { flex: 1, gap: spacing.sm },
  category: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  examined: { borderColor: colors.accent },
  texts: { flex: 1 },
  examinedLabel: { color: colors.accent, fontWeight: '700' },
});

import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { MenuButton } from '@/components/MenuButton';
import { Burst } from '@/components/motion/Burst';
import { CountUp } from '@/components/motion/CountUp';
import { FadeInItem } from '@/components/motion/FadeInItem';
import { ProgressBar } from '@/components/motion/ProgressBar';
import { DiagnosisIllustration } from '@/components/simulation/DiagnosisIllustration';
import { DoctorFinding } from '@/components/simulation/DoctorFinding';
import { RewardCard } from '@/components/progress/RewardCard';
import { FREE_EXTRAS } from '@/engine/report';
import { patientTypes, typeLabel } from '@/data/parade/patientTypes';
import { levelOf } from '@/data/medicalProfiles';
import type { Debriefing } from '@/engine/scoring';
import { he } from '@/i18n/he';
import { whereToFind } from '@/presentation/whereToFind';
import { caseSummary, deductionText, missingFromReport } from '@/presentation/caseSummary';
import { shareText } from '@/services/share';
import { usePlayer, type Reward } from '@/state/PlayerProvider';
import { noteSections, type VisitNote } from '@/state/session';
import { colors, radius, spacing, typography } from '@/theme';
import { celebrateSpring, duration } from '@/theme/motion';
import type { PublicCase } from '@/types/medicalCase';

const t = he.debriefing;

const outcomeIcons = { victory: 'trophy', solvedWithErrors: 'ribbon', unsolved: 'flag' } as const;

interface Props {
  patient: PublicCase;
  debriefing: Debriefing;
  reward?: Reward;
  timedOut?: boolean;
  /** Looking back at a finished case, so there is nothing to celebrate again. */
  review?: boolean;
  note: VisitNote;
  onPlayAgain?(): void;
  doneLabel: string;
  onDone(): void;
}

export function DebriefingPanel({ patient, debriefing: d, reward, timedOut, review, note, onPlayAgain, doneLabel, onDone }: Props) {
  const scale = useSharedValue(0.4);
  useEffect(() => scale.set(withSpring(1, celebrateSpring)), [scale]);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const { play, vibrate } = usePlayer();
  useEffect(() => {
    if (review || d.outcome !== 'victory') return;
    play('success');
    vibrate('success');
    // Celebrate once; changing a setting later must not repeat it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const heroColor = d.outcome === 'victory' ? colors.accent : colors.warning;
  const explain = ({ label, rationale }: { label: string; rationale: string }) => `${label}: ${rationale}`;
  const withCategory = ({ category, description }: Debriefing['met'][number]) =>
    `${t.categories[category]}: ${description}`;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        {d.outcome === 'victory' && !review && <Burst radius={150} />}
        <Animated.View style={iconStyle}>
          <Ionicons name={outcomeIcons[d.outcome]} size={72} color={heroColor} />
        </Animated.View>
        <Text accessibilityRole="header" style={[typography.title, styles.centered]}>{t.outcome[d.outcome]}</Text>
        {timedOut && <Text style={[typography.body, styles.centered]}>{t.timedOut}</Text>}
        <CountUp value={d.score} style={[styles.score, { color: heroColor }]} />
        <Text style={[typography.caption, styles.centered]}>{t.outOf(100)}</Text>
        <Text style={[typography.caption, styles.centered]}>{t.summary(d.minutes)}</Text>
      </View>

      {reward && <RewardCard reward={reward} />}

      <Card title={t.breakdown}>
        {d.categories.map(({ category, points, max }, index) => (
          <View key={category} accessible style={styles.category}>
            <View style={styles.categoryRow}>
              <Text style={[typography.body, styles.fill]}>{t.categories[category]}</Text>
              <Text style={typography.body}>{t.points(points, max)}</Text>
            </View>
            {/* The bars fill one after another, once the total has been counted. */}
            <ProgressBar progress={points / max} delay={duration.reveal + index * 250} />
          </View>
        ))}
      </Card>

      <Card title={t.deductions}>
        {d.deductions.length === 0 && <Text style={typography.body}>{t.noDeductions}</Text>}
        {d.deductions.map((item) => (
          <View key={`${item.reason}-${item.category}-${item.description}`} accessible style={styles.item}>
            <View style={styles.fill}>
              <Text style={typography.body}>{deductionText(item)}</Text>
              {whereToFind(item.actions).map((place, index) => (
                <Text key={place} style={typography.caption}>{index === 0 ? `${t.where.title} ` : `${t.or} `}{place}</Text>
              ))}
            </View>
            <Text style={styles.penalty}>{t.lost(item.points)}</Text>
          </View>
        ))}
      </Card>

      <Card title={t.expectedDiagnosis}>
        <Text style={typography.body}>{d.diagnosis}</Text>
        <Text style={typography.caption}>{t.alsoCalled(d.diagnosisNames)}</Text>
        <DiagnosisIllustration caseId={patient.id} />
      </Card>

      {patient.patientType && (
        <Card title={he.parade.typeTitle(typeLabel(patient.patientType, patient.sex))}>
          <Text style={typography.body}>{patientTypes[patient.patientType].check}</Text>
          <Text style={typography.caption}>{he.parade.typesNote}</Text>
        </Card>
      )}

      {d.medicalProfile && (
        <Card title={t.medicalProfile}>
          <Text style={typography.body}>{t.profileLine(d.medicalProfile.value, levelOf(d.medicalProfile).level)}</Text>
          <Text style={typography.body}>{t.profileReasons(d.medicalProfile.reasons)}</Text>
          <Text style={typography.caption}>{levelOf(d.medicalProfile).meaning}</Text>
          <Text style={typography.caption}>{t.profileNote}</Text>
        </Card>
      )}

      {!!d.doctorFindings?.length && (
        <Card title={t.doctorFindings}>
          <Text style={typography.caption}>{t.doctorFindingsNote}</Text>
          {d.doctorFindings.map((item) => <DoctorFinding key={item.examination} caseId={patient.id} {...item} />)}
        </Card>
      )}

      <List
        title={t.criticalErrors}
        icon="alert-circle"
        color={colors.warning}
        items={[...d.missedCritical.map(t.missedCritical), ...d.unsafeActions.map(explain)]}
      />
      <List
        title={t.incorrectActions}
        icon="close-circle"
        color={colors.warning}
        items={[
          ...d.preventableDeteriorations.map(t.preventable),
          ...d.incorrectActions.map((action) =>
            action.notConsulted ? explain({ ...action, rationale: t.notConsulted }) : action.outOfScope ? explain({ ...action, rationale: t.outOfScope }) : explain(action),
          ),
          ...(d.wrongDiagnoses > 0 ? [t.wrongDiagnoses(d.wrongDiagnoses)] : []),
        ]}
      />
      <List title={t.correct} icon="checkmark-circle" color={colors.accent} items={d.met.map(withCategory)} />
      <List title={t.differentials} icon="git-branch" color={colors.accent} items={d.differentials.map((names) => names.join(' · '))} />
      <List title={t.managementExplained} icon="medkit" color={colors.accent} items={d.explainedActions.map(explain)} />
      <List title={t.redFlags} icon="flag" color={colors.warning} items={d.redFlags} />
      <List title={t.learningPoints} icon="bulb" color={colors.accent} items={d.learningPoints} />

      <Card title={he.report.title}>
        {d.report ? (
          <>
            <Text style={styles.reportScore}>{he.share.reportScore(d.report.score)}</Text>
            {d.report.parts.map(({ part, points, max }) => (
              <View key={part} accessible style={styles.categoryRow}>
                <Text style={[typography.body, styles.fill]}>{he.report.parts[part]}</Text>
                <Text style={points < max ? styles.penalty : typography.body}>{t.points(points, max)}</Text>
              </View>
            ))}
            {d.report.missing.length === 0 && <Text style={typography.body}>{he.report.complete}</Text>}
            {d.report.missing.map((item) => (
              <View key={item.description} style={styles.item}>
                <Ionicons name={item.critical ? 'alert-circle' : 'remove-circle'} size={20} color={colors.warning} style={styles.itemIcon} />
                <Text style={[typography.body, styles.fill]}>{missingFromReport(item)}</Text>
              </View>
            ))}
            {d.report.extras > FREE_EXTRAS && <Text style={typography.caption}>{he.report.extras(d.report.extras)}</Text>}
          </>
        ) : (
          <Text style={typography.caption}>{he.report.none}</Text>
        )}
      </Card>

      <Card title={he.note.yours}>
        {noteSections.map((section) => {
          const text = note[section]?.trim();
          return (
            <View key={section} accessible style={styles.item}>
              <Ionicons
                name={text ? 'checkmark-circle' : 'remove-circle'}
                size={20}
                color={text ? colors.accent : colors.textMuted}
                style={styles.itemIcon}
              />
              <View style={styles.fill}>
                <Text style={typography.body}>{he.note.sections[section]}</Text>
                <Text style={typography.caption}>{text || he.note.missing}</Text>
              </View>
            </View>
          );
        })}
        <Text style={typography.caption}>{he.note.notScored}</Text>
      </Card>

      <Text style={typography.caption}>{he.disclaimer}</Text>
      <MenuButton primary icon="people" label={doneLabel} onPress={onDone} />
      <MenuButton icon="share-social" label={he.share.button} onPress={() => shareText(caseSummary(patient, d, timedOut, note))} />
      {onPlayAgain && <MenuButton icon="refresh" label={t.playAgain} onPress={onPlayAgain} />}
    </ScrollView>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <FadeInItem style={styles.card}>
      <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
      {children}
    </FadeInItem>
  );
}

interface ListProps {
  title: string;
  icon: 'alert-circle' | 'close-circle' | 'remove-circle' | 'checkmark-circle' | 'medkit' | 'flag' | 'bulb' | 'git-branch';
  color: string;
  items: string[];
}

function List({ title, icon, color, items }: ListProps) {
  if (items.length === 0) return null;
  return (
    <Card title={title}>
      {items.map((item) => (
        <View key={item} style={styles.item}>
          <Ionicons name={icon} size={20} color={color} style={styles.itemIcon} />
          <Text style={[typography.body, styles.fill]}>{item}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  fill: { flex: 1 },
  centered: { textAlign: 'center' },
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md },
  score: { fontSize: 64, lineHeight: 72, fontWeight: '800', textAlign: 'center' },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  penalty: { ...typography.body, color: colors.warning },
  reportScore: { ...typography.heading, color: colors.accent },
  category: { gap: spacing.xs },
  categoryRow: { flexDirection: 'row' },
  item: { flexDirection: 'row', gap: spacing.sm },
  itemIcon: { marginTop: 2 },
});

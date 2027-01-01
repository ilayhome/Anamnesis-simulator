import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmCard } from '@/components/ConfirmCard';
import { Header } from '@/components/Header';
import { IconButton } from '@/components/IconButton';
import { PressableScale } from '@/components/motion/PressableScale';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { ConversationPanel } from '@/components/simulation/ConversationPanel';
import { Countdown } from '@/components/simulation/Countdown';
import { DebriefingPanel } from '@/components/simulation/DebriefingPanel';
import { DiagnosisPanel } from '@/components/simulation/DiagnosisPanel';
import { ExaminationPanel } from '@/components/simulation/ExaminationPanel';
import { NoticeBanner } from '@/components/simulation/NoticeBanner';
import { PatientPane } from '@/components/simulation/PatientPane';
import { SectionTabs, type Section } from '@/components/simulation/SectionTabs';
import { TutorialCard } from '@/components/simulation/TutorialCard';
import { TreatmentPanel } from '@/components/simulation/TreatmentPanel';
import { VitalsPanel } from '@/components/simulation/VitalsPanel';
import { useKeyboardVisible } from '@/components/useKeyboardVisible';
import { getCase } from '@/data/caseRepository';
import { typeLabel } from '@/data/parade/patientTypes';
import { examinationIds, vitalIds, type VitalId } from '@/engine/clinicalActions';
import { PENALTIES } from '@/engine/scoring';
import { isInParade } from '@/engine/parade';
import { he } from '@/i18n/he';
import { reportFacts } from '@/presentation/doctorReport';
import { appearanceOf } from '@/presentation/patientAppearance';
import { usePlayer } from '@/state/PlayerProvider';
import { useSimulation } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';
import type { PublicCase } from '@/types/medicalCase';

const t = he.simulation;

export default function SimulationScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  if (patient) return <Simulation key={caseId} patient={patient} />;
  return (
    <Screen>
      <Header title={t.notFound} />
    </Screen>
  );
}

function Simulation({ patient }: { patient: PublicCase }) {
  const { id } = patient;
  const { session, hasProgress, solved, trainingLevel, setTrainingLevel, actions } = useSimulation(id);
  const [section, setSection] = useState<Section>('conversation');
  const [measuring, setMeasuring] = useState<VitalId>();
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const insets = useSafeAreaInsets();
  const { settings, changeSettings } = usePlayer();
  // Something urgent, or typing, needs the space more.
  const keyboardVisible = useKeyboardVisible();
  const showTutorial = settings.tutorial && session.mode !== 'timed' && !session.notice && !keyboardVisible;

  // Only when the screen opens; actions change with the settings.
  const { start } = actions;
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    start(id);
  }, [id, start]);

  useConditionFeedback(session.status.events);

  const restart = () => {
    actions.restart(id);
    setConfirmingRestart(false);
    setSection('conversation');
  };

  if (session.debriefing) {
    // In a sick parade each soldier is seen once, and the player calls the next one.
    const inParade = isInParade(id);
    return (
      <Screen>
        <Header title={patient.patientName} subtitle={he.cases.age(patient.age)} />
        <ReviewBadge status={patient.reviewStatus} />
        <DebriefingPanel
          patient={patient}
          debriefing={session.debriefing}
          reward={session.reward}
          timedOut={session.timedOut}
          note={session.note}
          onPlayAgain={inParade ? undefined : restart}
          doneLabel={inParade ? he.parade.backToParade : he.debriefing.backToCases}
          onDone={() => router.dismissTo(inParade ? '/parade' : '/cases')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      {/* The view measures itself below the status bar; the keyboard position is measured from the screen top. */}
      <KeyboardAvoidingView style={styles.fill} behavior="padding" keyboardVerticalOffset={insets.top}>
        <Header
          title={patient.patientName}
          person
          subtitle={[he.cases.age(patient.age), t.minute(session.status.minutes), ...(patient.patientType ? [typeLabel(patient.patientType, patient.sex)] : [])].join(' · ')}
          action={
            <>
              <IconButton
                icon="document-text"
                label={t.record}
                onPress={() => router.push({ pathname: '/record/[caseId]', params: { caseId: id } })}
              />
              <IconButton
                icon="refresh"
                label={t.restart}
                disabled={!hasProgress}
                onPress={() => setConfirmingRestart(true)}
              />
            </>
          }
        />
        <View style={styles.toolbar}>
          <ReviewBadge status={patient.reviewStatus} />
          {session.mode !== 'timed' ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={t.hintCost(PENALTIES.hint)}
              onPress={() => actions.hint(id)}
              hitSlop={8}
              style={styles.hint}
            >
              <Ionicons name="bulb" size={18} color={colors.oxygenTrace} />
              <Text style={typography.body}>{t.hint}</Text>
            </PressableScale>
          ) : (
            session.deadline !== undefined && (
              <Countdown deadline={session.deadline} onExpire={() => actions.finish(id, true)} />
            )
          )}
        </View>
        <PatientPane patient={patient} session={session} measuring={measuring} compact={keyboardVisible} onOpenNote={() => router.push({ pathname: '/note/[caseId]', params: { caseId: id } })} />
        <SectionTabs active={section} onChange={setSection} />

        {confirmingRestart && (
          <ConfirmCard question={t.restartQuestion} onConfirm={restart} onCancel={() => setConfirmingRestart(false)} />
        )}
        {showTutorial && (
          <TutorialCard
            session={session}
            section={section}
            onGoTo={setSection}
            onClose={() => changeSettings({ tutorial: false })}
          />
        )}
        {session.notice && <NoticeBanner notice={session.notice} onDismiss={() => actions.dismissNotice(id)} />}

        {/* A new key remounts the section, which plays the fade. */}
        <Animated.View key={section} entering={FadeIn.duration(duration.normal)} style={styles.fill}>
          {section === 'conversation' && (
            <ConversationPanel
              patient={patient}
              messages={session.messages}
              compact={keyboardVisible}
              guide={session.mode === 'learning' ? [...vitalIds.filter((vital) => session.vitals[vital]), ...examinationIds.filter((examination) => session.examinations[examination])] : undefined}
              onAsk={(question) => actions.ask(id, question)}
            />
          )}
          {section === 'vitals' && (
            <VitalsPanel
              appearance={appearanceOf(id)}
              results={session.vitals}
              measuredAt={session.measuredAt}
              onMeasure={(vital) => actions.measure(id, vital)}
              onActive={setMeasuring}
            />
          )}
          {section === 'examination' && (
            <ExaminationPanel
              patient={patient}
              condition={session.status.condition}
              results={session.examinations}
              onExamine={(examination) => actions.examine(id, examination)}
            />
          )}
          {section === 'diagnosis' && (
            <DiagnosisPanel
              attempts={session.diagnosisAttempts}
              solved={solved}
              alternatives={session.alternativeDiagnoses}
              onSubmit={(diagnosis) => actions.diagnose(id, diagnosis)}
              onChangeAlternatives={(alternativeDiagnoses) => actions.changePlan(id, { alternativeDiagnoses })}
              onContinue={() => setSection('treatment')}
            />
          )}
          {section === 'treatment' && (
            <TreatmentPanel
              appearance={appearanceOf(id)}
              level={trainingLevel}
              treatments={session.treatments}
              given={session.givenTreatments}
              consulted={session.consultedAt !== undefined}
              disposition={session.disposition}
              diagnosed={session.diagnosisAttempts.length > 0}
              solved={solved}
              onChangeLevel={setTrainingLevel}
              onChange={(change) => actions.changePlan(id, change)}
              onGive={() => actions.giveTreatments(id)}
              onConsult={() => actions.consult(id)}
              onWait={(minutes) => actions.wait(id, minutes)}
              onDocument={() => router.push({ pathname: '/note/[caseId]', params: { caseId: id } })}
              onReport={() => router.push({ pathname: '/report/[caseId]', params: { caseId: id } })}
              reported={reportFacts(patient, session).filter((fact) => session.report.includes(fact.id)).length}
              onFinish={() => actions.finish(id)}
            />
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

/** Sound and vibration when the patient changes while the screen is open. */
function useConditionFeedback(events: readonly { condition: string }[]) {
  const { play, vibrate } = usePlayer();
  const heard = useRef(events.length);
  useEffect(() => {
    if (events.length > heard.current) {
      const worse = events[events.length - 1].condition === 'worse';
      play(worse ? 'alert' : 'better');
      if (worse) vibrate('warning');
    }
    heard.current = events.length;
  }, [events, play, vibrate]);
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: minTouchSize - 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
});

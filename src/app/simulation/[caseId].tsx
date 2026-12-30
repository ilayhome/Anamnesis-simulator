import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/Header';
import { IconButton } from '@/components/IconButton';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { ConversationPanel } from '@/components/simulation/ConversationPanel';
import { DebriefingPanel } from '@/components/simulation/DebriefingPanel';
import { DiagnosisPanel } from '@/components/simulation/DiagnosisPanel';
import { ExaminationPanel } from '@/components/simulation/ExaminationPanel';
import { SectionTabs, type Section } from '@/components/simulation/SectionTabs';
import { TreatmentPanel } from '@/components/simulation/TreatmentPanel';
import { VitalsPanel } from '@/components/simulation/VitalsPanel';
import { getCase } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { useSimulation } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

const t = he.simulation;

export default function Simulation() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  const simulation = useSimulation(caseId);
  const [section, setSection] = useState<Section>('conversation');
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const insets = useSafeAreaInsets();

  if (!patient) {
    return (
      <Screen>
        <Header title={t.notFound} />
      </Screen>
    );
  }

  const restart = () => {
    simulation.restart();
    setConfirmingRestart(false);
    setSection('conversation');
  };

  if (simulation.debriefing) {
    return (
      <Screen>
        <Header title={patient.patientName} subtitle={he.cases.age(patient.age)} />
        <ReviewBadge status={patient.reviewStatus} />
        <DebriefingPanel
          debriefing={simulation.debriefing}
          onPlayAgain={restart}
          onBackToCases={() => router.dismissTo('/cases')}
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
          subtitle={he.cases.age(patient.age)}
          action={
            <IconButton
              icon="refresh"
              label={t.restart}
              disabled={!simulation.hasProgress}
              onPress={() => setConfirmingRestart(true)}
            />
          }
        />
        <ReviewBadge status={patient.reviewStatus} />
        <SectionTabs active={section} onChange={setSection} />

        {confirmingRestart && (
          <View style={styles.confirm}>
            <Text style={typography.body}>{t.restartQuestion}</Text>
            <View style={styles.confirmActions}>
              <Pressable accessibilityRole="button" style={styles.confirmButton} onPress={restart}>
                <Text style={[typography.body, styles.destructive]}>{t.confirm}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={styles.confirmButton} onPress={() => setConfirmingRestart(false)}>
                <Text style={typography.body}>{t.cancel}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* A new key remounts the section, which plays the fade. */}
        <Animated.View key={section} entering={FadeIn.duration(duration.normal)} style={styles.fill}>
          {section === 'conversation' && (
            <ConversationPanel
              openingComplaint={patient.openingComplaint}
              messages={simulation.messages}
              onAsk={simulation.ask}
            />
          )}
          {section === 'vitals' && <VitalsPanel results={simulation.vitals} onMeasure={simulation.measure} />}
          {section === 'examination' && (
            <ExaminationPanel results={simulation.examinations} onExamine={simulation.examine} />
          )}
          {section === 'diagnosis' && (
            <DiagnosisPanel
              attempts={simulation.diagnosisAttempts}
              solved={simulation.solved}
              alternatives={simulation.alternativeDiagnoses}
              onSubmit={simulation.diagnose}
              onChangeAlternatives={(alternativeDiagnoses) => simulation.changePlan({ alternativeDiagnoses })}
              onContinue={() => setSection('treatment')}
            />
          )}
          {section === 'treatment' && (
            <TreatmentPanel
              level={simulation.trainingLevel}
              treatments={simulation.treatments}
              disposition={simulation.disposition}
              diagnosed={simulation.diagnosisAttempts.length > 0}
              solved={simulation.solved}
              onChangeLevel={simulation.setTrainingLevel}
              onChange={simulation.changePlan}
              onFinish={simulation.finish}
            />
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  confirm: { marginTop: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  confirmActions: { flexDirection: 'row', gap: spacing.lg },
  confirmButton: { minHeight: minTouchSize, justifyContent: 'center' },
  destructive: { color: colors.warning, fontWeight: '700' },
});

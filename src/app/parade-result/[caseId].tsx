import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { DebriefingPanel } from '@/components/simulation/DebriefingPanel';
import { getCase } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { useParadeDetails } from '@/state/SimulationProvider';
import { typography } from '@/theme';

/** Looks back at a soldier who was already seen, also after the parade is over. */
export default function ParadeResultScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  const details = useParadeDetails(caseId);
  return (
    <Screen>
      <Header title={patient?.patientName ?? he.simulation.notFound} subtitle={patient && he.cases.age(patient.age)} />
      {patient && details ? (
        <DebriefingPanel review patient={patient} {...details} doneLabel={he.parade.backToParade} onDone={() => router.back()} />
      ) : (
        <Text style={typography.body}>{he.parade.detailsMissing}</Text>
      )}
    </Screen>
  );
}

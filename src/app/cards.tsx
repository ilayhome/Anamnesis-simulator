import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { PressableScale } from '@/components/motion/PressableScale';
import { Screen } from '@/components/Screen';
import { complaintCards, painQuestions, type ComplaintCard } from '@/data/complaintCards';
import { profileScale } from '@/data/medicalProfiles';
import { vitals } from '@/engine/clinicalActions';
import { needsConsultation, treatments } from '@/engine/managementActions';
import { he } from '@/i18n/he';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

const t = he.cards;
const PROFILES = 'medicalProfiles';

export default function Cards() {
  const [openId, setOpenId] = useState<string>();
  return (
    <Screen>
      <Header title={t.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.caption}>{t.explanation}</Text>
        <Text style={[typography.caption, styles.draft]}>{t.draft}</Text>
        {[...complaintCards, { id: PROFILES, title: t.profiles }].map((card) => {
          const open = card.id === openId;
          return (
            <View key={card.id} style={[styles.card, open && styles.openCard]}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={card.title}
                accessibilityState={{ expanded: open }}
                onPress={() => setOpenId(open ? undefined : card.id)}
                style={styles.title}
              >
                <Text style={[typography.heading, styles.titleText]}>{card.title}</Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.accent} />
              </PressableScale>
              {open && ('questions' in card ? <Details card={card} /> : <Profiles />)}
            </View>
          );
        })}
        <Text style={typography.caption}>{he.disclaimer}</Text>
      </ScrollView>
    </Screen>
  );
}

function Profiles() {
  return (
    <View style={styles.details}>
      {profileScale.map(({ values, level, meaning }) => <List key={values} title={`${values} · ${level}`} items={[meaning]} />)}
      <Text style={typography.caption}>{t.profilesNote}</Text>
    </View>
  );
}

function Details({ card }: { card: ComplaintCard }) {
  return (
    <View style={styles.details}>
      <List title={t.vitals} items={[card.vitals.map((id) => vitals[id].label).join(', ')]} />
      {card.pain && <List title={t.pain} items={painQuestions.map(({ text }) => text)} />}
      <List title={t.questions} items={card.questions.map(({ text }) => text)} />
      <List title={t.redFlags} items={card.redFlags} color={colors.blood} />
      <List title={t.common} items={card.common} />
      <List title={t.dangerous} items={card.dangerous} color={colors.warning} />
      <List
        title={t.care}
        items={card.care.map((id) => (needsConsultation(id, 'basicMedic') ? `${treatments[id]}, ${t.afterConsultation}` : treatments[id]))}
      />
      {card.note && <List title={t.note} items={[card.note]} />}
    </View>
  );
}

function List({ title, items, color = colors.accent }: { title: string; items: readonly string[]; color?: string }) {
  return (
    <View style={styles.list}>
      <Text accessibilityRole="header" style={[styles.listTitle, { color }]}>{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.item}>
          {items.length > 1 && <View style={[styles.dot, { backgroundColor: color }]} />}
          <Text style={[typography.body, styles.itemText]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  draft: { color: colors.warning },
  card: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  openCard: { borderColor: colors.accent },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: minTouchSize + spacing.sm, paddingHorizontal: spacing.md },
  titleText: { flex: 1 },
  details: { gap: spacing.md, padding: spacing.md, paddingTop: 0 },
  list: { gap: spacing.xs },
  listTitle: { ...typography.body, fontWeight: '700' },
  item: { flexDirection: 'row', gap: spacing.sm },
  itemText: { flex: 1 },
  dot: { width: 6, height: 6, marginTop: 9, borderRadius: 3 },
});

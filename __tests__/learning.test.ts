import { createPatient, getCase, listCases, listPractice, newParade } from '@/data/caseRepository';
import { abdominalPain01 } from '@/data/cases/abdominalPain01';
import { buildParadeCase } from '@/data/parade/build';
import { problems } from '@/data/parade/problems';
import { soldiers } from '@/data/parade/soldiers';
import { triageScenarios } from '@/data/triage';
import { coveredItems, historyGuide } from '@/engine/historyGuide';
import { matchTopics, mentionsTerm } from '@/engine/matchTopics';
import { evaluateOutbreak, isInParade, outbreakSize, parseSoldierId, recordKeyOf } from '@/engine/parade';
import { parseProgress } from '@/engine/progress';
import { evaluateReport, reportIds } from '@/engine/report';
import { drawTriage, judgeUrgency, TRIAGE_ROUND } from '@/engine/triage';
import { subjects } from '@/types/medicalCase';

test('every short problem can be practised outside the parade, and shares its record', () => {
  const practice = listPractice();
  expect(practice).toHaveLength(problems.length);
  expect(new Set(practice.map(({ id }) => id)).size).toBe(problems.length);
  practice.forEach((patient, index) => {
    expect(getCase(patient.id)).toEqual(patient);
    expect(isInParade(patient.id)).toBe(false);
    expect(recordKeyOf(patient.id)).toBe(`parade-${problems[index].id}`);
    if (problems[index].sex) expect(patient.sex).toBe(problems[index].sex);
  });
  for (const subject of subjects) expect([...listCases(), ...practice].some((patient) => patient.subject === subject)).toBe(true);
});

test('every example of the guide is understood and marks its own item', () => {
  for (const { items } of historyGuide) {
    for (const { id, example } of items) expect([id, [...coveredItems(matchTopics(example), [])]]).toEqual([id, expect.arrayContaining([id])]);
  }
  expect([...coveredItems([], ['exam.abdomenPalpation'])].sort()).toEqual(['location', 'worse']);
});

describe('outbreak', () => {
  test.each([3, 5, 7])('a parade of %i has one shared illness, told in different words', (count) => {
    let previous: string[] = [];
    for (let i = 0; i < 40; i++) {
      const ids = newParade(count, previous, true);
      expect(new Set(ids.map((id) => parseSoldierId(id)?.soldier)).size).toBe(count);
      const { related } = evaluateOutbreak(ids, { caseIds: [], steps: [], afterSeen: count });
      expect(related).toHaveLength(outbreakSize(count));
      const [shared] = related.map((id) => parseSoldierId(id)?.problem);
      expect(new Set(related.map((id) => getCase(id)?.openingComplaint)).size).toBe(related.length);
      expect(previous.some((id) => parseSoldierId(id)?.problem === shared)).toBe(false);
      previous = ids;
    }
  });

  test('the wordings stay consistent and never name the diagnosis', () => {
    for (const problem of problems) {
      problem.variants?.forEach((_, index) => {
        const { public: patient, hidden } = buildParadeCase('parade-x-0', problem, soldiers[0], index + 1);
        const texts = [patient.openingComplaint, ...Object.values(hidden.answers)];
        expect(texts.join(' ')).not.toMatch(/[{}|]/);
        expect(texts.filter((text) => mentionsTerm(text, hidden.diagnosisTerm))).toEqual([]);
        expect(hidden.answers.exposure).toMatch(/^כן/);
      });
    }
  });

  test('a report is judged by who was already seen, and by the first steps', () => {
    const ids = ['parade-eye-0', 'parade-back-3', 'parade-eye-1', 'parade-cut-5', 'parade-eye-2'];
    expect(evaluateOutbreak(ids, { caseIds: ['parade-eye-0', 'parade-eye-1'], steps: ['notify', 'waitForMore'], afterSeen: 3 })).toEqual({
      related: ['parade-eye-0', 'parade-eye-1'], found: 2, wrong: [], rightSteps: 1, wrongSteps: ['waitForMore'], missedSteps: ['hygiene', 'separate'], delay: 0,
    });
    const late = evaluateOutbreak(ids, { caseIds: ['parade-eye-0', 'parade-back-3'], steps: [], afterSeen: 5 });
    expect(late).toMatchObject({ found: 1, wrong: ['parade-back-3'], delay: 2 });
    expect(late.related).toHaveLength(3);
  });
});

describe('urgency practice', () => {
  test('situations are complete, and a round mixes answers without repeating the last one', () => {
    expect(new Set(triageScenarios.map(({ id }) => id)).size).toBe(triageScenarios.length);
    let previous: string[] = [];
    for (let i = 0; i < 30; i++) {
      const round = drawTriage(triageScenarios, previous);
      expect(round).toHaveLength(TRIAGE_ROUND);
      expect(new Set(round.map(({ answer }) => answer)).size).toBe(3);
      expect(round.filter(({ id }) => previous.includes(id))).toEqual([]);
      previous = round.map(({ id }) => id);
    }
  });

  test('missing urgency is worse than being careful', () => {
    const item = { id: 'x', answer: 'day', alsoFine: undefined } as const;
    expect([judgeUrgency(item, 'day'), judgeUrgency(item, 'home'), judgeUrgency(item, 'now')]).toEqual(['right', 'late', 'early']);
    expect(judgeUrgency({ ...item, alsoFine: 'now' }, 'now')).toBe('right');
  });

  test('the best round is read defensively', () => {
    expect(parseProgress({}).bestTriage).toBeUndefined();
    expect(parseProgress({ bestTriage: 7 }).bestTriage).toBe(7);
    expect(parseProgress({ bestTriage: 'x' }).bestTriage).toBe(0);
  });
});

describe('report to the doctor', () => {
  const { scoring } = abdominalPain01.hidden;
  const basics = Object.values(reportIds).map((id) => [id]);
  const everything = [...basics, ['onset'], ...scoring.filter(({ category }) => ['history', 'vitals', 'examination'].includes(category)).map(({ satisfiedByAny }) => [satisfiedByAny[0]])];

  test('telling what matters scores 100 in every case', () => {
    expect(evaluateReport(scoring, new Set(), everything)).toMatchObject({ score: 100, missing: [], extras: 0 });
    for (const problem of problems) {
      const { hidden } = buildParadeCase('parade-x-0', problem, soldiers[0]);
      const facts = [...basics, ['onset'], ...hidden.scoring.map(({ satisfiedByAny }) => satisfiedByAny)];
      expect([problem.id, evaluateReport(hidden.scoring, new Set(), facts).score]).toEqual([problem.id, 100]);
    }
  });

  test('something important that was known and left out comes first', () => {
    const critical = scoring.find(({ category, critical: isCritical }) => category !== 'diagnosis' && category !== 'management' && isCritical)!;
    const { missing, score } = evaluateReport(scoring, new Set(critical.satisfiedByAny), [[reportIds.identity]]);
    expect(score).toBe(10);
    expect(missing[0].critical).toBe(true);
    expect(missing).toContainEqual({ description: critical.description, critical: true, known: true });
  });

  test('a few extra details are free, and many are not', () => {
    const extra = (count: number) => Array.from({ length: count }, () => ['name']);
    expect(evaluateReport(scoring, new Set(), [...everything, ...extra(3)]).score).toBe(100);
    expect(evaluateReport(scoring, new Set(), [...everything, ...extra(5)]).score).toBe(96);
    expect(evaluateReport(scoring, new Set(), [...everything, ...extra(50)]).score).toBe(90);
  });

  test('the report never changes the score of the case', async () => {
    const plan = { level: 'basicMedic', treatments: [], disposition: 'refer.urgent', alternativeDiagnoses: [] } as const;
    const without = await createPatient('abdominal-pain-01')!.finish({ ...plan, treatments: [], alternativeDiagnoses: [] });
    const withReport = await createPatient('abdominal-pain-01')!.finish({ ...plan, treatments: [], alternativeDiagnoses: [], report: [[reportIds.identity]] });
    expect(without.report).toBeUndefined();
    expect(withReport.report?.score).toBe(10);
    expect(withReport.score).toBe(without.score);
  });
});

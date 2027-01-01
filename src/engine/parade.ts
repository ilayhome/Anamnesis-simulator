/**
 * Short problems, in the sick parade or practised one at a time. The case id
 * holds the problem and the soldier, so a saved case can be rebuilt from its id.
 */
const ID = /^(?:parade|practice)-([a-zA-Z]+)-(\d+)(?:-([2-9]))?$/;

export interface SoldierKey {
  problem: string;
  /** Index in the list of soldiers. */
  soldier: number;
  /** Missing for the first visit. The same soldier may come again in one parade. */
  visit?: number;
}

export function parseSoldierId(caseId: string): SoldierKey | undefined {
  const match = ID.exec(caseId);
  return match ? { problem: match[1], soldier: Number(match[2]), ...(match[3] && { visit: Number(match[3]) }) } : undefined;
}

export const paradeId = ({ problem, soldier, visit = 1 }: SoldierKey) => `parade-${problem}-${soldier}${visit > 1 ? `-${visit}` : ''}`;
/** Another id than in the parade, so practising a problem never touches a parade in progress. */
export const practiceId = ({ problem, soldier }: SoldierKey) => `practice-${problem}-${soldier}`;
export const isInParade = (caseId: string) => caseId.startsWith('parade-') && parseSoldierId(caseId) !== undefined;

/** Scores are kept per problem, whoever the soldier was, and also outside the parade, so XP pays once for each problem. */
export function recordKeyOf(caseId: string): string {
  const key = parseSoldierId(caseId);
  return key ? `parade-${key.problem}` : caseId;
}
export const isProblemRecord = (recordKey: string) => recordKey.startsWith('parade-');

type Sex = 'male' | 'female';

interface Pool {
  problems: readonly { id: string; sex?: Sex; types?: readonly string[]; variants?: readonly unknown[] }[];
  soldiers: readonly { sex: Sex; type: string; returns?: true }[];
}

/** A random order in which whatever was used last time comes only at the end. */
function mixed<Value>(items: readonly Value[], wasUsed: (item: Value) => boolean, random: () => number): Value[] {
  return items
    .map((item) => ({ item, order: random() + (wasUsed(item) ? 1 : 0) }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

const keysOf = (caseIds: readonly string[]) => caseIds.map(parseSoldierId).filter((key) => key !== undefined);

/** Gives each problem a different soldier, taken from `waiting`. */
function assign(chosen: readonly Pool['problems'][number][], waiting: number[], soldiers: Pool['soldiers']): string[] {
  const pairs = new Map<string, number>();
  // The most limited problems choose first, so a suitable soldier is always left.
  const freedom = ({ types, sex }: Pool['problems'][number]) => (types ? 0 : sex ? 1 : 2);
  for (const { id, sex, types } of [...chosen].sort((a, b) => freedom(a) - freedom(b))) {
    const position = waiting.findIndex((index) => (!sex || soldiers[index].sex === sex) && (!types || types.includes(soldiers[index].type)));
    pairs.set(id, waiting.splice(position, 1)[0]);
  }
  return chosen.map(({ id }) => paradeId({ problem: id, soldier: pairs.get(id)! }));
}

/** Everyone but the soldier who returns, in a random order. */
const ordinary = (soldiers: Pool['soldiers'], last: readonly SoldierKey[], random: () => number) =>
  mixed([...soldiers.keys()].filter((index) => !soldiers[index].returns), (index) => last.some(({ soldier }) => soldier === index), random);

/** What the returning soldier comes with first, and what it may be when something did happen. */
const FIRST = 'ankleAgain';
const REAL = ['ankle', 'twisted'];
const CHANCE = { comes: 0.6, returns: 0.6, comesThirdTime: 0.4, isReal: 0.4, isSame: 0.5 } as const;

/** The first visit is always for nothing. Later ones may not be, so each needs a new examination. */
function drawVisits(count: number, nothing: readonly string[], soldiers: Pool['soldiers'], random: () => number): string[] {
  const soldier = soldiers.findIndex(({ returns }) => returns);
  if (soldier < 0 || random() >= CHANCE.comes) return [];
  const visits = count < 3 || random() >= CHANCE.returns ? 1 : count < 5 || random() >= CHANCE.comesThirdTime ? 2 : 3;
  // Something real happens only at the last visit: nobody comes back for nothing right after that.
  const isReal = visits > 1 && random() < CHANCE.isReal;
  const others = mixed(nothing.filter((id) => id !== FIRST), () => false, random);
  return Array.from({ length: visits }, (_, i) => {
    const isLast = i === visits - 1;
    const problem = isReal && isLast ? REAL[Math.floor(random() * REAL.length)] : i === 0 || random() < CHANCE.isSame ? FIRST : (others.pop() ?? FIRST);
    return paradeId({ problem, soldier, visit: i + 1 });
  });
}

/**
 * Draws different problems and soldiers. Those of the previous parade come only when nothing else is left.
 * One soldier may come several times, always with someone else in between.
 */
export function drawParade(count: number, { problems, soldiers }: Pool, previous: readonly string[], random = Math.random): string[] {
  const last = keysOf(previous);
  const nothing = problems.filter(({ types }) => types).map(({ id }) => id);
  const visits = drawVisits(count, nothing, soldiers, random);
  // At most one other soldier has nothing, and only if nobody returns.
  const allowed = visits.length > 0 ? undefined : nothing[Math.floor(random() * nothing.length)];
  const taken = new Set([...nothing.filter((id) => id !== allowed), ...(visits.length > 0 ? REAL : [])]);
  const chosen = mixed(problems.filter(({ id }) => !taken.has(id)), ({ id }) => last.some(({ problem }) => problem === id), random).slice(0, count - visits.length);
  const line = assign(chosen, ordinary(soldiers, last, random), soldiers);
  const first = Math.floor(random() * (count - 2 * visits.length + 2));
  visits.forEach((id, i) => line.splice(first + 2 * i, 0, id));
  return line;
}

/** How many soldiers of an outbreak parade share the same illness. */
export const outbreakSize = (count: number) => (count <= 3 ? 2 : 3);

/**
 * A parade in which some soldiers have the same illness. Only problems with
 * other wordings (`variants`) can spread, and each sick soldier uses another one.
 */
export function drawOutbreak(count: number, { problems, soldiers }: Pool, previous: readonly string[], random = Math.random): string[] {
  const last = keysOf(previous);
  const wasSeen = ({ id }: { id: string }) => last.some(({ problem }) => problem === id);
  const spreading = mixed(problems.filter(({ variants }) => variants), wasSeen, random)[0];
  const wordings = (spreading.variants?.length ?? 0) + 1;
  const waiting = ordinary(soldiers, last, random);
  const sick: string[] = [];
  const used = new Set<number>();
  while (sick.length < outbreakSize(count)) {
    const position = waiting.findIndex((index) => !used.has(index % wordings));
    const soldier = waiting.splice(position, 1)[0];
    used.add(soldier % wordings);
    sick.push(paradeId({ problem: spreading.id, soldier }));
  }
  // Another contagious problem would make the right answer unclear.
  const others = mixed(problems.filter(({ variants, types }) => !variants && !types), wasSeen, random).slice(0, count - sick.length);
  return mixed([...sick, ...assign(others, waiting, soldiers)], () => false, random);
}

/** First steps in an outbreak. DRAFT: general learning material, not medically reviewed. */
export const outbreakSteps = {
  notify: { label: 'לעדכן רופא ואת המפקדים, גם אם כל אחד לבדו נראה קל', right: true },
  hygiene: { label: 'שטיפת ידיים, וניקוי של שירותים, משטחים וציוד', right: true },
  separate: { label: 'לא לחלוק כוסות, מגבות וציוד, ולהפריד בין חולים לבריאים', right: true },
  medicateAll: { label: 'לתת תרופה לכל המחלקה, גם למי שמרגיש טוב', right: false },
  waitForMore: { label: 'לחכות לעוד חולים לפני שמדווחים', right: false },
} as const;
export type OutbreakStep = keyof typeof outbreakSteps;
export const outbreakStepIds = Object.keys(outbreakSteps) as OutbreakStep[];

export interface OutbreakReport {
  /** Soldiers the player thinks are connected. Empty if the player reported nothing. */
  caseIds: string[];
  steps: OutbreakStep[];
  /** How many soldiers had been seen by then. */
  afterSeen: number;
}

export interface OutbreakResult {
  related: string[];
  found: number;
  /** Marked although they have something else. */
  wrong: string[];
  rightSteps: number;
  wrongSteps: OutbreakStep[];
  missedSteps: OutbreakStep[];
  /** Soldiers seen between the first moment the connection could be noticed and the report. */
  delay: number;
}

export function evaluateOutbreak(caseIds: readonly string[], { caseIds: marked, steps, afterSeen }: OutbreakReport): OutbreakResult {
  const problemOf = (caseId: string) => parseSoldierId(caseId)?.problem;
  const related = caseIds.filter((id) => caseIds.some((other) => other !== id && problemOf(other) === problemOf(id)));
  const right = outbreakStepIds.filter((id) => outbreakSteps[id].right);
  // Only soldiers already seen can be marked, so an early report is not blamed for the rest.
  const seen = caseIds.slice(0, afterSeen).filter((id) => related.includes(id));
  return {
    related: seen,
    found: marked.filter((id) => seen.includes(id)).length,
    wrong: marked.filter((id) => !related.includes(id)),
    rightSteps: steps.filter((id) => right.includes(id)).length,
    wrongSteps: steps.filter((id) => !right.includes(id)),
    missedSteps: right.filter((id) => !steps.includes(id)),
    delay: Math.max(0, afterSeen - (caseIds.indexOf(related[1]) + 1)),
  };
}

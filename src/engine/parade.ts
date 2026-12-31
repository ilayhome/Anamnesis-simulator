/**
 * Sick parade: several soldiers arrive one after another. The case id holds
 * the problem and the soldier, so a saved case can be rebuilt from its id.
 */
const ID = /^parade-([a-zA-Z]+)-(\d+)$/;

export interface ParadeKey {
  problem: string;
  /** Index in the list of soldiers. */
  soldier: number;
}

export function parseParadeId(caseId: string): ParadeKey | undefined {
  const match = ID.exec(caseId);
  return match ? { problem: match[1], soldier: Number(match[2]) } : undefined;
}

export const paradeId = ({ problem, soldier }: ParadeKey) => `parade-${problem}-${soldier}`;

/** Scores are kept per problem, whoever the soldier was, so XP pays once for each problem. */
export function recordKeyOf(caseId: string): string {
  const key = parseParadeId(caseId);
  return key ? `parade-${key.problem}` : caseId;
}
export const isParadeRecord = (recordKey: string) => recordKey.startsWith('parade-');

type Sex = 'male' | 'female';

interface Pool {
  problems: readonly { id: string; sex?: Sex }[];
  soldiers: readonly { sex: Sex }[];
}

/** Draws different problems and soldiers. Those of the previous parade come only when nothing else is left. */
export function drawParade(count: number, { problems, soldiers }: Pool, previous: readonly string[], random = Math.random): string[] {
  const last = previous.map(parseParadeId).filter((key) => key !== undefined);
  const mixed = <Item>(items: readonly Item[], wasUsed: (item: Item) => boolean) =>
    items
      .map((item) => ({ item, order: random() + (wasUsed(item) ? 1 : 0) }))
      .sort((a, b) => a.order - b.order)
      .map(({ item }) => item);

  const waiting = mixed([...soldiers.keys()], (index) => last.some(({ soldier }) => soldier === index));
  const chosen = mixed(problems, ({ id }) => last.some(({ problem }) => problem === id)).slice(0, count);
  const pairs = new Map<string, number>();
  // Problems limited to one sex choose first, so a suitable soldier is always left.
  for (const { id, sex } of [...chosen].sort((a, b) => Number(!a.sex) - Number(!b.sex))) {
    const position = waiting.findIndex((index) => !sex || soldiers[index].sex === sex);
    pairs.set(id, waiting.splice(position, 1)[0]);
  }
  return chosen.map(({ id }) => paradeId({ problem: id, soldier: pairs.get(id)! }));
}

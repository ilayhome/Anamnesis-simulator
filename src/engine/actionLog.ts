import type { VirtualPatient } from './virtualPatient';

type LoggedMethod = 'reply' | 'measure' | 'examine' | 'treat' | 'consult' | 'wait' | 'diagnose' | 'hint';
export type Argument<Method extends LoggedMethod> = Parameters<VirtualPatient[Method]>[0];
export type Result<Method extends LoggedMethod> = Awaited<ReturnType<VirtualPatient[Method]>>;
export type { LoggedMethod };

/** One thing the player did, in a form that can be saved. */
export interface LoggedAction {
  method: LoggedMethod;
  argument?: unknown;
}

const METHODS: Record<LoggedMethod, true> = {
  reply: true,
  measure: true,
  examine: true,
  treat: true,
  consult: true,
  wait: true,
  diagnose: true,
  hint: true,
};

export function runAction<Method extends LoggedMethod>(
  patient: VirtualPatient,
  method: Method,
  argument: Argument<Method>,
): Promise<Result<Method>> {
  return (patient[method] as (argument: Argument<Method>) => Promise<Result<Method>>)(argument);
}

/**
 * Brings a new patient to the state it had when the log was saved. A patient
 * always reacts the same way, so repeating the actions is enough and no hidden
 * case data is ever saved.
 */
export async function replay(patient: VirtualPatient, log: readonly LoggedAction[]): Promise<void> {
  for (const { method, argument } of log) {
    if (!Object.hasOwn(METHODS, method)) throw new Error(`Unknown action: ${method}`);
    await runAction(patient, method, argument as Argument<typeof method>);
  }
}

export interface Soldier {
  name: string;
  sex: 'male' | 'female';
  age: number;
  /** A general role only: no unit, base or any other military detail. */
  role: string;
}

/** Fictional soldiers. Saved cases refer to them by index, so add new ones only at the end. */
export const soldiers: readonly Soldier[] = [
  { name: 'איתמר', sex: 'male', age: 19, role: 'נהג' },
  { name: 'נויה', sex: 'female', age: 19, role: 'פקידה' },
  { name: 'ליאור', sex: 'male', age: 20, role: 'טבח' },
  { name: 'תהל', sex: 'female', age: 20, role: 'מדריכה' },
  { name: 'סלמאן', sex: 'male', age: 21, role: 'לוחם' },
  { name: 'הדר', sex: 'female', age: 18, role: 'טירונית' },
  { name: 'בוריס', sex: 'male', age: 20, role: 'מכונאי' },
  { name: 'אביגיל', sex: 'female', age: 21, role: 'קצינה' },
  { name: 'אדיסו', sex: 'male', age: 19, role: 'לוחם' },
  { name: 'מיכל', sex: 'female', age: 19, role: 'נהגת' },
  { name: 'יהונתן', sex: 'male', age: 18, role: 'טירון' },
  { name: 'רוני', sex: 'female', age: 20, role: 'טכנאית' },
  { name: 'עידן', sex: 'male', age: 22, role: 'קצין' },
  { name: 'סיוון', sex: 'female', age: 20, role: 'לוחמת' },
  { name: 'מוחמד', sex: 'male', age: 21, role: 'מחסנאי' },
  { name: 'גיל', sex: 'male', age: 20, role: 'מדריך כושר' },
];

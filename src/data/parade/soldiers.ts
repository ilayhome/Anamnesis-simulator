export interface Soldier {
  name: string;
  surname: string;
  sex: 'male' | 'female';
  age: number;
  /** A general role only: no unit, base or any other military detail. */
  role: string;
}

/** Fictional soldiers. Saved cases refer to them by index, so add new ones only at the end. */
export const soldiers: readonly Soldier[] = [
  { name: 'איתמר', surname: 'לוי', sex: 'male', age: 19, role: 'נהג' },
  { name: 'נויה', surname: 'פרץ', sex: 'female', age: 19, role: 'פקידה' },
  { name: 'ליאור', surname: 'ביטון', sex: 'male', age: 20, role: 'טבח' },
  { name: 'תהל', surname: 'שלום', sex: 'female', age: 20, role: 'מדריכה' },
  { name: 'סלמאן', surname: 'עאמר', sex: 'male', age: 21, role: 'לוחם' },
  { name: 'הדר', surname: 'מזרחי', sex: 'female', age: 18, role: 'טירונית' },
  { name: 'בוריס', surname: 'קפלן', sex: 'male', age: 20, role: 'מכונאי' },
  { name: 'אביגיל', surname: 'כהן', sex: 'female', age: 21, role: 'קצינה' },
  { name: 'אדיסו', surname: 'טספאי', sex: 'male', age: 19, role: 'לוחם' },
  { name: 'מיכל', surname: 'אזולאי', sex: 'female', age: 19, role: 'נהגת' },
  { name: 'יהונתן', surname: 'פרידמן', sex: 'male', age: 18, role: 'טירון' },
  { name: 'רוני', surname: 'גבאי', sex: 'female', age: 20, role: 'טכנאית' },
  { name: 'עידן', surname: 'שפירא', sex: 'male', age: 22, role: 'קצין' },
  { name: 'סיוון', surname: 'דהן', sex: 'female', age: 20, role: 'לוחמת' },
  { name: 'מוחמד', surname: 'חטיב', sex: 'male', age: 21, role: 'מחסנאי' },
  { name: 'גיל', surname: 'ברק', sex: 'male', age: 20, role: 'מדריך כושר' },
];

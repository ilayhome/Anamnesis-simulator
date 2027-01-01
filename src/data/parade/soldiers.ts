import type { BackgroundId } from '@/data/medicalProfiles';

export interface Soldier {
  name: string;
  surname: string;
  sex: 'male' | 'female';
  age: number;
  /** A general role only: no unit, base or any other military detail. */
  role: string;
  /** Known before any visit, and behind the medical profile. Without one the profile is 97. */
  background?: BackgroundId;
}

/** Fictional soldiers. Saved cases refer to them by index, so add new ones only at the end. */
export const soldiers: readonly Soldier[] = [
  { name: 'איתמר', surname: 'לוי', sex: 'male', age: 19, role: 'נהג', background: 'nearsightedness' },
  { name: 'נויה', surname: 'פרץ', sex: 'female', age: 19, role: 'פקידה', background: 'underweight' },
  { name: 'ליאור', surname: 'ביטון', sex: 'male', age: 20, role: 'טבח', background: 'astigmatism' },
  { name: 'תהל', surname: 'שלום', sex: 'female', age: 20, role: 'מדריכה' },
  { name: 'סלמאן', surname: 'עאמר', sex: 'male', age: 21, role: 'לוחם' },
  { name: 'הדר', surname: 'מזרחי', sex: 'female', age: 18, role: 'טירונית' },
  { name: 'בוריס', surname: 'קפלן', sex: 'male', age: 20, role: 'מכונאי', background: 'colorBlindness' },
  { name: 'אביגיל', surname: 'כהן', sex: 'female', age: 21, role: 'קצינה', background: 'astigmatism' },
  { name: 'אדיסו', surname: 'טספאי', sex: 'male', age: 19, role: 'לוחם' },
  { name: 'מיכל', surname: 'אזולאי', sex: 'female', age: 19, role: 'נהגת' },
  { name: 'יהונתן', surname: 'פרידמן', sex: 'male', age: 18, role: 'טירון', background: 'colorBlindness' },
  { name: 'רוני', surname: 'גבאי', sex: 'female', age: 20, role: 'טכנאית', background: 'nearsightedness' },
  { name: 'עידן', surname: 'שפירא', sex: 'male', age: 22, role: 'קצין' },
  { name: 'סיוון', surname: 'דהן', sex: 'female', age: 20, role: 'לוחמת', background: 'astigmatism' },
  { name: 'מוחמד', surname: 'חטיב', sex: 'male', age: 21, role: 'מחסנאי', background: 'shortFingers' },
  { name: 'גיל', surname: 'ברק', sex: 'male', age: 20, role: 'מדריך כושר' },
];

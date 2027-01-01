import type { BackgroundId } from '@/data/medicalProfiles';

import type { PatientTypeId } from './patientTypes';

export interface Soldier {
  name: string;
  surname: string;
  sex: 'male' | 'female';
  age: number;
  /** A general role only: no unit, base or any other military detail. */
  role: string;
  /** Shown only in the sick parade. */
  type: PatientTypeId;
  /** May come several times in one parade, and never comes as one of the others. */
  returns?: true;
  /** Known before any visit, and behind the medical profile. Without one the profile is 97. */
  background?: BackgroundId;
}

/** Fictional soldiers. Saved cases refer to them by index, so add new ones only at the end. */
export const soldiers: readonly Soldier[] = [
  { name: 'איתמר', surname: 'לוי', sex: 'male', age: 19, role: 'נהג', type: 'regular', background: 'nearsightedness' },
  { name: 'נויה', surname: 'פרץ', sex: 'female', age: 19, role: 'פקידה', type: 'direct', background: 'underweight' },
  { name: 'ליאור', surname: 'ביטון', sex: 'male', age: 20, role: 'טבח', type: 'worrier', background: 'astigmatism' },
  { name: 'תהל', surname: 'שלום', sex: 'female', age: 20, role: 'מדריכה', type: 'direct' },
  { name: 'סלמאן', surname: 'עאמר', sex: 'male', age: 21, role: 'לוחם', type: 'minimizer' },
  { name: 'הדר', surname: 'מזרחי', sex: 'female', age: 18, role: 'טירונית', type: 'excuser' },
  { name: 'בוריס', surname: 'קפלן', sex: 'male', age: 20, role: 'מכונאי', type: 'direct', background: 'colorBlindness' },
  { name: 'אביגיל', surname: 'כהן', sex: 'female', age: 21, role: 'קצינה', type: 'minimizer', background: 'astigmatism' },
  { name: 'אדיסו', surname: 'טספאי', sex: 'male', age: 19, role: 'לוחם', type: 'minimizer' },
  { name: 'מיכל', surname: 'אזולאי', sex: 'female', age: 19, role: 'נהגת', type: 'regular' },
  { name: 'יהונתן', surname: 'פרידמן', sex: 'male', age: 18, role: 'טירון', type: 'worrier', background: 'colorBlindness' },
  { name: 'רוני', surname: 'גבאי', sex: 'female', age: 20, role: 'טכנאית', type: 'direct', background: 'nearsightedness' },
  { name: 'עידן', surname: 'שפירא', sex: 'male', age: 22, role: 'קצין', type: 'regular' },
  { name: 'סיוון', surname: 'דהן', sex: 'female', age: 20, role: 'לוחמת', type: 'worrier', background: 'astigmatism' },
  { name: 'מוחמד', surname: 'חטיב', sex: 'male', age: 21, role: 'מחסנאי', type: 'direct', background: 'shortFingers' },
  { name: 'גיל', surname: 'ברק', sex: 'male', age: 20, role: 'מדריך כושר', type: 'excuser' },
  { name: 'שלומי', surname: 'אוחנה', sex: 'male', age: 19, role: 'לוחם', type: 'excuser', returns: true },
];

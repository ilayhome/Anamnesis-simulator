import type { ExpressionId } from '@/components/patient/expressions';

/** How a patient is drawn. Visual only: it never affects answers or scoring. */
export interface PatientAppearance {
  skin: string;
  hair: string;
  hairstyle: 'short' | 'long';
  shirt: string;
  /** Chosen per case; must match the opening complaint and not reveal more than it. */
  expression: ExpressionId;
}

const DEFAULT_APPEARANCE: PatientAppearance = {
  skin: '#E8B48E',
  hair: '#3B2A20',
  hairstyle: 'short',
  shirt: '#4F6BB5',
  expression: 'calm',
};

const appearances: Record<string, PatientAppearance> = {
  'abdominal-pain-01': { ...DEFAULT_APPEARANCE, expression: 'strongPain' },
  'breathlessness-01': {
    skin: '#D9A07A',
    hair: '#6B3F2A',
    hairstyle: 'long',
    shirt: '#8E5BA6',
    expression: 'respiratoryDistress',
  },
};

export function appearanceOf(caseId: string): PatientAppearance {
  return appearances[caseId] ?? DEFAULT_APPEARANCE;
}

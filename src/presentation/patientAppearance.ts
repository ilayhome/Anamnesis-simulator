import type { ExpressionId } from '@/components/patient/expressions';
import type { Condition } from '@/types/medicalCase';

/** How a patient is drawn. Visual only: it never affects answers or scoring. */
export interface PatientAppearance {
  skin: string;
  hair: string;
  hairstyle: 'short' | 'long';
  shirt: string;
  /** Red spots; only when the patient already complains about the skin. */
  rash?: boolean;
  /** Chosen per case; must match the opening complaint and not reveal more than it. */
  expression: Record<Condition, ExpressionId>;
}

const DEFAULT_APPEARANCE: PatientAppearance = {
  skin: '#E8B48E',
  hair: '#3B2A20',
  hairstyle: 'short',
  shirt: '#4F6BB5',
  expression: { stable: 'calm', worse: 'weak', better: 'calm' },
};

const appearances: Record<string, PatientAppearance> = {
  'abdominal-pain-01': {
    ...DEFAULT_APPEARANCE,
    expression: { stable: 'strongPain', worse: 'strongPain', better: 'mildPain' },
  },
  'shakiness-01': {
    skin: '#C68A62',
    hair: '#1F1A17',
    hairstyle: 'short',
    shirt: '#3E8E6E',
    expression: { stable: 'unwell', worse: 'weak', better: 'calm' },
  },
  'chest-pain-01': {
    skin: '#E6BB9A',
    hair: '#A9AEB8',
    hairstyle: 'short',
    shirt: '#7A5548',
    expression: { stable: 'strongPain', worse: 'weak', better: 'mildPain' },
  },
  'itching-01': {
    skin: '#EDC2A2',
    hair: '#2A2230',
    hairstyle: 'long',
    shirt: '#C06A7A',
    rash: true,
    expression: { stable: 'respiratoryDistress', worse: 'weak', better: 'calm' },
  },
  'breathlessness-01': {
    skin: '#D9A07A',
    hair: '#6B3F2A',
    hairstyle: 'long',
    shirt: '#8E5BA6',
    expression: { stable: 'respiratoryDistress', worse: 'weak', better: 'calm' },
  },
};

export function appearanceOf(caseId: string): PatientAppearance {
  return appearances[caseId] ?? DEFAULT_APPEARANCE;
}

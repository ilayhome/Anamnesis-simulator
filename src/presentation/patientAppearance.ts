import type { ExpressionId } from '@/components/patient/expressions';
import type { PoseId } from '@/components/patient/poses';
import type { Condition } from '@/types/medicalCase';

export type Hairstyle = 'short' | 'buzz' | 'curly' | 'bun' | 'ponytail' | 'long';

const UNIFORM = { outfit: 'uniform', shirt: '#7F8C4E', trousers: '#6C7842' } as const;

/** How a patient is drawn. Visual only: it never affects answers or scoring. */
export interface PatientAppearance {
  skin: string;
  hair: string;
  hairstyle: Hairstyle;
  outfit: 'uniform' | 'civilian';
  shirt: string;
  trousers: string;
  feature?: 'glasses' | 'stubble' | 'mustache';
  /** Red spots; only when the patient already complains about the skin. */
  rash?: boolean;
  /** Chosen per case; must match the opening complaint and not reveal more than it. */
  expression: Record<Condition, ExpressionId>;
  /** Same rule as `expression`. */
  pose: Record<Condition, PoseId>;
}

const DEFAULT_APPEARANCE: PatientAppearance = {
  skin: '#E8B48E',
  hair: '#3B2A20',
  hairstyle: 'short',
  ...UNIFORM,
  expression: { stable: 'calm', worse: 'weak', better: 'calm' },
  pose: { stable: 'rest', worse: 'slumped', better: 'rest' },
};

const appearances: Record<string, PatientAppearance> = {
  'abdominal-pain-01': {
    ...DEFAULT_APPEARANCE,
    expression: { stable: 'strongPain', worse: 'strongPain', better: 'mildPain' },
    pose: { stable: 'holdingBelly', worse: 'holdingBelly', better: 'rest' },
  },
  'shakiness-01': {
    skin: '#C68A62',
    hair: '#1F1A17',
    hairstyle: 'curly',
    ...UNIFORM,
    expression: { stable: 'unwell', worse: 'weak', better: 'calm' },
    pose: { stable: 'trembling', worse: 'slumped', better: 'rest' },
  },
  'chest-pain-01': {
    skin: '#E6BB9A',
    hair: '#A9AEB8',
    hairstyle: 'buzz',
    outfit: 'civilian',
    shirt: '#C0573F',
    trousers: '#3E4A66',
    feature: 'mustache',
    expression: { stable: 'strongPain', worse: 'weak', better: 'mildPain' },
    pose: { stable: 'handOnChest', worse: 'slumped', better: 'handOnChest' },
  },
  'itching-01': {
    skin: '#EDC2A2',
    hair: '#2A2230',
    hairstyle: 'ponytail',
    ...UNIFORM,
    rash: true,
    expression: { stable: 'respiratoryDistress', worse: 'weak', better: 'calm' },
    pose: { stable: 'scratching', worse: 'slumped', better: 'rest' },
  },
  'weakness-01': {
    skin: '#EBC4A6',
    hair: '#C9CCD3',
    hairstyle: 'long',
    outfit: 'civilian',
    shirt: '#5B8FC7',
    trousers: '#574A6B',
    feature: 'glasses',
    expression: { stable: 'mildPain', worse: 'weak', better: 'calm' },
    pose: { stable: 'rubbingHands', worse: 'slumped', better: 'rest' },
  },
  'dizziness-01': {
    skin: '#D88F6C',
    hair: '#4A3222',
    hairstyle: 'buzz',
    ...UNIFORM,
    feature: 'stubble',
    expression: { stable: 'unwell', worse: 'weak', better: 'calm' },
    pose: { stable: 'fanning', worse: 'slumped', better: 'rest' },
  },
  'arm-pain-01': {
    skin: '#B97A56',
    hair: '#1E1715',
    hairstyle: 'bun',
    ...UNIFORM,
    expression: { stable: 'strongPain', worse: 'strongPain', better: 'mildPain' },
    pose: { stable: 'holdingWrist', worse: 'holdingWrist', better: 'holdingWrist' },
  },
  'breathlessness-01': {
    skin: '#D9A07A',
    hair: '#6B3F2A',
    hairstyle: 'ponytail',
    ...UNIFORM,
    expression: { stable: 'respiratoryDistress', worse: 'weak', better: 'calm' },
    pose: { stable: 'leaningOnKnees', worse: 'leaningOnKnees', better: 'rest' },
  },
};

export function appearanceOf(caseId: string): PatientAppearance {
  return appearances[caseId] ?? DEFAULT_APPEARANCE;
}

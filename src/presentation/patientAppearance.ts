import type { ExpressionId } from '@/components/patient/expressions';
import type { PoseId } from '@/components/patient/poses';
import { parseSoldierId } from '@/engine/parade';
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
  /** Where a splint goes. The arm, unless the patient complains about a leg. */
  injuredLimb?: 'leg';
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

/** In the order of `soldiers` in data/parade. */
export const soldierLooks: readonly Pick<PatientAppearance, 'skin' | 'hair' | 'hairstyle' | 'feature'>[] = [
  { skin: '#E3AE86', hair: '#2F221B', hairstyle: 'short' },
  { skin: '#F0C8A8', hair: '#8A5A33', hairstyle: 'bun' },
  { skin: '#D6A07A', hair: '#1F1A17', hairstyle: 'curly', feature: 'stubble' },
  { skin: '#C98F68', hair: '#241A16', hairstyle: 'ponytail' },
  { skin: '#C58B62', hair: '#17120F', hairstyle: 'buzz', feature: 'mustache' },
  { skin: '#EBBE9C', hair: '#C58A3D', hairstyle: 'ponytail', feature: 'glasses' },
  { skin: '#F2CDB0', hair: '#C79A55', hairstyle: 'short' },
  { skin: '#E0A982', hair: '#5A2F22', hairstyle: 'bun', feature: 'glasses' },
  { skin: '#8A5A3C', hair: '#17110E', hairstyle: 'buzz' },
  { skin: '#E6B48F', hair: '#3A2620', hairstyle: 'bun' },
  { skin: '#EDC09E', hair: '#A8482A', hairstyle: 'curly', feature: 'glasses' },
  { skin: '#B97B55', hair: '#1D1613', hairstyle: 'curly' },
  { skin: '#DDA47C', hair: '#4A3426', hairstyle: 'short', feature: 'stubble' },
  { skin: '#7B4E35', hair: '#15100D', hairstyle: 'bun' },
  { skin: '#CC9670', hair: '#201814', hairstyle: 'curly', feature: 'mustache' },
  { skin: '#E8B893', hair: '#6B4A2E', hairstyle: 'buzz' },
  { skin: '#D9A179', hair: '#2A1D17', hairstyle: 'curly', feature: 'stubble' },
];

type Look = Pick<PatientAppearance, 'expression' | 'pose' | 'injuredLimb' | 'rash'>;
const look = (stable: ExpressionId, pose: PoseId, better: ExpressionId = 'calm'): Look => ({
  expression: { stable, worse: 'weak', better },
  pose: { stable: pose, worse: 'slumped', better: 'rest' },
});

/** Matches the opening complaint only, so it never hints at how serious the problem is. */
export const problemLooks: Record<string, Look> = {
  backAgain: look('mildPain', 'leaningOnKnees'),
  headWorry: look('unwell', 'rest'),
  bellyAgain: look('mildPain', 'holdingBelly'),
  ankleAgain: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  ankle: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  throat: look('mildPain', 'rest'),
  stomach: look('unwell', 'holdingBelly'),
  headache: look('mildPain', 'rest'),
  back: look('mildPain', 'leaningOnKnees'),
  heartburn: look('mildPain', 'handOnChest'),
  bowel: look('mildPain', 'holdingBelly'),
  chest: look('unwell', 'handOnChest', 'mildPain'),
  foot: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  fever: look('unwell', 'slumped', 'mildPain'),
  groin: look('strongPain', 'holdingBelly', 'mildPain'),
  ear: look('mildPain', 'rest'),
  eye: look('mildPain', 'rest'),
  splash: look('strongPain', 'rest', 'mildPain'),
  headInjury: look('unwell', 'slumped', 'mildPain'),
  cold: look('unwell', 'rest'),
  tooth: look('mildPain', 'rest'),
  fungus: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  nail: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  crusts: { ...look('mildPain', 'scratching'), rash: true },
  scald: look('strongPain', 'holdingWrist', 'mildPain'),
  rash: { ...look('mildPain', 'scratching'), rash: true },
  cut: look('calm', 'rubbingHands'),
  knee: { ...look('strongPain', 'rest', 'mildPain'), injuredLimb: 'leg' },
  legs: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  // The same look as `legs`: only the history tells them apart.
  darkUrine: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  nose: look('unwell', 'rest'),
  lips: look('mildPain', 'rest'),
  loose: look('unwell', 'holdingBelly'),
  shin: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  burning: look('mildPain', 'holdingBelly'),
  stinging: look('mildPain', 'rest'),
  cough: look('unwell', 'rest'),
  bloody: look('unwell', 'holdingBelly', 'mildPain'),
  hives: { ...look('mildPain', 'scratching'), rash: true },
  migraine: look('strongPain', 'slumped', 'mildPain'),
  mumble: look('strongPain', 'slumped', 'mildPain'),
  shoulder: look('strongPain', 'holdingWrist', 'mildPain'),
  stairs: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
  lens: look('strongPain', 'rest', 'mildPain'),
  ribs: look('mildPain', 'handOnChest'),
  ringing: look('unwell', 'rest'),
  legsNumb: look('strongPain', 'leaningOnKnees', 'mildPain'),
  // The same look as `ankle`: only the history and the examination tell them apart.
  twisted: { ...look('mildPain', 'rest'), injuredLimb: 'leg' },
};

export function appearanceOf(caseId: string): PatientAppearance {
  const parade = parseSoldierId(caseId);
  if (!parade) return appearances[caseId] ?? DEFAULT_APPEARANCE;
  return { ...DEFAULT_APPEARANCE, ...soldierLooks[parade.soldier], ...problemLooks[parade.problem] };
}

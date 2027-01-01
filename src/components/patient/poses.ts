type Point = readonly [x: number, y: number];

interface ArmPose {
  elbow: Point;
  hand: Point;
}

/** Arms in the 480 x 190 scene. "Left" and "right" are as the viewer sees them. */
export interface Pose {
  left: ArmPose;
  right: ArmPose;
  /** Endless hand movement: distance, and milliseconds in one direction. */
  sway?: { arm: 'left' | 'right' | 'both'; by: Point; duration: number };
  /** This arm goes behind the back. */
  behind?: 'right';
  /** A short fit of coughing now and then. */
  cough?: true;
  /** The head sways more than usual. */
  dizzy?: true;
  /** How far the head drops. */
  headDrop?: number;
}

const restLeft: ArmPose = { elbow: [174, 146], hand: [212, 166] };
const restRight: ArmPose = { elbow: [306, 146], hand: [268, 166] };

/** Each pose shows only what the patient complains about on arrival. */
export const poses = {
  rest: { left: restLeft, right: restRight },
  slumped: {
    left: { elbow: [172, 150], hand: [190, 176] },
    right: { elbow: [308, 150], hand: [290, 176] },
    headDrop: 7,
  },
  holdingBelly: {
    left: { elbow: [172, 142], hand: [232, 142] },
    right: { elbow: [308, 144], hand: [252, 149] },
    sway: { arm: 'both', by: [4, 2], duration: 1100 },
    headDrop: 3,
  },
  handOnChest: {
    left: { elbow: [174, 148], hand: [246, 122] },
    right: restRight,
    sway: { arm: 'left', by: [3, 3], duration: 1300 },
    headDrop: 2,
  },
  leaningOnKnees: {
    left: { elbow: [164, 142], hand: [192, 172] },
    right: { elbow: [316, 142], hand: [288, 172] },
    headDrop: 4,
  },
  trembling: { left: restLeft, right: restRight, sway: { arm: 'both', by: [2.5, 1], duration: 70 } },
  holdingWrist: {
    left: { elbow: [174, 150], hand: [236, 154] },
    right: { elbow: [304, 148], hand: [244, 144] },
    sway: { arm: 'both', by: [0, 1.5], duration: 900 },
    headDrop: 3,
  },
  rubbingHands: {
    left: { elbow: [174, 148], hand: [234, 160] },
    right: { elbow: [306, 148], hand: [248, 157] },
    sway: { arm: 'left', by: [7, 0], duration: 700 },
  },
  fanning: {
    left: { elbow: [170, 128], hand: [188, 78] },
    right: restRight,
    sway: { arm: 'left', by: [12, 4], duration: 210 },
    dizzy: true,
  },
  scratching: {
    left: { elbow: [190, 150], hand: [286, 124] },
    right: restRight,
    sway: { arm: 'left', by: [2, 9], duration: 150 },
  },
  handOnEar: {
    left: { elbow: [168, 126], hand: [211, 54] },
    right: restRight,
    sway: { arm: 'left', by: [1.5, 2], duration: 1200 },
    headDrop: 2,
  },
  handOnForehead: {
    left: { elbow: [170, 122], hand: [226, 30] },
    right: restRight,
    sway: { arm: 'left', by: [5, 0], duration: 900 },
    headDrop: 5,
  },
  /** As `handOnForehead`, for a patient who also says that the head is not clear. */
  dazed: {
    left: { elbow: [170, 122], hand: [226, 30] },
    right: restRight,
    headDrop: 6,
    dizzy: true,
  },
  shieldingEyes: {
    left: { elbow: [170, 124], hand: [226, 46] },
    right: { elbow: [310, 124], hand: [254, 46] },
    sway: { arm: 'both', by: [0, 1.5], duration: 1500 },
    headDrop: 7,
  },
  coveringRightEye: {
    left: { elbow: [168, 126], hand: [226, 52] },
    right: restRight,
    sway: { arm: 'left', by: [1.5, 1.5], duration: 500 },
    headDrop: 4,
  },
  handOnThroat: {
    left: { elbow: [172, 138], hand: [237, 88] },
    right: restRight,
    sway: { arm: 'left', by: [3, 3], duration: 1300 },
    headDrop: 2,
  },
  coughing: {
    left: { elbow: [170, 136], hand: [238, 76] },
    right: restRight,
    cough: true,
    headDrop: 2,
  },
  tissueAtNose: {
    left: { elbow: [170, 134], hand: [238, 72] },
    right: restRight,
    headDrop: 5,
  },
  /** A hurt hand held up, away from everything. */
  shakingHand: {
    left: { elbow: [176, 150], hand: [212, 112] },
    right: restRight,
    sway: { arm: 'left', by: [7, 2], duration: 190 },
    headDrop: 3,
  },
  showingForearm: {
    left: { elbow: [176, 148], hand: [244, 152] },
    right: { elbow: [306, 148], hand: [284, 168] },
    headDrop: 2,
  },
  holdingShoulder: {
    left: { elbow: [178, 150], hand: [226, 162] },
    right: { elbow: [302, 146], hand: [204, 124] },
    sway: { arm: 'right', by: [1, 1.5], duration: 900 },
    headDrop: 4,
  },
  inSling: {
    left: { elbow: [182, 148], hand: [240, 138] },
    right: restRight,
  },
  handOnBack: {
    left: restLeft,
    right: { elbow: [334, 138], hand: [290, 150] },
    behind: 'right',
    sway: { arm: 'right', by: [0, 5], duration: 1000 },
    headDrop: 4,
  },
  /** With `legUp`, like the next ones. */
  rubbingThigh: {
    left: restLeft,
    right: { elbow: [326, 104], hand: [304, 146] },
    sway: { arm: 'right', by: [14, -7], duration: 700 },
    headDrop: 4,
  },
  handOnKnee: {
    left: restLeft,
    right: { elbow: [338, 104], hand: [326, 132] },
    sway: { arm: 'right', by: [4, 0], duration: 900 },
    headDrop: 3,
  },
  handOnShin: {
    left: restLeft,
    right: { elbow: [330, 110], hand: [350, 134] },
    sway: { arm: 'right', by: [5, 0], duration: 900 },
    headDrop: 3,
  },
  scratchingFoot: {
    left: restLeft,
    right: { elbow: [332, 112], hand: [366, 126] },
    sway: { arm: 'right', by: [3, 6], duration: 160 },
    headDrop: 3,
  },
} as const satisfies Record<string, Pose>;

export type PoseId = keyof typeof poses;

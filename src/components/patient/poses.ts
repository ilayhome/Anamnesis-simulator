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
    left: { elbow: [172, 146], hand: [230, 156] },
    right: { elbow: [308, 146], hand: [254, 150] },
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
  },
  scratching: {
    left: { elbow: [190, 150], hand: [286, 124] },
    right: restRight,
    sway: { arm: 'left', by: [2, 9], duration: 150 },
  },
} as const satisfies Record<string, Pose>;

export type PoseId = keyof typeof poses;

import { problems } from '@/data/parade/problems';
import { problemLooks } from '@/presentation/patientAppearance';

test('every problem has a look of its own, and no look belongs to a missing problem', () => {
  expect(Object.keys(problemLooks).sort()).toEqual(problems.map(({ id }) => id).sort());
});

test('the picture shows something of the complaint, so nobody just sits there', () => {
  for (const [id, { pose, faceSign }] of Object.entries(problemLooks)) {
    expect([id, pose.stable !== 'rest' || faceSign !== undefined]).toEqual([id, true]);
  }
});

test('a raised leg and a hand on it always go together', () => {
  for (const [id, { pose, legUp, injuredLimb }] of Object.entries(problemLooks)) {
    const onLeg = ['rubbingThigh', 'handOnKnee', 'handOnShin', 'scratchingFoot'].includes(pose.stable);
    expect([id, legUp !== undefined, injuredLimb === 'leg']).toEqual([id, onLeg, onLeg]);
  }
});

test('problems that start with the same story look the same', () => {
  expect(problemLooks.darkUrine).toEqual(problemLooks.legs);
  expect(problemLooks.twisted).toEqual(problemLooks.ankle);
  expect(problemLooks.ankleAgain).toEqual(problemLooks.ankle);
  expect(problemLooks.backAgain).toEqual(problemLooks.back);
});

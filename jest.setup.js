/* Native modules that do not exist under Jest. */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/services/feedback', () => ({
  prepareAudio: jest.fn(),
  playSound: jest.fn(),
  stopSound: jest.fn(),
  vibrate: jest.fn(),
}));

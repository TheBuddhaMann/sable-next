import { expect, test } from 'vitest';

import { screenShareSourceTypes, screenShareStreams } from './screen-share';

const source = { id: 'screen:0:0', name: 'Screen 1' };

test.each(['10.0.20348', '10.0.22631', '10.0.26100'])(
  'excludes Chromium audio from Windows %s loopback',
  (release) => {
    expect(screenShareStreams(source, true, 'win32', release)).toEqual({
      video: source,
      audio: 'loopbackWithoutChrome',
    });
  }
);

test('uses standard loopback on older Windows builds', () => {
  expect(screenShareStreams(source, true, 'win32', '10.0.19045')).toEqual({
    video: source,
    audio: 'loopback',
  });
});

test('does not capture audio when it was not requested', () => {
  expect(screenShareStreams(source, false, 'win32', '10.0.26100')).toEqual({ video: source });
});

test.each(['22.6.0', '23.1.0', 'unknown'])('keeps video only on Darwin %s', (release) => {
  expect(screenShareStreams(source, true, 'darwin', release)).toEqual({ video: source });
  expect(screenShareSourceTypes(true, 'darwin', release)).toEqual(['screen', 'window']);
});

test.each(['23.2.0', '23.6.0', '26.3.0'])(
  'only grants macOS loopback for an explicitly requested display on Darwin %s',
  (release) => {
    const window = { id: 'window:42:0', name: 'Browser' };
    expect(screenShareSourceTypes(true, 'darwin', release)).toEqual(['screen']);
    expect(screenShareStreams(source, true, 'darwin', release)).toEqual({
      video: source,
      audio: 'loopback',
    });
    expect(screenShareStreams(window, true, 'darwin', release)).toEqual({ video: window });
    expect(screenShareSourceTypes(false, 'darwin', release)).toEqual(['screen', 'window']);
    expect(screenShareStreams(source, false, 'darwin', release)).toEqual({ video: source });
  }
);

test.each(['linux', 'win32'] as const)('keeps the normal picker on %s', (platform) => {
  expect(screenShareSourceTypes(true, platform, '26.3.0')).toEqual(['screen', 'window']);
});

test('leaves Linux audio capture unchanged', () => {
  expect(screenShareStreams(source, true, 'linux', '10.0.26100')).toEqual({ video: source });
});

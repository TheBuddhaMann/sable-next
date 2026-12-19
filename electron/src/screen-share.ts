import type { DesktopCapturerSource, Streams } from 'electron';
import { release } from 'node:os';

// Core Audio process taps require macOS 14.2 (Darwin 23.2).
export function supportsMacScreenAudio(osRelease: string): boolean {
  const [major, minor] = osRelease.split('.').map(Number);
  return major > 23 || (major === 23 && minor >= 2);
}

export function screenShareSourceTypes(
  audioRequested: boolean,
  platform: NodeJS.Platform = process.platform,
  osRelease: string = release()
): Array<'screen' | 'window'> {
  // System sound is broader than a single window. Only offer displays for this mode.
  return platform === 'darwin' && audioRequested && supportsMacScreenAudio(osRelease)
    ? ['screen']
    : ['screen', 'window'];
}

export function screenShareStreams(
  source: Pick<DesktopCapturerSource, 'id' | 'name'>,
  audioRequested: boolean,
  platform: NodeJS.Platform = process.platform,
  osRelease: string = release()
): Streams {
  const streams: Streams = { video: source };
  if (
    platform === 'darwin' &&
    audioRequested &&
    source.id.startsWith('screen:') &&
    supportsMacScreenAudio(osRelease)
  ) {
    // Electron maps loopback + restrictOwnAudio to a tap excluding its audio service.
    streams.audio = 'loopback';
  }
  if (audioRequested && platform === 'win32') {
    // @ts-expect-error Electron supports loopbackWithoutChrome but does not type it.
    streams.audio =
      Number(osRelease.split('.').pop()) >= 20348 ? 'loopbackWithoutChrome' : 'loopback';
    console.info('[sable screen share] Windows audio', osRelease, streams.audio);
  }
  return streams;
}

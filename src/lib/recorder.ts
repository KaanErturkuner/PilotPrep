/**
 * Voice practice recorder (A4-05). Audio is kept in memory only and dropped when the
 * screen is left (AK-12). Denied or unsupported microphones never break the flow:
 * the caller falls back to written mode (AC-CR-3).
 */
export interface RecorderLike {
  start(): void;
  stop(): void;
  ondataavailable: ((event: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
}

export interface RecorderDeps {
  requestStream(): Promise<MediaStream>;
  createRecorder(stream: MediaStream): RecorderLike;
  now(): number;
}

export type RecorderStatus = 'idle' | 'recording' | 'denied' | 'unsupported' | 'error';

export interface Recording {
  blob: Blob;
  seconds: number;
}

export interface VoiceRecorder {
  status(): RecorderStatus;
  start(): Promise<RecorderStatus>;
  stop(): Promise<Recording | null>;
  /** Stops and discards any audio (leaving the screen). */
  discard(): void;
}

export function createVoiceRecorder(deps: RecorderDeps): VoiceRecorder {
  let state: RecorderStatus = 'idle';
  let recorder: RecorderLike | null = null;
  let stream: MediaStream | null = null;
  let chunks: Blob[] = [];
  let startedAt = 0;

  const releaseStream = () => {
    stream?.getTracks().forEach((t) => {
      t.stop();
    });
    stream = null;
  };

  return {
    status: () => state,
    async start() {
      if (state === 'recording') return state;
      try {
        stream = await deps.requestStream();
      } catch (err) {
        const name = (err as { name?: string }).name;
        state = name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error';
        return state;
      }
      chunks = [];
      recorder = deps.createRecorder(stream);
      recorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };
      recorder.start();
      startedAt = deps.now();
      state = 'recording';
      return state;
    },
    stop() {
      const active = recorder;
      if (!active || state !== 'recording') return Promise.resolve(null);
      return new Promise<Recording>((resolve) => {
        active.onstop = () => {
          const seconds = Math.round((deps.now() - startedAt) / 1000);
          const blob = new Blob(chunks, { type: 'audio/webm' });
          chunks = [];
          releaseStream();
          recorder = null;
          state = 'idle';
          resolve({ blob, seconds });
        };
        active.stop();
      });
    },
    discard() {
      try {
        recorder?.stop();
      } catch {
        /* already stopped */
      }
      chunks = [];
      recorder = null;
      releaseStream();
      state = 'idle';
    },
  };
}

/** Browser implementation. Returns 'unsupported' through the status when MediaRecorder is missing. */
export function browserRecorderDeps(): RecorderDeps | null {
  const media = (globalThis.navigator as Partial<Navigator> | undefined)?.mediaDevices;
  if (typeof MediaRecorder === 'undefined' || !media) return null;
  return {
    requestStream: () => media.getUserMedia({ audio: true }),
    createRecorder: (stream) => new MediaRecorder(stream) as unknown as RecorderLike,
    now: () => Date.now(),
  };
}

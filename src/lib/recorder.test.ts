import { describe, expect, it } from 'vitest';
import { createVoiceRecorder, type RecorderLike } from './recorder';

function fakeStream() {
  let stopped = 0;
  const stream = {
    getTracks: () => [{ stop: () => (stopped += 1) }],
  } as unknown as MediaStream;
  return { stream, stoppedCount: () => stopped };
}

function fakeRecorder(): RecorderLike & { emit(): void } {
  const rec: RecorderLike & { emit(): void } = {
    ondataavailable: null,
    onstop: null,
    start() {},
    stop() {
      rec.onstop?.();
    },
    emit() {
      rec.ondataavailable?.({ data: new Blob(['x']) });
    },
  };
  return rec;
}

describe('createVoiceRecorder', () => {
  it('reports denied when the microphone is refused and keeps the flow open', async () => {
    const r = createVoiceRecorder({
      requestStream: () => Promise.reject(Object.assign(new Error('no'), { name: 'NotAllowedError' })),
      createRecorder: () => fakeRecorder(),
      now: () => 0,
    });
    expect(await r.start()).toBe('denied');
    expect(r.status()).toBe('denied');
  });

  it('records, returns the blob with seconds, and releases the stream', async () => {
    let t = 1000;
    const { stream, stoppedCount } = fakeStream();
    const rec = fakeRecorder();
    const r = createVoiceRecorder({
      requestStream: () => Promise.resolve(stream),
      createRecorder: () => rec,
      now: () => t,
    });
    expect(await r.start()).toBe('recording');
    rec.emit();
    t += 42_000;
    const result = await r.stop();
    expect(result?.seconds).toBe(42);
    expect(result?.blob.size).toBe(1);
    expect(stoppedCount()).toBe(1);
    expect(r.status()).toBe('idle');
  });

  it('discard drops audio and releases the stream without a result', async () => {
    const { stream, stoppedCount } = fakeStream();
    const r = createVoiceRecorder({
      requestStream: () => Promise.resolve(stream),
      createRecorder: () => fakeRecorder(),
      now: () => 0,
    });
    await r.start();
    r.discard();
    expect(stoppedCount()).toBe(1);
    expect(r.status()).toBe('idle');
    expect(await r.stop()).toBeNull();
  });
});

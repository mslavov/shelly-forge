import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { expect, test } from 'vitest';
import { timeoutSignal } from '../../src/core/abort.js';

setFlagsFromString('--expose-gc');
const gc = runInNewContext('gc') as () => void;

function combined(ms: number): AbortSignal {
    return AbortSignal.any([timeoutSignal(ms), new AbortController().signal]);
}

test('a timeout combined with AbortSignal.any still fires after garbage collection', async () => {
    const signal = combined(100);
    const aborted = new Promise<unknown>(resolve => signal.addEventListener('abort', () => resolve(signal.reason)));
    for (let i = 0; i < 5; i++) {
        gc();
        await new Promise(resolve => setTimeout(resolve, 30));
    }
    const reason = await Promise.race([aborted, new Promise(resolve => setTimeout(resolve, 2000, 'not aborted'))]);
    expect(reason).toMatchObject({ name: 'TimeoutError' });
});

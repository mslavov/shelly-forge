// Node 22.12 can garbage-collect an AbortSignal.timeout() reachable only through AbortSignal.any(),
// so the timeout never fires. A pending timer keeps this controller alive until it aborts.
export function timeoutSignal(ms: number): AbortSignal {
    const controller = new AbortController();
    setTimeout(() => controller.abort(new DOMException('The operation was aborted due to timeout', 'TimeoutError')), ms).unref();
    return controller.signal;
}

/** Hands a route from a message over to the Trace tool. */
export interface TraceRequest {
  hopBytes: 1 | 2;
  /** Repeater hash prefixes in the order the trace visits them */
  hops: string[];
}

export const TRACE_MAX_HOPS = 32;

let pending: TraceRequest | null = null;
const listeners = new Set<() => void>();

/**
 * Out and back: from the repeater nearest to us towards the sender and the same
 * way back. A trace cannot use 3-byte hashes, so those are shortened to 2.
 */
export function traceRouteFor(prefixes: string[]): TraceRequest | null {
  if (prefixes.length === 0) return null;
  const hopBytes = prefixes[0].length === 2 ? 1 : 2;
  const toSender = prefixes.map((p) => p.slice(0, hopBytes * 2).toLowerCase()).reverse();
  const hops = [...toSender, ...toSender.slice(0, -1).reverse()];
  return hops.length <= TRACE_MAX_HOPS ? { hopBytes, hops } : null;
}

export function requestTrace(request: TraceRequest) {
  pending = request;
  listeners.forEach((listener) => listener());
}

export function takeTraceRequest(): TraceRequest | null {
  const request = pending;
  pending = null;
  return request;
}

export function subscribeTraceRequest(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

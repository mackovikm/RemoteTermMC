import { describe, expect, it } from 'vitest';

import { traceRouteFor } from '../utils/traceRequest';

describe('traceRouteFor', () => {
  it('goes from the nearest repeater towards the sender and back', () => {
    expect(traceRouteFor(['A1', 'B2', 'C3'])).toEqual({
      hopBytes: 1,
      hops: ['c3', 'b2', 'a1', 'b2', 'c3'],
    });
    expect(traceRouteFor(['a1b2'])).toEqual({ hopBytes: 2, hops: ['a1b2'] });
  });

  it('shortens 3-byte hashes and refuses routes that are too long', () => {
    expect(traceRouteFor(['a1b2c3'])).toEqual({ hopBytes: 2, hops: ['a1b2'] });
    expect(traceRouteFor([])).toBeNull();
    expect(traceRouteFor(Array(17).fill('aa'))).toBeNull();
    expect(traceRouteFor(Array(16).fill('aa'))?.hops).toHaveLength(31);
  });
});

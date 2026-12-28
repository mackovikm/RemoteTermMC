import { describe, expect, it } from 'vitest';

import { repeaterMapLink } from '../utils/repeaterMapLink';

const node = { public_key: 'abcd', lat: 50.1, lon: 14.5 };
const czech = 'https://analyzer.meshcore.cz/#/map?node=abcd&lat=50.1&lon=14.5&zoom=14';
const world = 'https://map.meshcore.io/?lat=50.1&lon=14.5&zoom=14';

describe('repeaterMapLink', () => {
  it('follows the selected source', () => {
    expect(repeaterMapLink('cz', '', node)).toBe(czech);
    expect(repeaterMapLink(undefined, '', node)).toBe(czech);
    expect(repeaterMapLink('map', '', node)).toBe(world);
    expect(repeaterMapLink('map-cz', '', node)).toBe(world);
  });

  it('uses the map of a custom analyzer, otherwise the public map', () => {
    expect(repeaterMapLink('custom', 'http://10.0.0.5:3000/api/nodes?role=repeater', node)).toBe(
      'http://10.0.0.5:3000/#/map?node=abcd&lat=50.1&lon=14.5&zoom=14'
    );
    expect(repeaterMapLink('custom', 'https://example.org/list.json', node)).toBe(world);
  });
});

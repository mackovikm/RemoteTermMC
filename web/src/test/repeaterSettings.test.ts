import { describe, expect, it } from 'vitest';

import { SETTING_FIELDS, checkRadio, isErrorReply } from '../utils/repeaterSettings';

const check = (key: string, value: string) => SETTING_FIELDS.find((f) => f.key === key)!.check(value);

describe('repeater settings', () => {
  it('accepts values in range, with a decimal comma too', () => {
    expect(check('lat', '49,6690559')).toBe('49.6690559');
    expect(check('advert.interval', '0')).toBe('0');
    expect(check('flood.advert.interval', '47')).toBe('47');
    expect(check('flood.max', '65')).toBeNull();
    expect(check('tx', '2.5')).toBeNull();
    expect(check('name', '   ')).toBeNull();
  });

  it('checks the radio parameters', () => {
    expect(checkRadio('869,4320068', '62,5', '7', '5')).toBe('869.4320068,62.5,7,5');
    expect(checkRadio('869.4', '60', '7', '5')).toBeNull();
    expect(checkRadio('869.4', '62.5', '13', '5')).toBeNull();
  });

  it('recognises an error reply', () => {
    expect(isErrorReply('Error: bad value')).toBe(true);
    expect(isErrorReply('OK')).toBe(false);
  });
});

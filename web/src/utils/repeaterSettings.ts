/** Editable repeater settings: CLI commands and input checks (same as in the MeshCore web console). */
export interface SettingField {
  key: string;
  label: string;
  get: string;
  set: (value: string) => string;
  /** Returns the value to send, or null when the input is not acceptable */
  check: (value: string) => string | null;
  hint: string;
  options?: string[];
}

const number = (value: string) => {
  const text = value.trim().replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : null;
};

const range = (min: number, max: number, integer: boolean, off = false) => (value: string) => {
  const n = number(value);
  if (n === null || (integer && !Number.isInteger(n))) return null;
  return (off && n === 0) || (n >= min && n <= max) ? String(n) : null;
};

export const SETTING_FIELDS: SettingField[] = [
  {
    key: 'name',
    label: 'Node name',
    get: 'get name',
    set: (v) => `set name ${v}`,
    check: (v) => (v.trim() && new TextEncoder().encode(v.trim()).length <= 31 ? v.trim() : null),
    hint: '1–31 bytes',
  },
  { key: 'lat', label: 'Latitude', get: 'get lat', set: (v) => `set lat ${v}`, check: range(-90, 90, false), hint: '-90 … 90' },
  { key: 'lon', label: 'Longitude', get: 'get lon', set: (v) => `set lon ${v}`, check: range(-180, 180, false), hint: '-180 … 180' },
  { key: 'tx', label: 'TX power (dBm)', get: 'get tx', set: (v) => `set tx ${v}`, check: range(-9, 30, true), hint: '-9 … 30' },
  {
    key: 'repeat',
    label: 'Packet repeating',
    get: 'get repeat',
    set: (v) => `set repeat ${v}`,
    check: (v) => (v === 'on' || v === 'off' ? v : null),
    hint: 'on / off',
    options: ['on', 'off'],
  },
  {
    key: 'advert.interval',
    label: 'Zero-hop advert (min)',
    get: 'get advert.interval',
    set: (v) => `set advert.interval ${v}`,
    check: range(60, 240, true, true),
    hint: '0, 60 … 240',
  },
  {
    key: 'flood.advert.interval',
    label: 'Flood advert (hours)',
    get: 'get flood.advert.interval',
    set: (v) => `set flood.advert.interval ${v}`,
    check: range(3, 168, true, true),
    hint: '0, 3 … 168',
  },
  { key: 'flood.max', label: 'Max. flood hops', get: 'get flood.max', set: (v) => `set flood.max ${v}`, check: range(0, 64, true), hint: '0 … 64' },
];

export const INFO_FIELDS = [
  { key: 'ver', label: 'Firmware', get: 'ver' },
  { key: 'board', label: 'Hardware', get: 'board' },
  { key: 'role', label: 'Role', get: 'get role' },
  { key: 'public.key', label: 'Public key', get: 'get public.key' },
  { key: 'clock', label: 'Device time (UTC)', get: 'clock' },
];

const BANDWIDTHS = [7.8, 10.4, 15.6, 20.8, 31.25, 41.7, 62.5, 125, 250, 500];

/** "freq,bw,sf,cr" of `set radio`, or null when out of range. */
export function checkRadio(freq: string, bw: string, sf: string, cr: string): string | null {
  const values = [freq, bw, sf, cr].map(number);
  if (values.some((v) => v === null)) return null;
  const [f, b, s, c] = values as number[];
  const ok =
    f >= 137 && f <= 1020 && BANDWIDTHS.includes(b) && Number.isInteger(s) && s >= 5 && s <= 12 && Number.isInteger(c) && c >= 5 && c <= 8;
  return ok ? `${f},${b},${s},${c}` : null;
}

export const isErrorReply = (reply: string) => /^(err|\?\?|unknown)/i.test(reply.trim());

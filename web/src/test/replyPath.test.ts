// Text odpovědi se řídí jazykem rozhraní; testy očekávají češtinu
vi.hoisted(() => localStorage.setItem('remoteterm-language', 'cs'));

import { describe, expect, it, vi } from 'vitest';
import { resetRepeaterCache } from '../utils/webRepeaters';
import { buildPathText, REPLY_PATH_MAX_BYTES } from '../utils/replyPath';
import type { Contact } from '../types';

const repeater = (key: string, name: string) =>
  ({ public_key: key.padEnd(64, '0'), name, type: 2 }) as Contact;
const path = (hex: string, n: number) => ({ path: hex, path_len: n, received_at: 0 });

describe('buildPathText', () => {
  it('pojmenuje známé repeatery a neznámé nechá jako hex', () => {
    const r = buildPathText(path('6816aabb', 2), 'EB78Czech', [repeater('aabb', 'Belky')]);
    expect(r).toEqual({
      via: 'via (neznámý 6816) > Belky',
      reply: '@[EB78Czech] 2 hopy: 6816 > Belky',
    });
  });

  it('přímý příjem nemá cestu', () => {
    expect(buildPathText(path('', 0), 'A', [])).toBeNull();
    expect(buildPathText(undefined, 'A', [])).toBeNull();
  });

  it('zkrátí odpověď na limit v bajtech', () => {
    const contacts = [repeater('aabb', 'Žluťoučký kůň 🗼')];
    const r = buildPathText(path('aabb'.repeat(9), 9), 'Příliš', contacts)!;
    expect(new TextEncoder().encode(r.reply).length).toBeLessThanOrEqual(REPLY_PATH_MAX_BYTES);
    expect(r.reply.startsWith('@[Příliš] 9 hopů: ')).toBe(true);
    expect(r.reply.endsWith('…')).toBe(true);
  });
});

describe('repeatery z importu a mapy', () => {
  it('dohledá neznámý hash a do odpovědi dá jméno bez označení', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        matches: {
          cc11: [
            { public_key: 'cc11'.padEnd(64, '0'), name: 'Jested', lat: 0, lon: 0, source: 'web' },
          ],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    resetRepeaterCache();
    expect(buildPathText(path('cc11', 1), 'A', [])!.reply).toBe('@[A] 1 hop: cc11');
    await vi.waitFor(() =>
      expect(buildPathText(path('cc11', 1), 'A', [])).toEqual({
        via: 'via Jested (web)',
        reply: '@[A] 1 hop: Jested',
      })
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

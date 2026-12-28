/**
 * Repeatery, které nejsou v kontaktech rádia: z importovaného souboru nebo z mapy MeshCore.
 * Neznámé hashe z cest se dávkově posílají serveru; po odpovědi se obrazovka překreslí.
 */
import { useSyncExternalStore } from 'react';
import type { Contact } from '../types';
import { analyzerBase, DEFAULT_ANALYZER } from './repeaterMapLink';

export interface KnownRepeater {
  public_key: string;
  name: string;
  lat: number;
  lon: number;
  source: 'file' | 'web';
}

/** Náhradní "kontakt" pro zobrazení cesty. plainName je jméno bez označení zdroje. */
export type ResolvedContact = Contact & { plainName?: string };

const cache = new Map<string, ResolvedContact[]>();
const queue = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
let generation = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

function changed() {
  version += 1;
  listeners.forEach((l) => l());
}

export function toContact(r: KnownRepeater): ResolvedContact {
  return {
    public_key: r.public_key,
    name: `${r.name} ${r.source === 'file' ? '(import)' : '(web)'}`,
    plainName: r.name,
    type: 2,
    lat: r.lat || null,
    lon: r.lon || null,
    last_seen: null,
    last_advert: null,
  } as ResolvedContact;
}

async function flush() {
  timer = null;
  const prefixes = [...queue].slice(0, 200);
  prefixes.forEach((p) => queue.delete(p));
  const started = generation;
  try {
    const res = await fetch('./api/web-repeaters/resolve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes }),
    });
    if (!res.ok) return;
    const { matches } = (await res.json()) as { matches: Record<string, KnownRepeater[]> };
    // Seznam se mezitím změnil (import/stažení): starou odpověď zahodit
    if (started !== generation) return;
    for (const [prefix, list] of Object.entries(matches)) cache.set(prefix, list.map(toContact));
    changed();
  } catch {
    // Bez serveru zůstanou hashe neznámé
  }
  if (queue.size > 0) schedule();
}

function schedule() {
  timer ??= setTimeout(flush, 100);
}

/** Vrací, co už je známo; neznámý hash zařadí k dohledání. */
export function lookupRepeater(prefix: string): ResolvedContact[] {
  const key = prefix.toLowerCase();
  const hit = cache.get(key);
  if (hit) return hit;
  cache.set(key, []);
  queue.add(key);
  schedule();
  return [];
}

/** Po importu nebo stažení seznamu dohledat vše znovu. */
export function resetRepeaterCache() {
  generation += 1;
  analyzer = null;
  cache.clear();
  queue.clear();
  changed();
}

export function useRepeaterVersion(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => version
  );
}

let analyzer: string | null = null;
let analyzerLoading = false;

async function loadAnalyzer() {
  analyzerLoading = true;
  const started = generation;
  let base = DEFAULT_ANALYZER;
  try {
    const res = await fetch('./api/web-repeaters');
    if (res.ok) {
      const status = (await res.json()) as { source?: string; custom_url?: string };
      base = analyzerBase(status.source, status.custom_url) ?? DEFAULT_ANALYZER;
    }
  } catch {
    // Without the server the default analyzer is used
  }
  analyzerLoading = false;
  if (started === generation) analyzer = base;
  changed();
}

/** Analyzer of the source selected in settings; the Czech one when the source is a map. */
export function useAnalyzerBase(): string {
  useRepeaterVersion();
  if (analyzer === null && !analyzerLoading) void loadAnalyzer();
  return analyzer ?? DEFAULT_ANALYZER;
}

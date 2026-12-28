import { cs } from './cs';

export type Language = 'en' | 'cs';
export const LANGUAGES: { id: Language; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'cs', name: 'Čeština' },
];
const DICTIONARIES: Record<Language, Record<string, string>> = { en: {}, cs };
const KEY = 'remoteterm-language';

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'cs') return saved;
  } catch {
    // úložiště nemusí být dostupné
  }
  return typeof navigator !== 'undefined' && /^(cs|sk)/i.test(navigator.language) ? 'cs' : 'en';
}

export const language: Language = initialLanguage();
if (typeof document !== 'undefined') document.documentElement.lang = language;

/** Jazyk platí pro celou aplikaci, po změně se stránka načte znovu. */
export function setLanguage(next: Language) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    return;
  }
  window.location.reload();
}

/**
 * Přeloží anglický text (ten je zároveň klíčem). Chybějící překlad vrátí anglicky.
 * Proměnné se zapisují jako {name}; překlad je nemusí použít všechny.
 */
export function tr(text: string, vars?: Record<string, unknown>): string {
  const translated = DICTIONARIES[language][text] ?? text;
  if (!vars) return translated;
  return translated.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name] ?? '') : match
  );
}

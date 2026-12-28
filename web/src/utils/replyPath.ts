import { tr, language } from '../i18n';
import type { ResolvedContact } from './webRepeaters';
import type { Contact, MessagePath } from '../types';
import { findContactsByPrefix, parsePathHops } from './pathUtils';

/** Nejdelší text odpovědi v bajtech UTF-8 (stejný limit jako MeshCore Web konzole). */
export const REPLY_PATH_MAX_BYTES = 133;

export interface PathText {
  /** Řádek pod zprávou: "via A > B > C" */
  via: string;
  /** Připravená odpověď: "@[odesílatel] 3 hopy: A > B > C" */
  reply: string;
}

const hopWord = (n: number) => {
  if (language === 'en') return n === 1 ? 'hop' : 'hops';
  return n === 1 ? 'hop' : n < 5 ? 'hopy' : 'hopů';
};

function truncateUtf8(text: string, maxBytes: number): string {
  const encoder = new TextEncoder();
  if (encoder.encode(text).length <= maxBytes) return text;
  const limit = maxBytes - encoder.encode('…').length;
  let out = '';
  let used = 0;
  // Po znacích (code points), aby se nerozdělila diakritika ani emoji
  for (const ch of text) {
    used += encoder.encode(ch).length;
    if (used > limit) break;
    out += ch;
  }
  return `${out.trimEnd()}…`;
}

/** Vrací null, když zpráva nemá známou cestu přes repeatery (přímý příjem). */
export function buildPathText(
  path: MessagePath | undefined,
  sender: string,
  contacts: Contact[]
): PathText | null {
  const hops = parsePathHops(path?.path, path?.path_len);
  if (hops.length === 0) return null;

  const named = hops.map((prefix) => {
    const matches = findContactsByPrefix(prefix, contacts, true);
    const hex = prefix.toLowerCase();
    if (matches.length === 1) {
      const { name, plainName } = matches[0] as ResolvedContact;
      // Do odpovědi jméno bez "(web)", ať se šetří bajty
      return { via: name || hex, reply: plainName || name || hex };
    }
    // Nejednoznačný nebo neznámý hash: nehádat, poslat hex
    return {
      via: matches.length > 1 ? tr('({count} matches {hex})', { count: matches.length, hex }) : tr('(unknown {hex})', { hex }),
      reply: hex,
    };
  });

  return {
    via: `via ${named.map((h) => h.via).join(' > ')}`,
    reply: truncateUtf8(
      `@[${sender}] ${hops.length} ${hopWord(hops.length)}: ${named.map((h) => h.reply).join(' > ')}`,
      REPLY_PATH_MAX_BYTES
    ),
  };
}

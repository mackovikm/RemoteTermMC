import { language } from '../i18n';
import { ROWS } from './cliCatalogData';

export interface CliEntry {
  group: string;
  variants: string[];
  summary: string;
  serialOnly: boolean;
  danger: boolean;
}

export function cliCatalog(): CliEntry[] {
  const en = language === 'en';
  return ROWS.map(([groupCs, groupEn, variants, cs, summaryEn, flags = '']) => ({
    group: en ? groupEn : groupCs,
    variants: variants.split(' / '),
    summary: en ? summaryEn : cs,
    serialOnly: flags.includes('S'),
    danger: flags.includes('D'),
  }));
}

/** The words of a variant that are typed literally (without <parameters>). */
export function literalWords(variant: string): string[] {
  const words: string[] = [];
  for (const word of variant.split(/\s+/).filter(Boolean)) {
    if (word.startsWith('<') || word.startsWith('[')) break;
    words.push(word);
  }
  return words;
}

const DANGEROUS = /^(erase|reboot|poweroff|shutdown|clkreboot|start\s+ota|set\s+prv\.key|password)\b/i;

export function isDangerousCommand(command: string): boolean {
  return DANGEROUS.test(command.trim());
}

/** Help text for "something ?"; an empty query lists the groups. */
export function cliHelp(query: string): string {
  const entries = cliCatalog();
  const typed = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (typed.length === 0) {
    const groups = [...new Set(entries.map((e) => e.group))];
    return groups.map((g) => `${g} ?`).join('\n');
  }
  let found = entries.flatMap((entry) => {
    const variants = entry.variants.filter((v) => {
      const words = literalWords(v);
      return typed.slice(0, words.length).every((t, i) => words[i].toLowerCase().startsWith(t));
    });
    return variants.length ? [{ entry, variants }] : [];
  });
  if (found.length === 0) {
    const joined = typed.join(' ');
    found = entries
      .filter((e) => e.group.toLowerCase().startsWith(joined))
      .map((entry) => ({ entry, variants: entry.variants }));
  }
  return found
    .map(({ entry, variants }) => {
      const flags = `${entry.serialOnly ? ' [serial]' : ''}${entry.danger ? ' [!]' : ''}`;
      return `${variants.join('   |   ')}${flags}\n    ${entry.summary}`;
    })
    .join('\n');
}

/** Tab completion: the longest common start of all commands beginning with the input. */
export function completeCommand(input: string): string {
  const typed = input.toLowerCase();
  const all = [
    ...new Set(cliCatalog().flatMap((e) => e.variants.map((v) => literalWords(v).join(' ')))),
  ];
  const found = all.filter((c) => c.toLowerCase().startsWith(typed));
  if (found.length === 0) return input;
  if (found.length === 1) return `${found[0]} `;
  let common = found[0];
  for (const c of found) {
    while (!c.toLowerCase().startsWith(common.toLowerCase())) common = common.slice(0, -1);
  }
  return common.length > input.length ? common : input;
}

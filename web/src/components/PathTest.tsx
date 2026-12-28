import { useState } from 'react';
import { tr } from '../i18n';
import type { Contact, RadioTraceHopRequest, RadioTraceResponse } from '../types';
import { findContactsByPrefix } from '../utils/pathUtils';
import { useRepeaterVersion, type ResolvedContact } from '../utils/webRepeaters';
import { Button } from './ui/button';
import { Input } from './ui/input';

type HopBytes = 1 | 2 | 4;

const selectClass = 'h-8 w-full min-w-0 rounded-md border border-border bg-background px-2 text-sm';

/** Custom route "a0,c0,a0" as hashes of the chosen width, or an error message. */
export function parseRoute(text: string, bytes: HopBytes): string[] | string {
  const hops = text.split(/[\s,>]+/).filter(Boolean);
  const bad = hops.find((h) => h.length !== bytes * 2 || !/^[0-9a-f]+$/i.test(h));
  if (bad) return tr('Every hash must have {count} hex characters: {hop}', { count: bytes * 2, hop: bad });
  if (hops.length === 0 || hops.length > 30) return tr('The route must have 1 to 30 hops.');
  return hops.map((h) => h.toLowerCase());
}

/**
 * Two-way link test: a trace Radio → A → neighbour → A → Radio. Every hop reports
 * the SNR it heard, so both directions of the link show up.
 */
export function PathTest({
  contacts,
  defaultFirst,
  onRunTrace,
}: {
  contacts: Contact[];
  defaultFirst?: string;
  onRunTrace: (bytes: HopBytes, hops: RadioTraceHopRequest[]) => Promise<RadioTraceResponse>;
}) {
  useRepeaterVersion();
  const repeaters = contacts
    .filter((c) => c.type === 2 && c.public_key.length === 64)
    .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
  // Preselect the open node only when it really is a repeater (not a room server)
  const [first, setFirst] = useState(
    repeaters.some((c) => c.public_key === defaultFirst) ? (defaultFirst ?? '') : ''
  );
  const [neighbour, setNeighbour] = useState('');
  const [bytes, setBytes] = useState<HopBytes>(1);
  const [custom, setCustom] = useState('');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RadioTraceResponse | null>(null);

  const label = (c: Contact) => `${c.name || c.public_key.slice(0, 12)}  ${c.public_key.slice(0, 4)}…`;
  const nameOfHash = (hash: string) => {
    const found = findContactsByPrefix(hash, contacts, true) as ResolvedContact[];
    if (found.length === 1) return found[0].name || hash;
    return found.length > 1
      ? tr('({count} matches {hex})', { count: found.length, hex: hash })
      : tr('(unknown {hex})', { hex: hash });
  };

  const run = async () => {
    setError(null);
    setResult(null);
    let hops: string[];
    if (custom.trim()) {
      const parsed = parseRoute(custom, bytes);
      if (typeof parsed === 'string') return setError(parsed);
      hops = parsed;
    } else {
      if (!first || !neighbour) return setError(tr('Choose both repeaters.'));
      if (first === neighbour) return setError(tr('The neighbour must be a different repeater.'));
      const a = first.slice(0, bytes * 2);
      hops = [a, neighbour.slice(0, bytes * 2), a];
    }
    setRunning(true);
    try {
      setResult(
        await onRunTrace(
          bytes,
          hops.map((hop_hex) => ({ hop_hex }))
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : tr('Unknown error'));
    } finally {
      setRunning(false);
    }
  };

  const select = (value: string, onChange: (v: string) => void, name: string) => (
    <label className="grid grid-cols-[9rem_1fr] items-center gap-2 text-xs text-muted-foreground">
      {name}
      <select className={selectClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {repeaters.map((c) => (
          <option key={c.public_key} value={c.public_key}>
            {label(c)}
          </option>
        ))}
      </select>
    </label>
  );

  const names = result
    ? [
        tr('My radio'),
        ...result.nodes.filter((n) => n.role !== 'local').map((n) => nameOfHash(n.observed_hash ?? '')),
        tr('My radio'),
      ]
    : [];

  return (
    <div className="space-y-2">
      {select(first, setFirst, tr('1st repeater (within reach)'))}
      {select(neighbour, setNeighbour, tr('Tested neighbour'))}
      <label className="grid grid-cols-[9rem_1fr] items-center gap-2 text-xs text-muted-foreground">
        {tr('Hash size')}
        <select
          className={selectClass}
          value={bytes}
          onChange={(e) => setBytes(Number(e.target.value) as HopBytes)}
        >
          <option value={1}>{tr('1 B (most compatible)')}</option>
          <option value={2}>2 B</option>
          <option value={4}>4 B</option>
        </select>
      </label>
      <label className="grid grid-cols-[9rem_1fr] items-center gap-2 text-xs text-muted-foreground">
        {tr('Custom route (hex, optional)')}
        <Input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="a0,c0,a0"
          className="h-8 font-mono text-sm"
        />
      </label>
      <Button type="button" size="sm" className="w-full" disabled={running} onClick={run}>
        {running ? tr('Waiting for the packet to return…') : tr('Run trace A → neighbour → A')}
      </Button>
      <div className="min-h-16 rounded-md border border-border p-2 text-xs" role="status">
        {error && <p className="text-destructive">{error}</p>}
        {result ? (
          <>
            <p className="mb-1">{tr('The trace came back, so the route works both ways.')}</p>
            <ol className="space-y-0.5 font-mono">
              {result.nodes.map((node, i) => (
                <li key={i}>
                  {i + 1}. {names[i]} → {names[i + 1]} · SNR{' '}
                  {node.snr == null ? '—' : node.snr.toFixed(2)} dB
                </li>
              ))}
            </ol>
            <p className="mt-1 text-muted-foreground">
              {tr(
                'The SNR says how well the node on the right heard the one on the left. If one direction is much weaker, check the transmitter, antenna and connector on that side.'
              )}
            </p>
          </>
        ) : (
          !error && (
            <p className="text-muted-foreground">
              {tr(
                'Run it from a place where you do not hear the neighbour directly. It sends one packet over the mesh.'
              )}
            </p>
          )
        )}
      </div>
    </div>
  );
}

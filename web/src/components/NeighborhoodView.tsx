import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { tr } from '../i18n';
import type { NeighborhoodNode } from '../types';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

const POLL_MS = 5000;

/** LoRa decodes well below zero; the colors only separate comfortable, weak and marginal links. */
function snrColor(snr: number | null): string {
  if (snr === null) return 'text-muted-foreground';
  if (snr >= 5) return 'text-success';
  return snr >= -5 ? 'text-warning' : 'text-destructive';
}

const time = (timestamp: number) => new Date(timestamp * 1000).toLocaleTimeString();

function Snr({ value, title }: { value: number | null; title?: string }) {
  return (
    <td className={cn('px-2 py-1.5 text-right tabular-nums', snrColor(value))} title={title}>
      {value === null ? '–' : `${value} dB`}
    </td>
  );
}

export function NeighborhoodView() {
  const [nodes, setNodes] = useState<NeighborhoodNode[]>([]);
  const [listening, setListening] = useState(false);
  const [replies, setReplies] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const fresh = await api.getNeighborhood();
      if (Array.isArray(fresh)) setNodes(fresh);
    } catch {
      setError(tr('Neighborhood could not be loaded'));
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  const discover = async () => {
    setListening(true);
    setError(null);
    setReplies(null);
    try {
      const result = await api.discoverMesh('neighborhood');
      setReplies(result.results.length);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : tr('Neighborhood could not be loaded'));
    } finally {
      setListening(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <h2 className="text-base font-semibold">{tr('Neighborhood')}</h2>
          <p className="text-sm text-muted-foreground">
            {tr('Nodes your radio hears directly, without any repeater in between.')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {replies !== null && (
            <span className="text-xs text-muted-foreground">
              {tr('Replies: {count}', { count: replies })}
            </span>
          )}
          <Button type="button" onClick={discover} disabled={listening}>
            {listening ? tr('Listening...') : tr('Discover')}
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4">
        {error && (
          <p className="mb-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        {nodes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {tr('Nothing heard yet. Press Discover.')}
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-2 py-1.5 font-medium">{tr('Node name')}</th>
                <th className="px-2 py-1.5 font-medium">{tr('Node kind')}</th>
                <th
                  className="px-2 py-1.5 text-right font-medium"
                  title={tr('how the node hears you')}
                >
                  {tr('SNR there')}
                </th>
                <th
                  className="px-2 py-1.5 text-right font-medium"
                  title={tr('how you hear the node')}
                >
                  {tr('SNR back')}
                </th>
                <th className="px-2 py-1.5 text-right font-medium">{tr('RSSI')}</th>
                <th className="px-2 py-1.5 text-right font-medium">{tr('Heard at')}</th>
              </tr>
            </thead>
            <tbody>
              {nodes.map((node) => (
                <tr key={node.public_key} className="border-b border-border/50">
                  <td className="px-2 py-1.5" title={node.public_key}>
                    {node.name ?? <span className="font-mono">{node.public_key.slice(0, 12)}</span>}
                  </td>
                  <td className="px-2 py-1.5 text-muted-foreground">{tr(node.node_type)}</td>
                  <Snr
                    value={node.snr_there}
                    title={node.snr_there_at ? time(node.snr_there_at) : undefined}
                  />
                  <Snr value={node.snr_back} />
                  <td className="px-2 py-1.5 text-right tabular-nums">
                    {node.rssi === null ? '–' : `${node.rssi} dBm`}
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-muted-foreground">
                    {time(node.heard_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          {tr(
            'Discover asks repeaters and sensors. A repeater answers at most 4 times in 2 minutes and not at all with repeating off. Companions appear when their advert is heard directly; SNR there needs modified firmware on them.'
          )}
        </p>
      </div>
    </div>
  );
}

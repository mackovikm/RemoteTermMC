import { useMemo, useState } from 'react';
import { tr } from '../../i18n';
import { cn } from '@/lib/utils';
import { useRawPackets } from '../../stores/rawPacketStore';
import { lookupRepeater, useRepeaterVersion } from '../../utils/webRepeaters';
import { parseTrafficPacket } from '../../utils/trafficPacket';
import type { Contact, RawPacket } from '../../types';
import { Button } from '../ui/button';
import { CollapseButton, ZoomButton, usePaneFrame, zoomedPaneClass } from './paneFrame';

const MAX_LINES = 300;
const ROUTES = ['flood', 'flood', 'direct', 'direct'];

const packetKey = (p: RawPacket) => p.observation_id ?? p.id;

/** Packets heard by the local radio, newest at the top. */
export function TrafficPane({
  contacts,
  repeaterKey,
}: {
  contacts: Contact[];
  repeaterKey: string;
}) {
  const frame = usePaneFrame('traffic');
  const packets = useRawPackets();
  useRepeaterVersion();
  const [frozen, setFrozen] = useState<RawPacket[] | null>(null);
  const [hideAdverts, setHideAdverts] = useState(false);
  const [cleared, setCleared] = useState<Set<number>>(() => new Set());
  const title = tr('Traffic');

  const nameOfHash = useMemo(
    () => (hash: string) => {
      const mine = contacts.filter((c) => c.type === 2 && c.public_key.startsWith(hash));
      if (mine.length === 1) return mine[0].name ?? hash;
      if (mine.length > 1) return hash;
      const web = lookupRepeater(hash);
      return web.length === 1 ? (web[0].name ?? hash) : hash;
    },
    [contacts]
  );

  const lines: Array<{ key: number; text: string; via: boolean }> = [];
  if (frame.open) {
    const source = frozen ?? packets;
    for (let i = source.length - 1; i >= 0 && lines.length < MAX_LINES; i--) {
      const p = source[i];
      if (cleared.has(packetKey(p))) continue;
      const info = parseTrafficPacket(p.data);
      if (!info || (hideAdverts && info.type === 4)) continue;
      const via = info.path.some((hash) => repeaterKey.startsWith(hash));
      const path = info.path.length
        ? `via ${info.path.map(nameOfHash).join(' → ')}`
        : info.route >= 2
          ? 'direct'
          : tr('no repeaters (straight from the sender)');
      lines.push({
        key: packetKey(p),
        via,
        text: [
          new Date(p.timestamp * 1000).toLocaleTimeString(),
          p.payload_type,
          ROUTES[info.route],
          p.snr == null ? '' : `SNR ${p.snr.toFixed(1)} dB`,
          p.rssi == null ? '' : `RSSI ${p.rssi}`,
          `${info.path.length} hop`,
          path,
        ]
          .filter(Boolean)
          .join('  '),
      });
    }
  }

  return (
    <div
      data-pane-open={frame.open}
      className={cn(
        'col-span-full overflow-hidden rounded-lg border border-border',
        frame.zoomed && zoomedPaneClass
      )}
    >
      <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-3 py-2">
        <CollapseButton frame={frame} title={title} />
        <h3 className="flex-1 text-sm font-medium">{title}</h3>
        <ZoomButton frame={frame} title={title} />
      </div>
      <div className={cn('flex-col gap-2 p-3', frame.open ? 'flex' : 'hidden', frame.zoomed && 'flex-1')}>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={frozen === null}
              onChange={(e) => setFrozen(e.target.checked ? null : packets)}
            />
            {tr('record')}
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={hideAdverts}
              onChange={(e) => setHideAdverts(e.target.checked)}
            />
            {tr('hide adverts')}
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setCleared(new Set(packets.map(packetKey)));
              if (frozen) setFrozen([]);
            }}
          >
            {tr('Clear')}
          </Button>
          <span>{tr('★ = went through this repeater')}</span>
        </div>
        <div
          className={cn(
            'resize-y overflow-auto rounded bg-muted/20 p-2 font-mono text-xs',
            frame.zoomed ? 'flex-1' : 'h-56'
          )}
        >
          {lines.length === 0 ? (
            <p className="text-muted-foreground">{tr('No packets heard yet.')}</p>
          ) : (
            lines.map((line) => (
              <div key={line.key} className={cn('whitespace-pre-wrap', line.via && 'text-primary')}>
                {line.text}
                {line.via && '  ★'}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

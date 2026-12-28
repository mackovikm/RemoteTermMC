import { useEffect, useRef, useState } from 'react';
import { api } from '../../api';
import { tr } from '../../i18n';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from '../ui/sonner';
import { INFO_FIELDS, SETTING_FIELDS, checkRadio, isErrorReply, type SettingField } from '../../utils/repeaterSettings';
import type {
  RepeaterAdvertIntervalsResponse,
  RepeaterNodeInfoResponse,
  RepeaterRadioSettingsResponse,
} from '../../types';
import { CollapseButton, ZoomButton, usePaneFrame, zoomedPaneClass } from './paneFrame';

type Values = Record<string, string>;

const RADIO_KEYS = ['freq', 'bw', 'sf', 'cr'] as const;
const RADIO_LABELS = ['Frequency (MHz)', 'Bandwidth (kHz)', 'SF', 'CR'];

/** Values the other blocks have already fetched, so they need not be asked for again. */
function known(
  node: RepeaterNodeInfoResponse | null,
  radio: RepeaterRadioSettingsResponse | null,
  adverts: RepeaterAdvertIntervalsResponse | null
): Values {
  const [freq, bw, sf, cr] = radio?.radio?.split(',').map((s) => s.trim()) ?? [];
  const all: Record<string, string | null | undefined> = {
    name: node?.name,
    lat: node?.lat,
    lon: node?.lon,
    clock: node?.clock_utc,
    ver: radio?.firmware_version,
    tx: radio?.tx_power,
    repeat: radio?.repeat_enabled,
    'flood.max': radio?.flood_max,
    'advert.interval': adverts?.advert_interval,
    'flood.advert.interval': adverts?.flood_advert_interval,
    freq,
    bw,
    sf,
    cr,
  };
  return Object.fromEntries(Object.entries(all).filter((e): e is [string, string] => Boolean(e[1])));
}

export function RepeaterSettingsPane({
  publicKey,
  nodeInfo,
  radioSettings,
  advertIntervals,
}: {
  publicKey: string;
  nodeInfo: RepeaterNodeInfoResponse | null;
  radioSettings: RepeaterRadioSettingsResponse | null;
  advertIntervals: RepeaterAdvertIntervalsResponse | null;
}) {
  const frame = usePaneFrame('admin');
  const title = tr('Repeater settings');
  const [loaded, setLoaded] = useState<Values>({});
  const [draft, setDraft] = useState<Values>({});
  const [busy, setBusy] = useState<string | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const values: Values = { ...known(nodeInfo, radioSettings, advertIntervals), ...loaded };
  const value = (key: string) => draft[key] ?? values[key] ?? '';

  /** Sends one CLI command; null when the repeater did not answer. */
  const run = async (command: string) => {
    const result = await api.sendRepeaterCommand(publicKey, command);
    return result.sender_timestamp == null ? null : result.response;
  };

  const failed = (error: unknown) =>
    toast.error(tr('The command failed'), {
      description: error instanceof Error ? error.message : String(error),
    });

  const loadAll = async () => {
    const list = [...INFO_FIELDS, ...SETTING_FIELDS, { key: 'radio', get: 'get radio' }];
    let silent = 0;
    try {
      for (let i = 0; i < list.length && alive.current; i++) {
        setBusy(tr('Reading {n}/{total}…', { n: i + 1, total: list.length }));
        const reply = await run(list[i].get);
        if (!alive.current) return;
        if (reply === null) {
          // Nobody answers: do not spend 20 seconds on every remaining question
          if (++silent >= 2) {
            toast.warning(tr('The repeater does not answer, reading stopped.'));
            break;
          }
          continue;
        }
        silent = 0;
        if (isErrorReply(reply)) continue;
        const { key } = list[i];
        const parts = reply.split(',').map((s) => s.trim());
        const update: Values =
          key === 'radio'
            ? Object.fromEntries(RADIO_KEYS.map((k, n) => [k, parts[n] ?? '']))
            : { [key]: reply.trim() };
        setLoaded((old) => ({ ...old, ...update }));
        setDraft((old) => Object.fromEntries(Object.entries(old).filter(([k]) => !(k in update))));
      }
    } catch (error) {
      failed(error);
    }
    if (alive.current) setBusy(null);
  };

  const send = async (command: string, update: Values) => {
    setBusy(command);
    try {
      const reply = await run(command);
      if (reply === null) {
        toast.warning(tr('No answer – the change may still have been made.'));
      } else if (isErrorReply(reply)) {
        toast.error(reply);
      } else {
        toast.success(reply);
        setLoaded((old) => ({ ...old, ...update }));
        setDraft((old) => Object.fromEntries(Object.entries(old).filter(([k]) => !(k in update))));
      }
    } catch (error) {
      failed(error);
    }
    if (alive.current) setBusy(null);
  };

  const setField = (field: SettingField) => {
    const checked = field.check(value(field.key));
    if (checked === null) {
      toast.error(tr('Invalid value ({hint})', { hint: field.hint }));
      return;
    }
    void send(field.set(checked), { [field.key]: checked });
  };

  const setRadio = () => {
    const checked = checkRadio(value('freq'), value('bw'), value('sf'), value('cr'));
    if (checked === null) {
      toast.error(tr('Invalid radio settings: 137–1020 MHz, a standard bandwidth, SF 5–12, CR 5–8.'));
      return;
    }
    const question = tr(
      'Set the repeater radio to {radio}? It applies after a restart and the node may lose contact with the rest of the network.',
      { radio: checked }
    );
    if (!window.confirm(question)) return;
    const [freq, bw, sf, cr] = checked.split(',');
    void send(`set radio ${checked}`, { freq, bw, sf, cr });
  };

  const heading = 'text-xs font-semibold uppercase text-primary';

  return (
    <div
      data-pane-open={frame.open}
      className={cn('overflow-hidden rounded-lg border border-border', frame.zoomed && zoomedPaneClass)}
    >
      <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-3 py-2">
        <CollapseButton frame={frame} title={title} />
        <h3 className="flex-1 text-sm font-medium">{title}</h3>
        <ZoomButton frame={frame} title={title} />
      </div>
      <div className={cn('space-y-3 p-3', !frame.open && 'hidden')}>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="sm" onClick={loadAll} disabled={busy !== null}>
            {tr('Read everything from the device')}
          </Button>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {busy ?? tr('Every value travels over the air, so this takes a while.')}
          </span>
        </div>

        <h4 className={heading}>{tr('Information')}</h4>
        <dl className="grid grid-cols-[minmax(8rem,14rem)_1fr] gap-y-1 text-sm">
          {INFO_FIELDS.map((f) => (
            <div key={f.key} className="contents">
              <dt className="text-muted-foreground">{tr(f.label)}</dt>
              <dd className="break-all font-mono text-xs">{values[f.key] ?? '–'}</dd>
            </div>
          ))}
        </dl>

        <h4 className={heading}>{tr('Settings')}</h4>
        {SETTING_FIELDS.map((f) => (
          <form
            key={f.key}
            className="grid grid-cols-[minmax(8rem,14rem)_1fr_auto] items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setField(f);
            }}
          >
            <label htmlFor={`setting-${f.key}`} className="text-sm text-muted-foreground">
              {tr(f.label)}
            </label>
            {f.options ? (
              <select
                id={`setting-${f.key}`}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                value={value(f.key)}
                onChange={(e) => setDraft((old) => ({ ...old, [f.key]: e.target.value }))}
              >
                <option value="">—</option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id={`setting-${f.key}`}
                value={value(f.key)}
                title={f.hint}
                placeholder={f.hint}
                onChange={(e) => setDraft((old) => ({ ...old, [f.key]: e.target.value }))}
              />
            )}
            <Button type="submit" variant="outline" size="sm" disabled={busy !== null || !value(f.key)}>
              {tr('Set')}
            </Button>
          </form>
        ))}

        <h4 className={heading}>{tr('Radio (needs a restart)')}</h4>
        <form
          className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            setRadio();
          }}
        >
          {RADIO_KEYS.map((k, i) => (
            <label key={k} className="text-xs text-muted-foreground">
              {tr(RADIO_LABELS[i])}
              <Input value={value(k)} onChange={(e) => setDraft((old) => ({ ...old, [k]: e.target.value }))} />
            </label>
          ))}
          <Button type="submit" variant="outline" size="sm" disabled={busy !== null || RADIO_KEYS.some((k) => !value(k))}>
            {tr('Set')}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          {tr('Keep to local rules and the settings of the shared network.')}
        </p>
      </div>
    </div>
  );
}

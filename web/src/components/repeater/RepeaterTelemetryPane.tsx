import type { ReactNode } from 'react';
import { Separator } from '../ui/separator';
import { RepeaterPane, NotFetched, KvRow, formatDuration } from './repeaterPaneShared';
import type { RepeaterStatusResponse, PaneState } from '../../types';
import { tr } from '../../i18n';

function Secondary({ children }: { children: ReactNode }) {
  return <span className="ml-1.5 font-normal text-muted-foreground">{children}</span>;
}

function formatAirtimePercent(airtimeSec: number, uptimeSec: number): string | null {
  if (uptimeSec <= 0) return null;
  return `${((airtimeSec / uptimeSec) * 100).toFixed(2)}%`;
}

function formatPerMinute(count: number, uptimeSec: number): string | null {
  if (uptimeSec <= 0) return null;
  const rate = (count * 60) / uptimeSec;
  return rate >= 10 ? rate.toFixed(0) : rate.toFixed(1);
}

export function TelemetryPane({
  data,
  state,
  onRefresh,
  disabled,
}: {
  data: RepeaterStatusResponse | null;
  state: PaneState;
  onRefresh: () => void;
  disabled?: boolean;
}) {
  const txPct = data ? formatAirtimePercent(data.airtime_seconds, data.uptime_seconds) : null;
  const rxPct =
    data?.rx_airtime_seconds != null
      ? formatAirtimePercent(data.rx_airtime_seconds, data.uptime_seconds)
      : null;
  const rxPerMin = data ? formatPerMinute(data.packets_received, data.uptime_seconds) : null;
  const txPerMin = data ? formatPerMinute(data.packets_sent, data.uptime_seconds) : null;

  return (
    <RepeaterPane paneId="telemetry" title={tr("Telemetry")} state={state} onRefresh={onRefresh} disabled={disabled}>
      {!data ? (
        <NotFetched />
      ) : (
        <div className="space-y-2">
          <KvRow label={tr("Battery")} value={`${data.battery_volts.toFixed(3)}V`} />
          <KvRow label={tr("Uptime")} value={formatDuration(data.uptime_seconds)} />
          <KvRow
            label={tr("TX Airtime")}
            value={
              <>
                {formatDuration(data.airtime_seconds)}
                {txPct && <Secondary>({txPct})</Secondary>}
              </>
            }
          />
          {data.rx_airtime_seconds != null && (
            <KvRow
              label={tr("RX Airtime")}
              value={
                <>
                  {formatDuration(data.rx_airtime_seconds)}
                  {rxPct && <Secondary>({rxPct})</Secondary>}
                </>
              }
            />
          )}
          {data.posted != null && <KvRow label={tr("Posts stored")} value={String(data.posted)} />}
          {data.post_pushes != null && (
            <KvRow label={tr("Posts sent to members")} value={String(data.post_pushes)} />
          )}
          <Separator className="my-1" />
          <KvRow label={tr("Noise Floor")} value={`${data.noise_floor_dbm} dBm`} />
          <KvRow label={tr("Last RSSI")} value={`${data.last_rssi_dbm} dBm`} />
          <KvRow label={tr("Last SNR")} value={`${data.last_snr_db.toFixed(1)} dB`} />
          <Separator className="my-1" />
          <KvRow
            label={tr("Packets")}
            value={
              <>
                {data.packets_received.toLocaleString()}{" "}{tr("rx /")}{" "}{data.packets_sent.toLocaleString()}{' '}{tr("tx")}{rxPerMin && txPerMin && (
                  <Secondary>{tr("(avg")}{" "}{rxPerMin}{" "}{tr("rx/min /")}{" "}{txPerMin}{" "}{tr("tx/min)")}</Secondary>
                )}
              </>
            }
          />
          <KvRow
            label={tr("Flood")}
            value={`${data.recv_flood.toLocaleString()} rx / ${data.sent_flood.toLocaleString()} tx`}
          />
          <KvRow
            label={tr("Direct")}
            value={`${data.recv_direct.toLocaleString()} rx / ${data.sent_direct.toLocaleString()} tx`}
          />
          <KvRow
            label={tr("Duplicates")}
            value={`${data.flood_dups.toLocaleString()} flood / ${data.direct_dups.toLocaleString()} direct`}
          />
          {data.recv_errors != null && (
            <KvRow
              label={tr("RX Errors")}
              value={
                <>
                  {data.recv_errors.toLocaleString()}
                  {data.packets_received > 0 && (
                    <Secondary>
                      (
                      {(
                        (data.recv_errors / (data.packets_received + data.recv_errors)) *
                        100
                      ).toFixed(2)}
                      %)
                    </Secondary>
                  )}
                </>
              }
            />
          )}
          <Separator className="my-1" />
          <KvRow label={tr("TX Queue")} value={data.tx_queue_len} />
          <KvRow label={tr("Debug Flags")} value={data.full_events} />
        </div>
      )}
    </RepeaterPane>
  );
}

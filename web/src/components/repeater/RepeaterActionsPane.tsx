import { cn } from '@/lib/utils';
import { CollapseButton, ZoomButton, usePaneFrame, zoomedPaneClass } from './paneFrame';
import { useState, useCallback, useEffect } from 'react';
import { Button } from '../ui/button';
import { tr } from '../../i18n';

export function ActionsPane({
  onSendZeroHopAdvert,
  onSendFloodAdvert,
  onSyncClock,
  onReboot,
  consoleLoading,
}: {
  onSendZeroHopAdvert: () => void;
  onSendFloodAdvert: () => void;
  onSyncClock: () => void;
  onReboot: () => void;
  consoleLoading: boolean;
}) {
  const [confirmReboot, setConfirmReboot] = useState(false);

  const handleReboot = useCallback(() => {
    if (!confirmReboot) {
      setConfirmReboot(true);
      return;
    }
    setConfirmReboot(false);
    onReboot();
  }, [confirmReboot, onReboot]);

  // Reset confirmation after 3 seconds
  useEffect(() => {
    if (!confirmReboot) return;
    const timer = setTimeout(() => setConfirmReboot(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmReboot]);

  const frame = usePaneFrame('actions');

  return (
    <div
      data-pane-open={frame.open}
      className={cn('border border-border rounded-lg overflow-hidden', frame.zoomed && zoomedPaneClass)}
    >
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 border-b border-border">
        <CollapseButton frame={frame} title={tr("Actions")} />
        <h3 className="flex-1 text-sm font-medium">{tr("Actions")}</h3>
        <ZoomButton frame={frame} title={tr("Actions")} />
      </div>
      <div className={cn('p-3 flex-wrap gap-2', frame.open ? 'flex' : 'hidden')}>
        <Button variant="outline" size="sm" onClick={onSendZeroHopAdvert} disabled={consoleLoading}>{tr("Zero Hop Advert")}</Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={onSendFloodAdvert}
          disabled={consoleLoading}
        >{tr("Flood Advert")}</Button>
        <Button variant="outline" size="sm" onClick={onSyncClock} disabled={consoleLoading}>{tr("Sync Clock")}</Button>
        <Button
          variant={confirmReboot ? 'destructive' : 'outline'}
          size="sm"
          onClick={handleReboot}
          disabled={consoleLoading}
        >
          {confirmReboot ? tr("Confirm Reboot") : tr("Reboot")}
        </Button>
      </div>
    </div>
  );
}

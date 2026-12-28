import { api } from '../../api';
import { toast } from '../ui/sonner';
import { isErrorReply } from '../../utils/repeaterSettings';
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
  onCommand,
  publicKey,
}: {
  onSendZeroHopAdvert: () => void;
  onSendFloodAdvert: () => void;
  onSyncClock: () => void;
  onReboot: () => void;
  consoleLoading: boolean;
  /** Sends a CLI command through the console, so the answer shows there */
  onCommand: (command: string) => void;
  publicKey: string;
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

  const confirmed = (command: string) => {
    const question = tr('"{command}" can change or switch off the device. Send it?', { command });
    if (window.confirm(question)) onCommand(command);
  };

  const factoryReset = () => {
    if (window.prompt(tr('A factory reset deletes all settings. Type ERASE to confirm:')) === 'ERASE') {
      onCommand('erase');
    }
  };

  const changePassword = async () => {
    const password = window.prompt(tr('New admin password:'))?.trim();
    if (!password) return;
    // Not through the console: the password must not stay on screen
    try {
      const result = await api.sendRepeaterCommand(publicKey, `password ${password}`);
      if (result.sender_timestamp == null) toast.warning(tr('No answer – the change may still have been made.'));
      else if (isErrorReply(result.response)) toast.error(tr('The command failed'));
      else toast.success(tr('Password changed'));
    } catch (error) {
      toast.error(tr('The command failed'), {
        description: error instanceof Error ? error.message : String(error),
      });
    }
  };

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
        <Button variant="outline" size="sm" onClick={() => onCommand('neighbors')} disabled={consoleLoading}>{tr("List neighbors")}</Button>
        <Button variant="outline" size="sm" onClick={() => onCommand('stats-core')} disabled={consoleLoading}>{tr("Statistics: core")}</Button>
        <Button variant="outline" size="sm" onClick={() => onCommand('stats-radio')} disabled={consoleLoading}>{tr("Statistics: radio")}</Button>
        <Button variant="outline" size="sm" onClick={() => onCommand('stats-packets')} disabled={consoleLoading}>{tr("Statistics: packets")}</Button>
        <Button variant="outline" size="sm" className="text-destructive" onClick={() => confirmed('start ota')} disabled={consoleLoading}>OTA</Button>
        <Button variant="outline" size="sm" className="text-destructive" onClick={changePassword} disabled={consoleLoading}>{tr("Change password")}</Button>
        <Button variant="outline" size="sm" className="text-destructive" onClick={factoryReset} disabled={consoleLoading}>{tr("Factory reset")}</Button>
        <p className="w-full text-xs text-muted-foreground">{tr("Answers show in the console. Factory reset works only over a serial cable, remotely the repeater ignores it.")}</p>
      </div>
    </div>
  );
}

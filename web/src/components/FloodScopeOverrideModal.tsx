import { useEffect, useState } from 'react';

import {
  UNSCOPED_OVERRIDE_MARKER,
  isUnscopedMarker,
  stripRegionScopePrefix,
} from '../utils/regionScope';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { tr } from '../i18n';

interface FloodScopeOverrideModalProps {
  open: boolean;
  onClose: () => void;
  roomName: string;
  kind: 'channel' | 'contact';
  currentOverride: string | null;
  onSetOverride: (value: string) => void;
}

export function FloodScopeOverrideModal({
  open,
  onClose,
  roomName,
  kind,
  currentOverride,
  onSetOverride,
}: FloodScopeOverrideModalProps) {
  const [region, setRegion] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }
    // The unscoped marker isn't a region name, so start the input blank for it.
    setRegion(isUnscopedMarker(currentOverride) ? '' : stripRegionScopePrefix(currentOverride));
  }, [currentOverride, open]);

  const trimmedRegion = region.trim();

  const currentOverrideLabel = isUnscopedMarker(currentOverride)
    ? 'unscoped (plain flood)'
    : currentOverride
      ? stripRegionScopePrefix(currentOverride)
      : 'inherit global setting';

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{tr("Regional Override")}</DialogTitle>
          <DialogDescription>{tr("Regional routing temporarily changes the radio flood scope before send and restores it after. This can noticeably slow sends. Choose one of three modes below: scope to a region, force unscoped (plain flood, ignoring your global region), or inherit the global setting.")}{kind === 'contact' && (
              <>
                {' '}{tr("A direct message only carries a region when it is flood-routed; sends over a known path ignore this setting.")}</>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-md border border-border bg-muted/20 p-3 text-sm">
            <div className="font-medium">{roomName}</div>
            <div className="mt-1 text-muted-foreground">{tr("Current setting:")}{" "}{currentOverrideLabel}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="channel-region-input">{tr("Region")}</Label>
            <Input
              id="channel-region-input"
              value={region}
              onChange={(event) => setRegion(event.target.value)}
              placeholder={tr("Esperance")}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:block sm:space-x-0">
          <div className="space-y-2">
            <Button
              type="button"
              className="w-full"
              disabled={trimmedRegion.length === 0}
              onClick={() => {
                onSetOverride(trimmedRegion);
                onClose();
              }}
            >
              {trimmedRegion.length > 0
                ? tr("Scope {roomName} to {trimmedRegion}", { roomName, trimmedRegion })
                : tr("Scope {roomName} to a region", { roomName })}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                onSetOverride(UNSCOPED_OVERRIDE_MARKER);
                onClose();
              }}
            >{tr("Always send")}{" "}{roomName}{" "}{tr("unscoped (ignore global region)")}</Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                onSetOverride('');
                onClose();
              }}
            >{tr("Use global region setting for")}{" "}{roomName}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect, useState } from 'react';

import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Label } from './ui/label';
import { tr } from '../i18n';

const PATH_HASH_MODE_LABELS: Record<number, string> = {
  0: '1-byte',
  1: '2-byte',
  2: '3-byte',
};

interface ChannelPathHashModeOverrideModalProps {
  open: boolean;
  onClose: () => void;
  channelName: string;
  currentOverride: number | null;
  radioDefault: number;
  onSetOverride: (value: number | null) => void;
}

export function ChannelPathHashModeOverrideModal({
  open,
  onClose,
  channelName,
  currentOverride,
  radioDefault,
  onSetOverride,
}: ChannelPathHashModeOverrideModalProps) {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      setSelected(currentOverride);
    }
  }, [currentOverride, open]);

  const radioDefaultLabel = PATH_HASH_MODE_LABELS[radioDefault] ?? `${radioDefault}`;

  const options: { value: number | null; label: string; description: string }[] = [
    {
      value: null,
      label: tr("Radio default ({radioDefaultLabel})", { radioDefaultLabel }),
      description: tr("Use the radio-wide path hash mode setting"),
    },
    {
      value: 0,
      label: tr("1-byte hop identifiers"),
      description: tr("Least repeater disambiguation, up to 63 hops"),
    },
    {
      value: 1,
      label: tr("2-byte hop identifiers"),
      description: tr("Better repeater disambiguation, up to 32 hops"),
    },
    {
      value: 2,
      label: tr("3-byte hop identifiers"),
      description: tr("Best repeater disambiguation, up to 21 hops"),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{tr("Path Hop Width Override")}</DialogTitle>
          <DialogDescription>{tr("Override the path hash mode for this channel. Wider hop identifiers improve repeater disambiguation but extend send time and will prevent users on old (<1.14) firmware from receiving the message.")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-md border border-border bg-muted/20 p-3 text-sm">
            <div className="font-medium">{channelName}</div>
            <div className="mt-1 text-muted-foreground">{tr("Current override:")}{' '}
              {currentOverride != null
                ? (PATH_HASH_MODE_LABELS[currentOverride] ?? tr("mode {currentOverride}", { currentOverride }))
                : tr("none (using radio default: {radioDefaultLabel})", { radioDefaultLabel })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>{tr("Hop width for this channel")}</Label>
            <div className="space-y-1.5">
              {options.map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  className={`w-full rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                    selected === opt.value
                      ? 'border-primary bg-primary/10 text-foreground'
                      : 'border-border hover:bg-accent'
                  }`}
                  onClick={() => setSelected(opt.value)}
                >
                  <div className="font-medium">{opt.label}</div>
                  <div className="text-xs text-muted-foreground">{opt.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:block sm:space-x-0">
          <Button
            type="button"
            className="w-full"
            onClick={() => {
              onSetOverride(selected);
              onClose();
            }}
          >
            {selected == null
              ? tr("Use radio default for {channelName}", { channelName })
              : tr("Use {v} hops for {channelName}", { v: PATH_HASH_MODE_LABELS[selected], channelName })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

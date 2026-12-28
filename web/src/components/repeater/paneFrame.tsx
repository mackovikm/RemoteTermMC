import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { tr } from '../../i18n';
import { cn } from '@/lib/utils';

/** Collapsed/expanded (remembered per browser) and full-window state of one dashboard block. */
export function usePaneFrame(id: string) {
  const storageKey = `remoteterm-pane-closed-${id}`;
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(storageKey) !== '1';
    } catch {
      return true;
    }
  });
  const [zoomed, setZoomed] = useState(false);

  const toggle = () => {
    setZoomed(false);
    setOpen((value) => {
      try {
        localStorage.setItem(storageKey, value ? '1' : '0');
      } catch {
        // Without storage the choice just is not remembered
      }
      return !value;
    });
  };

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoomed(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  return { open, zoomed, toggle, toggleZoom: () => setZoomed((value) => !value) };
}

export type PaneFrameState = ReturnType<typeof usePaneFrame>;

/** Classes of the block itself; the full window one has to lie above Leaflet (z 1000). */
export const zoomedPaneClass = 'fixed inset-2 z-[1200] flex flex-col overflow-auto bg-background shadow-2xl';

const buttonClass =
  'p-1 rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function CollapseButton({ frame, title }: { frame: PaneFrameState; title: string }) {
  const Icon = frame.open ? ChevronDown : ChevronRight;
  return (
    <button
      type="button"
      onClick={frame.toggle}
      aria-expanded={frame.open}
      className={cn(buttonClass, 'shrink-0')}
      title={frame.open ? tr('Collapse') : tr('Expand')}
      aria-label={tr(frame.open ? 'Collapse {title}' : 'Expand {title}', { title })}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}

export function ZoomButton({ frame, title }: { frame: PaneFrameState; title: string }) {
  if (!frame.open) return null;
  const Icon = frame.zoomed ? Minimize2 : Maximize2;
  return (
    <button
      type="button"
      onClick={frame.toggleZoom}
      aria-pressed={frame.zoomed}
      className={buttonClass}
      title={frame.zoomed ? tr('Restore size (Esc)') : tr('Enlarge to the whole window')}
      aria-label={tr('Enlarge {title}', { title })}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}

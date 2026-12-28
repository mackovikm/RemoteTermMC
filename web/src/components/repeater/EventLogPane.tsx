import { tr } from '../../i18n';
import { cn } from '@/lib/utils';
import { EventLogLines } from '../EventLogView';
import { CollapseButton, ZoomButton, usePaneFrame, zoomedPaneClass } from './paneFrame';

export function EventLogPane() {
  const frame = usePaneFrame('events');
  const title = tr('Event log');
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
      {/* Unmounted while collapsed so that it does not poll the server */}
      {frame.open && <EventLogLines className={cn('p-3', frame.zoomed ? 'flex-1' : 'h-72')} />}
    </div>
  );
}

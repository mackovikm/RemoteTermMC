import { useState } from 'react';
import { api } from '../../api';
import { tr } from '../../i18n';
import { cn } from '@/lib/utils';
import type { Contact } from '../../types';
import { PathTest } from '../PathTest';
import { CommandCatalog } from './CommandCatalog';
import { ConsolePane } from './RepeaterConsolePane';
import { CollapseButton, ZoomButton, usePaneFrame, zoomedPaneClass } from './paneFrame';

/** Console with the command catalog and the path test beside it. */
export function ConsoleWorkspace({
  history,
  loading,
  onSend,
  contacts,
  publicKey,
  stacked = false,
}: {
  history: Array<{ command: string; response: string; timestamp: number; outgoing: boolean }>;
  loading: boolean;
  onSend: (command: string) => Promise<void>;
  contacts: Contact[];
  publicKey: string;
  /** Narrow containers: tools below the console instead of beside it */
  stacked?: boolean;
}) {
  const [tab, setTab] = useState<'catalog' | 'test'>('catalog');
  const [picked, setPicked] = useState<{ text: string } | null>(null);
  const frame = usePaneFrame('tools');
  const toolsTitle = tr('Command catalog');
  const bodyClass = cn('resize-y overflow-y-auto p-2', frame.zoomed ? 'flex-1' : 'h-72');
  const tabClass = (active: boolean) =>
    cn('flex-1 px-3 py-2 text-sm font-medium', active ? 'bg-muted text-primary' : 'hover:bg-muted/50');

  return (
    <div className={cn('col-span-full grid grid-cols-1 gap-4', !stacked && 'lg:grid-cols-2')}>
      <ConsolePane history={history} loading={loading} onSend={onSend} picked={picked} />
      <div
        data-pane-open={frame.open}
        className={cn(
          'flex min-w-0 flex-col overflow-hidden rounded-lg border border-border',
          !frame.open && 'self-start',
          frame.zoomed && zoomedPaneClass
        )}
      >
        <div className="flex items-center border-b border-border bg-muted/50 px-1" role="tablist">
          <CollapseButton frame={frame} title={toolsTitle} />
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'catalog'}
            className={tabClass(tab === 'catalog')}
            onClick={() => setTab('catalog')}
          >
            {tr('Command catalog')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'test'}
            className={tabClass(tab === 'test')}
            onClick={() => setTab('test')}
          >
            {tr('Path test')}
          </button>
          <ZoomButton frame={frame} title={toolsTitle} />
        </div>
        {/* Both stay mounted so a result or an open group survives switching tabs */}
        <div className={cn(bodyClass, (tab !== 'catalog' || !frame.open) && 'hidden')}>
          <CommandCatalog onPick={(text) => setPicked({ text })} />
        </div>
        <div className={cn(bodyClass, (tab !== 'test' || !frame.open) && 'hidden')}>
          <PathTest contacts={contacts} defaultFirst={publicKey} onRunTrace={api.requestRadioTrace} />
        </div>
      </div>
    </div>
  );
}

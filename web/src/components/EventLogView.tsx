import { useEffect, useRef, useState } from 'react';
import { tr } from '../i18n';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface Entry {
  id: number;
  time: number;
  level: 'info' | 'ok' | 'warn' | 'error' | 'push';
  text: string;
  args: Record<string, string | number> | null;
}

const COLORS: Record<Entry['level'], string> = {
  info: '',
  ok: 'text-success',
  warn: 'text-warning',
  error: 'text-destructive',
  push: 'text-warning',
};

const POLL_MS = 1500;
const MAX_LINES = 500;

/** Log of what happens between the server and the radio. */
export function EventLogLines({ className }: { className?: string }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [cleared, setCleared] = useState(0);
  const last = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const response = await fetch(`./api/events?after=${last.current}`);
        const fresh = response.ok ? ((await response.json()) as Entry[]) : [];
        if (!stopped && Array.isArray(fresh) && fresh.length > 0) {
          last.current = fresh[fresh.length - 1].id;
          setEntries((old) => [...old, ...fresh].slice(-MAX_LINES));
        }
      } catch {
        // The server is restarting; try again
      }
      if (!stopped) timer = setTimeout(load, POLL_MS);
    };
    void load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  const shown = entries.filter((entry) => entry.id > cleared);

  // Stay at the bottom unless the user scrolled up to read older lines
  useEffect(() => {
    if (follow.current && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [shown.length]);

  return (
    <div className={cn('flex min-h-0 flex-col gap-2', className)}>
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={() => setCleared(last.current)}>
          {tr('Clear')}
        </Button>
      </div>
      <div
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="min-h-0 flex-1 resize-y overflow-auto rounded bg-muted/20 p-2 font-mono text-xs"
      >
        {shown.length === 0 ? (
          <p className="text-muted-foreground">{tr('Nothing has happened yet.')}</p>
        ) : (
          shown.map((entry) => (
            <div key={entry.id} className={cn('whitespace-pre-wrap break-words', COLORS[entry.level])}>
              <span className="text-muted-foreground">
                {new Date(entry.time * 1000).toLocaleTimeString()}{' '}
              </span>
              {tr(entry.text, entry.args ?? undefined)}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function EventLogView() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-border px-4 py-3">
        <h2 className="text-base font-semibold">{tr('Event log')}</h2>
        <p className="text-sm text-muted-foreground">
          {tr('The radio, logins, commands and pushes. Kept until the server restarts.')}
        </p>
      </div>
      <EventLogLines className="flex-1 p-4" />
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from '../ui/sonner';
import { resetRepeaterCache, type KnownRepeater } from '../../utils/webRepeaters';
import { tr } from '../../i18n';
import { repeaterMapLink } from '../../utils/repeaterMapLink';

type Source = 'cz' | 'map-cz' | 'map' | 'custom';

interface Status {
  imported: number;
  web: number;
  web_updated: number | null;
  auto_download: boolean;
  error: string | null;
  source: Source;
  custom_url: string;
  used: string | null;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`./api/web-repeaters${path}`, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.detail || res.statusText);
  return body as T;
}

const message = (err: unknown) => (err instanceof Error ? err.message : tr('Unknown error'));

export function WebRepeatersSection() {
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<KnownRepeater[]>([]);
  // Volba v seznamu a adresa vlastního zdroje, dokud nejsou uložené
  const [picked, setPicked] = useState<Source | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const source = picked ?? status?.source ?? 'cz';
  const customUrl = url ?? status?.custom_url ?? '';
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => {
    call<Status>('')
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);
  useEffect(refresh, [refresh]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    let current = true;
    const timer = setTimeout(() => {
      call<KnownRepeater[]>(`/search?q=${encodeURIComponent(query)}`)
        .then((list) => current && setResults(list))
        .catch(() => current && setResults([]));
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, status]);

  const run = async (action: () => Promise<string>, failure: string) => {
    setBusy(true);
    try {
      toast.success(await action());
      resetRepeaterCache();
    } catch (err) {
      toast.error(failure, { description: message(err) });
    } finally {
      setBusy(false);
      refresh();
    }
  };

  const useSource = (next: Source) =>
    run(async () => {
      await call('/source', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: next, url: customUrl }),
      });
      setPicked(null);
      setUrl(null);
      const { count } = await call<{ count: number }>('/download', { method: 'POST' });
      return tr('Downloaded repeaters: {count}', { count });
    }, tr('Download failed'));

  const importFile = (file: File) =>
    run(async () => {
      const { imported } = await call<{ imported: number }>('/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: file,
      });
      return tr('Imported repeaters: {count}', { count: imported });
    }, tr('Import failed'));

  const add = async (r: KnownRepeater) => {
    try {
      await call('/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_key: r.public_key }),
      });
      toast.success(tr("{name} saved to contacts", { name: r.name }));
    } catch (err) {
      toast.error(tr("Saving to contacts failed"), { description: message(err) });
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold tracking-tight">{tr("Repeaters from the web")}</h3>
      <label className="flex flex-wrap items-center gap-2 text-sm">
        {tr('Repeater source')}
        <select
          className="max-w-full rounded-md border border-input bg-background px-2 py-1"
          value={source}
          disabled={busy || !status}
          onChange={(e) => {
            const next = e.target.value as Source;
            setPicked(next);
            // Vlastní zdroj se uloží až tlačítkem, nejdřív je potřeba adresa
            if (next !== 'custom') void useSource(next);
          }}
        >
          <option value="cz">{tr('Czech network (analyzer.meshcore.cz)')}</option>
          <option value="map-cz">{tr('Map map.meshcore.io – Czechia only')}</option>
          <option value="map">{tr('Map map.meshcore.io – whole world')}</option>
          <option value="custom">{tr('Custom address')}</option>
        </select>
      </label>
      {source === 'custom' && (
        <div className="flex gap-2">
          <Input
            value={customUrl}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            aria-label={tr('Custom source address')}
          />
          <Button
            type="button"
            variant="outline"
            disabled={busy || !customUrl.trim()}
            onClick={() => void useSource('custom')}
          >{tr('Use this source')}</Button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >{tr("Import from file")}</Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const { count } = await call<{ count: number }>('/download', { method: 'POST' });
              return tr('Downloaded repeaters: {count}', { count });
            }, tr('Download failed'))
          }
        >{tr("Download now")}</Button>
        {!!status?.imported && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await call('/import', { method: 'DELETE' });
                return tr('Imported list deleted');
              }, tr('Failed to delete'))
            }
          >{tr("Delete import")}</Button>
        )}
        {!!status?.web && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await call('/download', { method: 'DELETE' });
                return tr('Downloaded list deleted');
              }, tr('Failed to delete'))
            }
          >{tr('Delete downloaded list')}</Button>
        )}
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          data-testid="repeater-file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void importFile(file);
          }}
        />
      </div>
      {status && (
        <p className="text-sm text-muted-foreground">{tr("From import:")}{" "}{status.imported}{tr(", from map:")}{" "}{status.web}
          {status.web_updated
            ? tr(" (downloaded {v})", { v: new Date(status.web_updated * 1000).toLocaleString() })
            : ''}
          {status.used ? tr(' Source used: {used}', { used: status.used }) : ''}
          .{status.error ? tr(" Last error: {error}", { error: status.error }) : ''}
        </p>
      )}
      <p className="text-[0.8125rem] text-muted-foreground">{tr("Path hashes are looked up in contacts, then in the imported list.")}{status?.auto_download !== false &&
          tr(" If missing there, the map is downloaded automatically (at most once per 6 hours).")}
      </p>
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={tr("Search name or start of key")}
        aria-label={tr("Search repeater")}
      />
      {results.map((r) => (
        <div key={r.public_key} className="flex items-center gap-2 text-sm">
          <span className="min-w-0 flex-1 truncate">
            {r.name}{' '}
            <span className="text-muted-foreground font-mono">{r.public_key.slice(0, 8)}…</span>
          </span>
          {(r.lat !== 0 || r.lon !== 0) && (
            <a
              className="underline"
              href={repeaterMapLink(status?.source, status?.custom_url, r)}
              target="_blank"
              rel="noreferrer"
            >{tr("map")}</a>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => add(r)}>{tr("Add")}</Button>
        </div>
      ))}
    </div>
  );
}

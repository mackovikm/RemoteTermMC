import { useState } from 'react';
import { tr } from '../../i18n';
import { cliCatalog, literalWords } from '../../utils/cliCatalog';
import { Input } from '../ui/input';

/** Grouped, filterable list of CLI commands; clicking one puts it into the console input. */
export function CommandCatalog({ onPick }: { onPick: (command: string) => void }) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const entries = cliCatalog().filter(
    (e) => !query || `${e.variants.join(' ')} ${e.summary}`.toLowerCase().includes(query)
  );
  const groups = [...new Set(entries.map((e) => e.group))];

  return (
    <div className="space-y-1">
      <Input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder={tr('Filter commands...')}
        aria-label={tr('Filter commands...')}
        className="mb-2 h-8 text-sm"
      />
      {groups.length === 0 && (
        <p className="text-xs text-muted-foreground">{tr('No matching command.')}</p>
      )}
      {groups.map((group) => {
        const items = entries.filter((e) => e.group === group);
        return (
          // A new key when filtering starts or ends resets the open state
          <details key={`${group}-${!!query}`} open={!!query}>
            <summary className="cursor-pointer py-0.5 text-sm text-primary">
              {group} ({items.length})
            </summary>
            {items.flatMap((entry) =>
              entry.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  className="block w-full rounded px-2 py-1 text-left hover:bg-muted"
                  onClick={() => onPick(`${literalWords(variant).join(' ')} `)}
                >
                  <span className="font-mono text-xs">{variant}</span>
                  {entry.serialOnly && (
                    <span className="ml-2 text-[0.625rem] text-muted-foreground">[serial]</span>
                  )}
                  {entry.danger && <span className="ml-2 text-[0.625rem] text-destructive">[!]</span>}
                  <span className="block text-xs text-muted-foreground">{entry.summary}</span>
                </button>
              ))
            )}
          </details>
        );
      })}
    </div>
  );
}

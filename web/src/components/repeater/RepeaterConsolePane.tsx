import {
  useState,
  useCallback,
  useRef,
  useEffect,
  type FormEvent,
  type KeyboardEvent,
  Fragment,
} from 'react';
import { cliHelp, completeCommand, isDangerousCommand } from '../../utils/cliCatalog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { tr } from '../../i18n';

export function ConsolePane({
  history,
  loading,
  onSend,
  picked,
}: {
  history: Array<{ command: string; response: string; timestamp: number; outgoing: boolean }>;
  loading: boolean;
  onSend: (command: string) => Promise<void>;
  /** Command chosen in the catalog; a new object each time it is picked */
  picked?: { text: string } | null;
}) {
  const [input, setInput] = useState('');
  // -1 = editing the live input; 0+ = index into sentCommands (most recent first)
  const [historyIndex, setHistoryIndex] = useState(-1);
  // Local "?" help, shown after the history entries that existed when it was asked
  const [help, setHelp] = useState<Array<{ after: number; query: string; text: string }>>([]);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLoadingRef = useRef(loading);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history, help]);

  useEffect(() => {
    if (!picked) return;
    setInput(picked.text);
    setHistoryIndex(-1);
    inputRef.current?.focus();
  }, [picked]);

  // Refocus input after command completes
  useEffect(() => {
    if (prevLoadingRef.current && !loading) {
      inputRef.current?.focus();
    }
    prevLoadingRef.current = loading;
  }, [loading]);

  // Most-recent-first list of sent commands, with consecutive repeats deduped
  const sentCommands = history.reduce<string[]>((acc, entry) => {
    if (entry.outgoing && entry.command !== acc[0]) acc.unshift(entry.command);
    return acc;
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Tab' && !e.shiftKey && input) {
        const completed = completeCommand(input);
        if (completed !== input) {
          e.preventDefault();
          setInput(completed);
        }
        return;
      }
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      if (sentCommands.length === 0) return;
      e.preventDefault();
      const next = e.key === 'ArrowUp' ? historyIndex + 1 : historyIndex - 1;
      if (next >= sentCommands.length || next < -1) return;
      setHistoryIndex(next);
      setInput(next === -1 ? '' : sentCommands[next]);
    },
    [historyIndex, sentCommands, input]
  );

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const trimmed = input.trimStart();
      if (!trimmed || loading) return;
      setInput('');
      setHistoryIndex(-1);
      const question = /^(.*?)(?:^|\s)\?\s*$/.exec(trimmed);
      if (question) {
        const query = question[1];
        const text = cliHelp(query) || tr('No matching command.');
        setHelp((current) => [...current, { after: history.length, query: trimmed, text }]);
        return;
      }
      if (
        isDangerousCommand(trimmed) &&
        !window.confirm(
          tr('"{command}" can change or switch off the device. Send it?', { command: trimmed })
        )
      ) {
        return;
      }
      await onSend(trimmed);
    },
    [input, loading, onSend, history.length]
  );

  return (
    <div className="min-w-0 border border-border rounded-lg overflow-hidden flex flex-col">
      <div className="px-3 py-2 bg-muted/50 border-b border-border flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{tr("Console")}</h3>
        <a
          href="https://docs.meshcore.io/cli_commands/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary hover:underline"
        >{tr("CLI docs")}</a>
      </div>
      <div
        ref={outputRef}
        className="h-48 flex-1 overflow-y-auto p-3 font-mono text-xs bg-console-bg/50 text-console space-y-1"
      >
        {history.length === 0 && help.length === 0 && (
          <p className="text-muted-foreground italic">{tr("Type a CLI command below...")}</p>
        )}
        {Array.from({ length: history.length + 1 }, (_, i) => (
          <Fragment key={i}>
            {help
              .filter((h) => Math.min(h.after, history.length) === i)
              .map((h, n) => (
                <div key={`help-${n}`} className="whitespace-pre-wrap text-success">
                  ? {h.query}
                  {'\n'}
                  {h.text}
                </div>
              ))}
            {history[i] &&
              (history[i].outgoing ? (
                <div className="text-console-command">&gt; {history[i].command}</div>
              ) : (
                <div className="text-console/80 whitespace-pre-wrap">{history[i].response}</div>
              ))}
          </Fragment>
        ))}
        {loading && <div className="text-muted-foreground animate-pulse">...</div>}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 p-2 border-t border-border">
        <Input
          ref={inputRef}
          type="text"
          autoComplete="off"
          // Repeater CLI commands are case-sensitive, so mobile keyboards must
          // not helpfully capitalise or correct them.
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          name="console-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tr("CLI command...  (? = help, Tab = complete)")}
          aria-label={tr("Console command")}
          disabled={loading}
          className="flex-1 font-mono text-sm"
        />
        <Button type="submit" size="sm" disabled={loading || !input.trimStart()}>{tr("Send")}</Button>
      </form>
    </div>
  );
}

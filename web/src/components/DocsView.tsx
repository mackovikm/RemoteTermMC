import { useEffect, useRef, useState, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { language, tr } from '../i18n';
import { cn } from '../lib/utils';

interface DocInfo {
  name: string;
  title: string;
}

const LANGUAGES = [
  { id: 'cs', label: 'Česky' },
  { id: 'en', label: 'English' },
] as const;

async function get(path: string): Promise<Response> {
  const response = await fetch(`./api/docs${path}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

function heading(Tag: 'h1' | 'h2' | 'h3' | 'h4', className: string) {
  return ({ children }: { children?: ReactNode }) => <Tag className={className}>{children}</Tag>;
}

export function DocsView() {
  const [lang, setLang] = useState<string>(language);
  const [docs, setDocs] = useState<DocInfo[]>([]);
  const [name, setName] = useState('usage');
  const [text, setText] = useState('');
  const [error, setError] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    setText('');
    Promise.all([
      get(`?lang=${lang}`).then((r) => r.json() as Promise<DocInfo[]>),
      get(`/${lang}/${encodeURIComponent(name)}`).then((r) => r.text()),
    ])
      .then(([list, body]) => {
        if (cancelled) return;
        setDocs(list);
        setText(body);
        if (scroller.current) scroller.current.scrollTop = 0;
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [lang, name]);

  const tab = (active: boolean) =>
    cn(
      'rounded-md px-3 py-1 text-sm',
      active ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground hover:bg-accent/50'
    );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <h2 className="border-b border-border px-4 py-2.5 font-semibold text-base">
        {tr('Documentation')}
      </h2>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <nav className="flex flex-wrap gap-1">
          {docs.map((doc) => (
            <button
              key={doc.name}
              type="button"
              className={tab(doc.name === name)}
              onClick={() => setName(doc.name)}
            >
              {doc.title}
            </button>
          ))}
        </nav>
        <div className="flex gap-1">
          {LANGUAGES.map((l) => (
            <button key={l.id} type="button" className={tab(l.id === lang)} onClick={() => setLang(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {error && <p className="text-destructive">{tr('Documentation could not be loaded.')}</p>}
        <article className="mx-auto max-w-3xl text-sm leading-relaxed break-words">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: heading('h1', 'mb-4 text-2xl font-semibold'),
              h2: heading('h2', 'mt-6 mb-2 border-b border-border pb-1 text-lg font-semibold'),
              h3: heading('h3', 'mt-4 mb-2 text-base font-semibold'),
              h4: heading('h4', 'mt-3 mb-1 font-semibold'),
              p: ({ children }) => <p className="my-2">{children}</p>,
              ul: ({ children }) => <ul className="my-2 list-disc pl-6">{children}</ul>,
              ol: ({ children }) => <ol className="my-2 list-decimal pl-6">{children}</ol>,
              pre: ({ children }) => (
                <pre className="my-2 overflow-x-auto rounded-md border border-border bg-muted p-3 font-mono text-xs">
                  {children}
                </pre>
              ),
              code: ({ children }) => <code className="font-mono text-[0.9em]">{children}</code>,
              table: ({ children }) => (
                <div className="my-3 overflow-x-auto">
                  <table className="w-full border-collapse">{children}</table>
                </div>
              ),
              th: ({ children }) => (
                <th className="border border-border bg-muted px-2 py-1 text-left">{children}</th>
              ),
              td: ({ children }) => (
                <td className="border border-border px-2 py-1 align-top">{children}</td>
              ),
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noreferrer" className="text-primary underline">
                  {children}
                </a>
              ),
            }}
          >
            {text}
          </Markdown>
        </article>
      </div>
    </div>
  );
}

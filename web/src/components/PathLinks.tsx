import { tr } from '../i18n';
import type { MessagePath } from '../types';
import { parsePathHops } from '../utils/pathUtils';
import { requestTrace, traceRouteFor } from '../utils/traceRequest';

const linkClass =
  'rounded border border-border px-1.5 py-0.5 text-[0.6875rem] hover:text-primary cursor-pointer';

/** Actions for the route a message took: trace it, show it on a map, open it in the analyzer. */
export function PathLinks({
  path,
  packetHash,
  analyzer,
  onMap,
}: {
  path: MessagePath | undefined;
  packetHash?: string | null;
  analyzer: string;
  onMap?: () => void;
}) {
  const hops = parsePathHops(path?.path, path?.path_len);
  const trace = traceRouteFor(hops);
  return (
    <>
      {trace && (
        <button
          type="button"
          className={linkClass}
          title={tr('Prepare a trace along this route')}
          onClick={(e) => {
            e.stopPropagation();
            requestTrace(trace);
          }}
        >
          {tr('trace')}
        </button>
      )}
      {onMap && (
        <button
          type="button"
          className={linkClass}
          title={tr('Show the route on the map')}
          onClick={(e) => {
            e.stopPropagation();
            onMap();
          }}
        >
          {tr('map')}
        </button>
      )}
      {packetHash && (
        <a
          className={linkClass}
          href={`${analyzer}/#/packets/${packetHash}`}
          target="_blank"
          rel="noreferrer"
          title={tr('Open this packet in the analyzer')}
          onClick={(e) => e.stopPropagation()}
        >
          {tr('analyzer: packet')}
        </a>
      )}
      {hops.length > 0 && (
        <a
          className={linkClass}
          href={`${analyzer}/#/map?prefixes=${hops.join(',').toLowerCase()}`}
          target="_blank"
          rel="noreferrer"
          title={tr('Look the route up on the analyzer map')}
          onClick={(e) => e.stopPropagation()}
        >
          {tr('analyzer: route')}
        </a>
      )}
    </>
  );
}

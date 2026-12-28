import { useMemo, useState, useCallback, lazy, Suspense } from 'react';
import { cn } from '@/lib/utils';
import { RepeaterPane, NotFetched, formatDuration } from './repeaterPaneShared';
import { isValidLocation, calculateDistance, formatDistance } from '../../utils/pathUtils';
import { useDistanceUnit } from '../../contexts/DistanceUnitContext';
import type {
  Contact,
  RepeaterNeighborsResponse,
  PaneState,
  NeighborInfo,
  RepeaterNodeInfoResponse,
} from '../../types';
import { tr } from '../../i18n';
import { toast } from '../ui/sonner';
import { Button } from '../ui/button';
import { lookupRepeater, resetRepeaterCache, useRepeaterVersion } from '../../utils/webRepeaters';
import { addToContacts } from '../../utils/addRepeater';

const NeighborsMiniMap = lazy(() =>
  import('../NeighborsMiniMap').then((m) => ({ default: m.NeighborsMiniMap }))
);

type SortField = 'name' | 'snr' | 'distance' | 'last_heard';
type SortDir = 'asc' | 'desc';

type EnrichedNeighbor = NeighborInfo & {
  distance: string | null;
  distanceKm: number | null;
  /** Full key of the one match from the list, for saving to contacts */
  foundKey: string | null;
  known: boolean;
  matches: number;
};

// Direction applied when a column is first selected. Name reads naturally A→Z
// and nearest-first/most-recent-first are the intuitive starting points; SNR
// leads with the strongest signal to preserve the previous default ordering.
const DEFAULT_DIR: Record<SortField, SortDir> = {
  name: 'asc',
  snr: 'desc',
  distance: 'asc',
  last_heard: 'asc',
};

function SortableHeader({
  label,
  field,
  sortField,
  sortDir,
  onSort,
  className,
}: {
  label: string;
  field: SortField;
  sortField: SortField;
  sortDir: SortDir;
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const active = sortField === field;
  return (
    <th
      className={cn(
        'pb-1 font-medium cursor-pointer select-none hover:text-foreground transition-colors',
        className
      )}
      onClick={() => onSort(field)}
      aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      {label} {active ? (sortDir === 'asc' ? '▲' : '▼') : ''}
    </th>
  );
}

export function NeighborsPane({
  data,
  state,
  onRefresh,
  disabled,
  repeaterContact,
  contacts,
  nodeInfo,
  nodeInfoState,
  repeaterName,
}: {
  data: RepeaterNeighborsResponse | null;
  state: PaneState;
  onRefresh: () => void;
  disabled?: boolean;
  repeaterContact: Contact | null;
  contacts: Contact[];
  nodeInfo: RepeaterNodeInfoResponse | null;
  nodeInfoState: PaneState;
  repeaterName: string | null;
}) {
  const { distanceUnit } = useDistanceUnit();
  // Neighbours the radio does not know are looked up in the imported list / MeshCore map
  const repeaterVersion = useRepeaterVersion();
  const [searching, setSearching] = useState(false);
  const advertLat = repeaterContact?.lat ?? null;
  const advertLon = repeaterContact?.lon ?? null;

  const radioLat = useMemo(() => {
    const parsed = nodeInfo?.lat != null ? parseFloat(nodeInfo.lat) : null;
    return Number.isFinite(parsed) ? parsed : null;
  }, [nodeInfo?.lat]);

  const radioLon = useMemo(() => {
    const parsed = nodeInfo?.lon != null ? parseFloat(nodeInfo.lon) : null;
    return Number.isFinite(parsed) ? parsed : null;
  }, [nodeInfo?.lon]);

  const positionSource = useMemo(() => {
    if (isValidLocation(radioLat, radioLon)) {
      return { lat: radioLat, lon: radioLon, source: 'reported' as const };
    }
    if (isValidLocation(advertLat, advertLon)) {
      return { lat: advertLat, lon: advertLon, source: 'advert' as const };
    }
    return { lat: null, lon: null, source: null };
  }, [advertLat, advertLon, radioLat, radioLon]);

  const radioName = nodeInfo?.name || repeaterContact?.name || repeaterName;
  const hasValidRepeaterGps = positionSource.source !== null;
  const headerNote =
    positionSource.source === 'reported'
      ? 'Using repeater-reported position'
      : positionSource.source === 'advert'
        ? 'Using advert position'
        : nodeInfoState.loading
          ? 'Waiting for repeater position'
          : 'No repeater position available';

  const [sortField, setSortField] = useState<SortField>('snr');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const handleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDir(DEFAULT_DIR[field]);
      }
    },
    [sortField]
  );

  // Resolve contact data for each neighbor in a single pass — used for coords
  // (mini-map) and distances (table column + distance sort). The formatted
  // string drives display; the raw km drives numeric distance sorting.
  const { neighborsWithCoords, enriched, hasDistances } = useMemo(() => {
    if (!data) {
      return {
        neighborsWithCoords: [] as Array<NeighborInfo & { lat: number | null; lon: number | null }>,
        enriched: [] as EnrichedNeighbor[],
        hasDistances: false,
      };
    }

    const withCoords: Array<NeighborInfo & { lat: number | null; lon: number | null }> = [];
    const list: EnrichedNeighbor[] = [];
    let anyDist = false;

    for (const n of data.neighbors) {
      const contact = contacts.find((c) => c.public_key.startsWith(n.pubkey_prefix));
      const matches = contact ? [] : lookupRepeater(n.pubkey_prefix);
      const found = matches.length === 1 ? matches[0] : null;
      const nLat = contact?.lat ?? found?.lat ?? null;
      const nLon = contact?.lon ?? found?.lon ?? null;
      const shown = {
        ...n,
        name: contact?.name ?? n.name ?? found?.plainName ?? null,
        foundKey: found?.public_key ?? null,
        known: Boolean(contact),
        matches: matches.length,
      };

      let dist: string | null = null;
      let distKm: number | null = null;
      if (hasValidRepeaterGps && isValidLocation(nLat, nLon)) {
        const km = calculateDistance(positionSource.lat, positionSource.lon, nLat, nLon);
        if (km != null) {
          distKm = km;
          dist = formatDistance(km, distanceUnit);
          anyDist = true;
        }
      }
      list.push({ ...shown, distance: dist, distanceKm: distKm });

      if (isValidLocation(nLat, nLon)) {
        withCoords.push({ ...shown, lat: nLat, lon: nLon });
      }
    }

    return {
      neighborsWithCoords: withCoords,
      enriched: list,
      hasDistances: anyDist,
    };
    // repeaterVersion: recompute when the lookup answers
  }, [
    contacts,
    data,
    distanceUnit,
    hasValidRepeaterGps,
    positionSource.lat,
    positionSource.lon,
    repeaterVersion,
  ]);

  const sorted = useMemo(() => {
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...enriched].sort((a, b) => {
      switch (sortField) {
        case 'name': {
          const an = (a.name || a.pubkey_prefix).toLowerCase();
          const bn = (b.name || b.pubkey_prefix).toLowerCase();
          return an.localeCompare(bn) * dir;
        }
        case 'distance': {
          // Neighbors without a known distance always sort last, regardless of direction.
          if (a.distanceKm == null && b.distanceKm == null) return 0;
          if (a.distanceKm == null) return 1;
          if (b.distanceKm == null) return -1;
          return (a.distanceKm - b.distanceKm) * dir;
        }
        case 'last_heard':
          return (a.last_heard_seconds - b.last_heard_seconds) * dir;
        case 'snr':
        default:
          return (a.snr - b.snr) * dir;
      }
    });
  }, [enriched, sortField, sortDir]);

  const unresolved = enriched.filter((n) => !n.known && n.matches === 0).length;
  const addable = enriched.filter((n) => !n.known && n.foundKey);

  const searchWeb = async () => {
    setSearching(true);
    try {
      const response = await fetch('./api/web-repeaters/download', { method: 'POST' });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { detail?: string } | null;
        throw new Error(body?.detail ?? `HTTP ${response.status}`);
      }
      resetRepeaterCache();
      toast.success(tr('The list of repeaters was downloaded'));
    } catch (error) {
      toast.error(tr('Downloading the list failed'), {
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setSearching(false);
    }
  };

  const addAll = async () => {
    setSearching(true);
    for (const n of addable) {
      if (!(await addToContacts(n.foundKey!, n.name ?? n.pubkey_prefix))) break;
    }
    setSearching(false);
  };

  return (
    <RepeaterPane paneId="neighbors"
      title={
        !data
          ? tr("Neighbors")
          : data.reported_count != null && data.reported_count !== data.neighbors.length
            ? tr("Neighbors ({length} of {reported_count})", { length: data.neighbors.length, reported_count: data.reported_count })
            : tr("Neighbors ({v})", { v: data.reported_count ?? data.neighbors.length })
      }
      headerNote={headerNote}
      state={state}
      onRefresh={onRefresh}
      disabled={disabled}
      className="flex min-h-0 flex-1 flex-col"
      contentClassName="flex min-h-0 flex-1 flex-col"
    >
      {!data ? (
        <NotFetched />
      ) : sorted.length === 0 ? (
        <p className="text-sm text-muted-foreground">{tr("No neighbors reported")}</p>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          <div className="shrink-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground text-xs">
                  <SortableHeader
                    label={tr("Name")}
                    field="name"
                    sortField={sortField}
                    sortDir={sortDir}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label={tr("SNR")}
                    field="snr"
                    sortField={sortField}
                    sortDir={sortDir}
                    onSort={handleSort}
                    className="text-right"
                  />
                  {hasDistances && (
                    <SortableHeader
                      label={tr("Dist")}
                      field="distance"
                      sortField={sortField}
                      sortDir={sortDir}
                      onSort={handleSort}
                      className="text-right"
                    />
                  )}
                  <SortableHeader
                    label={tr("Last Heard")}
                    field="last_heard"
                    sortField={sortField}
                    sortDir={sortDir}
                    onSort={handleSort}
                    className="text-right"
                  />
                  <th className="pb-1" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((n, i) => {
                  const dist = n.distance;
                  const snrStr = n.snr >= 0 ? `+${n.snr.toFixed(1)}` : n.snr.toFixed(1);
                  const snrColor =
                    n.snr >= 6 ? 'text-success' : n.snr >= 0 ? 'text-warning' : 'text-destructive';
                  return (
                    <tr key={i} className="border-t border-border/50">
                      <td className="py-1">
                        {n.name || n.pubkey_prefix}
                        {n.name && (
                          <span className="ml-1 text-muted-foreground font-mono text-[0.6875rem]">
                            {n.pubkey_prefix.substring(0, 6)}
                          </span>
                        )}
                      </td>
                      <td className={cn('py-1 text-right font-mono', snrColor)}>{snrStr} dB</td>
                      {hasDistances && (
                        <td className="py-1 text-right text-muted-foreground font-mono">
                          {dist ?? '—'}
                        </td>
                      )}
                      <td className="py-1 text-right text-muted-foreground">
                        {formatDuration(n.last_heard_seconds)}{" "}{tr("ago")}</td>
                      <td className="py-1 pl-2 text-right">
                        {!n.known && n.foundKey && (
                          <button
                            type="button"
                            className="text-xs text-primary hover:underline"
                            disabled={searching}
                            onClick={() => addToContacts(n.foundKey!, n.name ?? n.pubkey_prefix)}
                          >
                            {tr('Add')}
                          </button>
                        )}
                        {!n.known && n.matches > 1 && (
                          <span className="text-xs text-muted-foreground">
                            {tr('{count} matches', { count: n.matches })}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {(unresolved > 0 || addable.length > 0) && (
            <div className="flex shrink-0 flex-wrap gap-2">
              {unresolved > 0 && (
                <Button type="button" variant="outline" size="sm" disabled={searching} onClick={searchWeb}>
                  {tr('Search the map for unknown nodes ({count})', { count: unresolved })}
                </Button>
              )}
              {addable.length > 0 && (
                <Button type="button" variant="outline" size="sm" disabled={searching} onClick={addAll}>
                  {tr('Add all found to contacts ({count})', { count: addable.length })}
                </Button>
              )}
            </div>
          )}
          {hasValidRepeaterGps && (neighborsWithCoords.length > 0 || hasValidRepeaterGps) ? (
            <Suspense
              fallback={
                <div className="flex min-h-48 flex-1 items-center justify-center text-xs text-muted-foreground">{tr("Loading map...")}</div>
              }
            >
              <NeighborsMiniMap
                key={neighborsWithCoords.map((n) => n.pubkey_prefix).join(',')}
                neighbors={neighborsWithCoords}
                radioLat={positionSource.lat}
                radioLon={positionSource.lon}
                radioName={radioName}
              />
            </Suspense>
          ) : (
            <div className="rounded border border-border/70 bg-muted/20 px-3 py-2 text-xs text-muted-foreground">{tr("Map and distance data are unavailable until this repeater has a valid position from either its advert or a Node Info fetch.")}</div>
          )}
        </div>
      )}
    </RepeaterPane>
  );
}

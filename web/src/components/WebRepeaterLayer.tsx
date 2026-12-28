import { useEffect, useState } from 'react';
import { CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { toast } from './ui/sonner';
import { tr } from '../i18n';

export interface WebRepeater {
  public_key: string;
  name: string;
  lat: number;
  lon: number;
  source: string;
}

const PANE = 'webRepeaters';

/** Načte repeatery z importu a stažené mapy, jen když je vrstva zapnutá. */
export function useWebRepeaters(enabled: boolean): WebRepeater[] | null {
  const [list, setList] = useState<WebRepeater[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch('./api/web-repeaters/map')
      .then((r) => (r.ok ? (r.json() as Promise<WebRepeater[]>) : Promise.reject(r.status)))
      .then((data) => !cancelled && setList(data))
      .catch(() => !cancelled && toast.error(tr('Repeaters from the web could not be loaded.')));
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return enabled ? list : null;
}

async function addToContacts(repeater: WebRepeater) {
  try {
    const response = await fetch('./api/web-repeaters/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ public_key: repeater.public_key }),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { detail?: string } | null;
      throw new Error(body?.detail ?? `HTTP ${response.status}`);
    }
    toast.success(tr('{name} saved to contacts', { name: repeater.name }));
  } catch (error) {
    toast.error(tr('Saving to contacts failed'), {
      description: error instanceof Error ? error.message : String(error),
    });
  }
}

export function WebRepeaterLayer({
  repeaters,
  fit,
}: {
  repeaters: WebRepeater[];
  /** Po zapnutí uživatelem jednou oddálí mapu na celou vrstvu */
  fit: { current: boolean };
}) {
  const map = useMap();
  useEffect(() => {
    if (!fit.current || repeaters.length === 0) return;
    fit.current = false;
    map.fitBounds(L.latLngBounds(repeaters.map((r) => [r.lat, r.lon] as [number, number])), {
      padding: [30, 30],
      maxZoom: 10,
    });
  }, [map, repeaters, fit]);
  // Canvas zvládne tisíce bodů. Vrstva patří v DOM před overlayPane, aby nezakryla
  // kontakty ani bubliny (aplikace nechává všem vrstvám stejný z-index).
  const [renderer] = useState(() => {
    if (!map.getPane(PANE)) map.getPane('overlayPane')!.before(map.createPane(PANE));
    return L.canvas({ pane: PANE, padding: 0.5 });
  });
  useEffect(
    () => () => {
      renderer.remove();
    },
    [renderer]
  );

  return (
    <>
      {repeaters.map((repeater) => (
        <CircleMarker
          key={repeater.public_key}
          center={[repeater.lat, repeater.lon]}
          radius={5}
          renderer={renderer}
          pathOptions={{ color: '#7c3aed', fillColor: '#a78bfa', fillOpacity: 0.8, weight: 1.5 }}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-medium">{repeater.name}</div>
              <div className="text-xs text-gray-500 mt-1">
                {repeater.source === 'file' ? tr('From your import') : tr('From the web list')}
              </div>
              <div className="text-xs text-gray-400 mt-1 font-mono">
                {repeater.public_key.slice(0, 12)} · {repeater.lat.toFixed(5)},{' '}
                {repeater.lon.toFixed(5)}
              </div>
              <button
                type="button"
                className="mt-2 p-0 bg-transparent border-0 text-primary underline cursor-pointer"
                onClick={() => void addToContacts(repeater)}
              >
                {tr('Add to contacts')}
              </button>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}

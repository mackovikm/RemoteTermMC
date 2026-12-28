/**
 * Link showing a repeater on the map that belongs to the source chosen in settings.
 * CoreScope analyzers (the Czech one, or a custom /api/nodes address) have their own map.
 */
export function repeaterMapLink(
  source: string | undefined,
  customUrl: string | undefined,
  node: { public_key: string; lat: number; lon: number }
): string {
  const view = `lat=${node.lat}&lon=${node.lon}&zoom=14`;
  const analyzer = analyzerBase(source, customUrl);
  return analyzer
    ? `${analyzer}/#/map?node=${encodeURIComponent(node.public_key)}&${view}`
    : `https://map.meshcore.io/?${view}`;
}

export function analyzerBase(source: string | undefined, customUrl: string | undefined): string | null {
  if (source === undefined || source === 'cz') return 'https://analyzer.meshcore.cz';
  if (source !== 'custom' || !customUrl) return null;
  const match = /^(https?:\/\/.+?)\/api\/nodes(?:[/?]|$)/.exec(customUrl);
  return match ? match[1] : null;
}

export const DEFAULT_ANALYZER = 'https://analyzer.meshcore.cz';

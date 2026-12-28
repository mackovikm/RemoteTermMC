import { tr } from '../i18n';
import { toast } from '../components/ui/sonner';

/** Saves a repeater from the imported list or the map to the radio's contacts. */
export async function addToContacts(publicKey: string, name: string): Promise<boolean> {
  try {
    const response = await fetch('./api/web-repeaters/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ public_key: publicKey }),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { detail?: string } | null;
      throw new Error(body?.detail ?? `HTTP ${response.status}`);
    }
    toast.success(tr('{name} saved to contacts', { name }));
    return true;
  } catch (error) {
    toast.error(tr('Saving to contacts failed'), {
      description: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

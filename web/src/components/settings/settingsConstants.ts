import { tr } from '../../i18n';
import {
  BarChart3,
  Database,
  Info,
  MonitorCog,
  RadioTower,
  Share2,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';

export type SettingsSection =
  'radio' | 'local' | 'radio-app' | 'database' | 'fanout' | 'statistics' | 'about';

export const SETTINGS_SECTION_ORDER: SettingsSection[] = [
  'radio',
  'local',
  'fanout',
  'radio-app',
  'database',
  'statistics',
  'about',
];

export const SETTINGS_SECTION_LABELS: Record<SettingsSection, string> = {
  radio: tr('Radio'),
  local: tr('Local Configuration'),
  'radio-app': tr('Radio-App Management'),
  database: tr('Database'),
  fanout: tr('MQTT & Automation'),
  statistics: tr('Statistics'),
  about: tr('About'),
};

export const SETTINGS_SECTION_ICONS: Record<SettingsSection, LucideIcon> = {
  radio: RadioTower,
  local: MonitorCog,
  'radio-app': SlidersHorizontal,
  database: Database,
  fanout: Share2,
  statistics: BarChart3,
  about: Info,
};

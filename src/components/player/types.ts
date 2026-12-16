import type { TransportStatus } from '../primitives/TransportCluster';

export interface MediaTrack {
  id: string;
  title: string;
  artist?: string;
  durationSeconds: number;
  kbps?: number;
  khz?: number;
  channels?: 'stereo' | 'mono';
  src?: string;
}

export interface EqPreset {
  name: string;
  preamp: number;
  bands: number[];
}

export const EQ_BAND_LABELS = [
  '60',
  '170',
  '310',
  '600',
  '1K',
  '3K',
  '6K',
  '12K',
  '14K',
  '16K',
] as const;

export const EQ_BAND_HZ = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000] as const;

export const DEFAULT_EQ_PRESETS: EqPreset[] = [
  { name: 'Flat', preamp: 0, bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { name: 'Rock', preamp: 0, bands: [5, 3.5, -3, -4.5, -2, 2.5, 5.5, 6.5, 6.5, 6.5] },
  { name: 'Pop', preamp: 0, bands: [-1.5, 3, 4.5, 5, 3.5, -1, -2, -2, -1.5, -1.5] },
  { name: 'Techno', preamp: 0, bands: [5, 3.5, 0, -3.5, -3, 0, 5, 6, 6, 5.5] },
  { name: 'Classical', preamp: 0, bands: [0, 0, 0, 0, 0, 0, -4.5, -4.5, -4.5, -6] },
  { name: 'Bass Boost', preamp: 1, bands: [7.5, 6, 4.5, 2, 0, 0, 0, 0, 0, 0] },
  { name: 'Full Treble', preamp: 0, bands: [-5, -5, -5, -2.5, 1.5, 6.5, 9, 9, 9, 9.5] },
  { name: 'Smile', preamp: 0, bands: [7, 5, 2.5, -2.5, -5, -3.5, 0, 3, 5.5, 7.5] },
];

export type PlayerStatus = TransportStatus;

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatShortTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

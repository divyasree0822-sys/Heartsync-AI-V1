// Central soundscape catalogue and pure audio-state helpers for HeartSync AI.
// Exactly 5 categories: Pink Noise, Brown Noise, White Noise, Rain, Ocean Waves.
// Every audioSrc maps 1:1 to a unique file under public/soundscapes/<category>/.

export type SoundscapeCategoryId =
  | 'pink-noise'
  | 'brown-noise'
  | 'white-noise'
  | 'rain'
  | 'ocean-waves';

export interface SoundscapeTrack {
  id: string;
  title: string;
  subtitle: string;
  categoryId: SoundscapeCategoryId;
  audioSrc: string;
}

export interface SoundscapeCategory {
  id: SoundscapeCategoryId;
  name: string;
  tagline: string;
  description: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  accentColor: string;
  tracks: SoundscapeTrack[];
}

export const SOUNDSCAPE_CATEGORIES: readonly SoundscapeCategory[] = [
  {
    id: 'pink-noise',
    name: 'Pink Noise',
    tagline: 'Soft, balanced acoustic wash',
    description:
      'Gently tapers brighter frequencies for a steady, warm sound—ideal for softening sudden room or street noise while studying.',
    cardBg: 'bg-[#F8E7F0]',
    cardBorder: 'border-[#E6BFD4]',
    badgeBg: 'bg-[#F3D5E5]',
    accentColor: '#9E587E',
    tracks: [
      {
        id: 'pink-classic-balanced',
        title: 'Pink Noise (Balanced)',
        subtitle: 'Warm, even acoustic profile for calm reading',
        categoryId: 'pink-noise',
        audioSrc: '/soundscapes/pink-noise/013-Pink-Noise-2.mp3',
      },
    ],
  },
  {
    id: 'brown-noise',
    name: 'Brown Noise',
    tagline: 'Deep, warm low-frequency hum',
    description:
      'Richer and deeper than pink noise with a cosy low rumble—helpful when thoughts feel loud or you want grounded focus.',
    cardBg: 'bg-[#F4EAE0]',
    cardBorder: 'border-[#DFC6AF]',
    badgeBg: 'bg-[#EAD6C3]',
    accentColor: '#7D5B42',
    tracks: [
      {
        id: 'brown-deep-steady',
        title: 'Deep Steady Brown Noise',
        subtitle: 'Classic low-frequency calm hum',
        categoryId: 'brown-noise',
        audioSrc: '/soundscapes/brown-noise/003-Brown-Noise-2.mp3',
      },
    ],
  },
  {
    id: 'white-noise',
    name: 'White Noise',
    tagline: 'Clean, even masking backdrop',
    description:
      'Smooth, uniform sound across frequencies that creates a quiet, predictable acoustic curtain for deep concentration or rest.',
    cardBg: 'bg-[#EFF3F7]',
    cardBorder: 'border-[#CBD6E2]',
    badgeBg: 'bg-[#E1E9F1]',
    accentColor: '#4F6276',
    tracks: [
      {
        id: 'white-classic',
        title: 'Classic White Noise',
        subtitle: 'Crisp, uniform acoustic masking',
        categoryId: 'white-noise',
        audioSrc: '/soundscapes/white-noise/016-White-Noise-1.mp3',
      },
    ],
  },
  {
    id: 'rain',
    name: 'Rain',
    tagline: 'Gentle window rainfall & atmosphere',
    description:
      'Natural daytime rainfall outside your window—soft, unhurried, and steady for calm reflection or quiet study.',
    cardBg: 'bg-[#E3EEF4]',
    cardBorder: 'border-[#B5CFE0]',
    badgeBg: 'bg-[#D0E3EE]',
    accentColor: '#3E657E',
    tracks: [
      {
        id: 'rain-gentle-midday',
        title: 'Gentle Midday Rain',
        subtitle: 'Light, unhurried daytime rainfall',
        categoryId: 'rain',
        audioSrc: '/soundscapes/rain/dragon-studio-gentle-midday-rain-499668.mp3',
      },
    ],
  },
  {
    id: 'ocean-waves',
    name: 'Ocean Waves',
    tagline: 'Slow rolling coastal surf',
    description:
      'Unhurried coastal swells rising and receding along the shore, encouraging slower breathing and quiet mental space.',
    cardBg: 'bg-[#E5F2F2]',
    cardBorder: 'border-[#B4D8D9]',
    badgeBg: 'bg-[#D1E8E9]',
    accentColor: '#366E72',
    tracks: [
      {
        id: 'ocean-shore-waves',
        title: 'Gentle Ocean Shore Waves',
        subtitle: 'Soft surf lapping softly at the waterline',
        categoryId: 'ocean-waves',
        audioSrc: '/soundscapes/ocean-waves/dragon-studio-gentle-ocean-shore-waves-499665.mp3',
      },
    ],
  },
];

export function getSoundscapeCategory(id: SoundscapeCategoryId): SoundscapeCategory {
  return SOUNDSCAPE_CATEGORIES.find((cat) => cat.id === id) ?? SOUNDSCAPE_CATEGORIES[0];
}

export function getTracksForCategory(id: SoundscapeCategoryId): SoundscapeTrack[] {
  return getSoundscapeCategory(id).tracks;
}

export function getTotalSoundscapeTrackCount(): number {
  return SOUNDSCAPE_CATEGORIES.reduce((sum, cat) => sum + cat.tracks.length, 0);
}

export function formatAudioTime(seconds: number | null | undefined): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    return '--:--';
  }
  const rounded = Math.floor(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateProgressPercent(currentTime: number, duration: number | null): number {
  if (
    typeof duration !== 'number' ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    !Number.isFinite(currentTime) ||
    currentTime <= 0
  ) {
    return 0;
  }
  return Math.min(100, Math.max(0, (currentTime / duration) * 100));
}

export function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.7;
  return Math.min(1, Math.max(0, Math.round(volume * 100) / 100));
}

export function resolveTrackCompletion(
  tracks: readonly SoundscapeTrack[],
  currentTrackId: string,
  autoAdvance = false
): { nextTrackId: string; shouldAutoPlay: boolean; resetToStart: boolean } {
  if (!autoAdvance || tracks.length === 0) {
    return {
      nextTrackId: currentTrackId,
      shouldAutoPlay: false,
      resetToStart: true,
    };
  }
  const idx = tracks.findIndex((t) => t.id === currentTrackId);
  if (idx === -1 || idx + 1 >= tracks.length) {
    return {
      nextTrackId: currentTrackId,
      shouldAutoPlay: false,
      resetToStart: true,
    };
  }
  return {
    nextTrackId: tracks[idx + 1].id,
    shouldAutoPlay: true,
    resetToStart: true,
  };
}

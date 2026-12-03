import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CloudRain,
  Loader2,
  Music2,
  Pause,
  Play,
  Radio,
  Square,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import {
  calculateProgressPercent,
  clampVolume,
  formatAudioTime,
  resolveTrackCompletion,
  type SoundscapeCategory,
  type SoundscapeCategoryId,
} from '../lib/soundscapesData';
import { SoundscapeVisualizer } from './SoundscapeVisualizer';

interface SoundscapePlayerViewProps {
  category: SoundscapeCategory;
  onBack: () => void;
}

function renderCategoryIcon(id: SoundscapeCategoryId) {
  switch (id) {
    case 'pink-noise':
      return <Radio className="w-5 h-5 text-[#9E587E]" />;
    case 'brown-noise':
      return <Volume2 className="w-5 h-5 text-[#7D5B42]" />;
    case 'white-noise':
      return <Radio className="w-5 h-5 text-[#4F6276]" />;
    case 'rain':
      return <CloudRain className="w-5 h-5 text-[#3E657E]" />;
    case 'ocean-waves':
      return <Waves className="w-5 h-5 text-[#366E72]" />;
  }
}

export const SoundscapePlayerView: React.FC<SoundscapePlayerViewProps> = ({
  category,
  onBack,
}) => {
  const tracks = category.tracks;
  const [selectedTrackId, setSelectedTrackId] = useState<string>(tracks[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number | null>(null);
  const [volume, setVolume] = useState(0.7);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState(0.7);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const backButtonRef = useRef<HTMLButtonElement | null>(null);
  const loadTokenRef = useRef(0);
  const autoPlayOnSwitchRef = useRef(false);
  const isScrubbingRef = useRef(false);

  const activeTrack = tracks.find((t) => t.id === selectedTrackId) ?? tracks[0];

  const syncAudioVolume = (audio: HTMLAudioElement, targetVol: number) => {
    const safeVol = clampVolume(targetVol);
    try {
      audio.volume = safeVol;
    } catch {
      // Some mobile browsers (iOS Safari) treat audio.volume as read-only
    }
    audio.muted = safeVol === 0;
  };

  useEffect(() => {
    backButtonRef.current?.focus();
  }, [category.id]);

  // Ensure volume stays synced to the HTMLAudioElement
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    syncAudioVolume(audio, volume);
  }, [volume]);

  // Reset track selection when category changes
  useEffect(() => {
    setSelectedTrackId(tracks[0]?.id ?? '');
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(null);
    setAudioError(null);
    autoPlayOnSwitchRef.current = false;
  }, [category.id, tracks]);

  // Load selected audio track cleanly, stopping any previous track first
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;

    const currentToken = ++loadTokenRef.current;
    const shouldStartImmediately = autoPlayOnSwitchRef.current;
    autoPlayOnSwitchRef.current = false;

    audio.pause();
    audio.currentTime = 0;
    setCurrentTime(0);
    setDuration(null);
    setAudioError(null);
    setIsPlaying(false);
    setIsBuffering(true);

    audio.src = activeTrack.audioSrc;
    syncAudioVolume(audio, volume);
    audio.load();

    if (shouldStartImmediately) {
      void audio
        .play()
        .then(() => {
          if (loadTokenRef.current !== currentToken) return;
          setIsPlaying(true);
          setIsBuffering(false);
        })
        .catch((err: unknown) => {
          if (loadTokenRef.current !== currentToken) return;
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setIsPlaying(false);
          setIsBuffering(false);
          setAudioError(
            `Could not play "${activeTrack.title}". Check that the audio file loaded properly and try pressing Play again.`
          );
        });
    }

    return () => {
      audio.pause();
    };
    // Intentionally keyed to activeTrack.id / audioSrc; volume is synced by its own effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTrack?.id, activeTrack?.audioSrc]);

  // Clean up audio element completely when leaving full-screen player
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      loadTokenRef.current += 1;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    };
  }, []);

  // Allow Escape key to return to Category Selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const handleTogglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;

    setAudioError(null);

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    // If audio previously errored or has no active src, reload src cleanly first
    if (audio.error || !audio.currentSrc) {
      audio.src = activeTrack.audioSrc;
      audio.load();
    }

    setIsBuffering(true);
    const currentToken = loadTokenRef.current;
    try {
      await audio.play();
      if (loadTokenRef.current !== currentToken) return;
      setIsPlaying(true);
      setIsBuffering(false);
    } catch (err) {
      if (loadTokenRef.current !== currentToken) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setIsPlaying(false);
      setIsBuffering(false);
      setAudioError(
        `Unable to play "${activeTrack.title}". Please verify your browser allows audio playback and try again.`
      );
    }
  };

  const handleStop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
  };

  const handleSelectTrack = (trackId: string) => {
    if (trackId === activeTrack?.id) {
      void handleTogglePlayPause();
      return;
    }
    autoPlayOnSwitchRef.current = true;
    setSelectedTrackId(trackId);
  };

  const handleSeek = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(nextTime)) return;
    const bounded = Math.max(0, Math.min(duration ?? nextTime, nextTime));
    audio.currentTime = bounded;
    setCurrentTime(bounded);
  };

  const handleVolumeChange = (next: number) => {
    const clamped = clampVolume(next);
    setVolume(clamped);
    if (clamped > 0) {
      setLastNonZeroVolume(clamped);
    }
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      setLastNonZeroVolume(volume);
      handleVolumeChange(0);
    } else {
      handleVolumeChange(lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.7);
    }
  };

  const handleBackClick = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    onBack();
  };

  const progressPercent = calculateProgressPercent(currentTime, duration);
  const volumePercent = Math.round(volume * 100);
  const canSeek = typeof duration === 'number' && Number.isFinite(duration) && duration > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${category.name} soundscape player`}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain text-[#1F2430]"
    >
      {/* Dedicated Category Full-Screen Visual Environment (always visible) */}
      <SoundscapeVisualizer categoryId={category.id} isPlaying={isPlaying} />

      {/* Hidden HTML5 Audio Element */}
      <audio
        ref={audioRef}
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) && d > 0 ? d : null);
          setIsBuffering(false);
        }}
        onCanPlay={() => {
          setIsBuffering(false);
        }}
        onWaiting={() => {
          setIsBuffering(true);
        }}
        onTimeUpdate={(e) => {
          if (isScrubbingRef.current) return;
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onEnded={(e) => {
          e.currentTarget.pause();
          const outcome = resolveTrackCompletion(tracks, activeTrack?.id ?? '', false);
          if (outcome.resetToStart) {
            e.currentTarget.currentTime = 0;
            setCurrentTime(0);
          }
          setIsPlaying(false);
          setIsBuffering(false);
        }}
        onError={() => {
          setIsPlaying(false);
          setIsBuffering(false);
          setDuration(null);
          setAudioError(
            `We couldn't load "${activeTrack?.title ?? 'this track'}". Try selecting another track or returning later.`
          );
        }}
      />

      <div className="relative z-10 min-h-full w-full flex flex-col justify-between gap-3 sm:gap-5 [@media(max-height:560px)]:gap-2">
        {/* Top Navigation & Category Header */}
        <header className="w-full max-w-4xl lg:max-w-3xl xl:max-w-[860px] mx-auto px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-6 lg:pt-7 [@media(max-height:560px)]:pt-2">
          <div className="rounded-2xl bg-white/82 backdrop-blur-md border border-[#1F2430]/10 px-3 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-3 card-elevated">
            <button
              ref={backButtonRef}
              type="button"
              onClick={handleBackClick}
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8F7FC] hover:bg-[#EAE8F7] text-sm font-semibold text-[#1F2430] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-9 h-9 rounded-xl ${category.badgeBg} flex items-center justify-center shrink-0`}
              >
                {renderCategoryIcon(category.id)}
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-semibold text-[#1F2430] truncate">
                  {category.name}
                </h1>
                <p className="text-[11px] sm:text-xs text-[#555B6E] truncate">{category.tagline}</p>
              </div>
            </div>

            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#F8F7FC] border border-[#1F2430]/10 text-xs font-semibold text-[#4A437A] shrink-0">
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
            </span>
          </div>
        </header>

        {/* Center Breathing Focal Space (keeps full-screen visuals open & visible) */}
        <div className="flex-1 flex items-center justify-center px-3 sm:px-6 py-2 sm:py-4 [@media(max-height:520px)]:py-1 pointer-events-none">
          <div className="max-w-md lg:max-w-lg w-full text-center space-y-1.5 sm:space-y-2 rounded-3xl bg-white/65 backdrop-blur-md border border-white/75 px-5 sm:px-6 lg:px-8 py-4 sm:py-5 lg:py-6 [@media(max-height:520px)]:py-3 shadow-sm">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#4A437A]">
              <Music2 className="w-3.5 h-3.5" />
              <span>{isPlaying ? 'Now Playing' : 'Selected Track'}</span>
              {isPlaying && (
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                  <span
                    className="w-1 h-2 bg-[#4A437A] rounded-full animate-bounce"
                    style={{ animationDuration: '900ms' }}
                  />
                  <span
                    className="w-1 h-3 bg-[#4A437A] rounded-full animate-bounce"
                    style={{ animationDuration: '700ms', animationDelay: '150ms' }}
                  />
                  <span
                    className="w-1 h-2 bg-[#4A437A] rounded-full animate-bounce"
                    style={{ animationDuration: '850ms', animationDelay: '300ms' }}
                  />
                </span>
              )}
            </div>

            <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#1F2430]">
              {activeTrack?.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#555B6E] leading-relaxed [@media(max-height:460px)]:hidden">
              {activeTrack?.subtitle}
            </p>
          </div>
        </div>

        {/* Bottom Frosted Playback & Track Controls */}
        <section
          aria-label="Soundscape playback controls"
          className="w-full max-w-4xl lg:max-w-3xl xl:max-w-[860px] mx-auto px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-6 lg:pb-7 [@media(max-height:560px)]:pb-3"
        >
          <div className="rounded-3xl bg-white/90 backdrop-blur-lg border border-[#1F2430]/10 p-3.5 sm:p-5 lg:p-6 space-y-3.5 sm:space-y-4 card-elevated">
          {audioError && (
            <div
              role="alert"
              className="rounded-2xl bg-[#F9E5DA] border border-[#EFB99A] px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#1F2430]"
            >
              <AlertCircle className="w-4 h-4 text-[#7A3528] shrink-0 mt-0.5" />
              <p>{audioError}</p>
            </div>
          )}

          {/* Category Tracks List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#555B6E]">
              <span>Tracks in {category.name}</span>
              <span className="tabular-nums">
                {tracks.findIndex((t) => t.id === activeTrack?.id) + 1} / {tracks.length}
              </span>
            </div>
            <div
              className="flex flex-wrap items-center gap-2"
              role="listbox"
              aria-label={`${category.name} tracks`}
            >
              {tracks.map((track) => {
                const isSelected = track.id === activeTrack?.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTrack(track.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors border text-left ${
                      isSelected
                        ? 'bg-[#4A437A] text-white border-[#4A437A]'
                        : 'bg-[#F8F7FC] hover:bg-[#EAE8F7] text-[#1F2430] border-[#1F2430]/10'
                    }`}
                  >
                    {track.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seekable Progress Bar & Real Audio Duration */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-[#555B6E]">
              <span className="font-mono tabular-nums text-[#1F2430]" data-testid="audio-elapsed">
                {formatAudioTime(currentTime)}
              </span>
              <span className="text-[11px] font-medium">
                {isBuffering ? 'Loading audio...' : isPlaying ? 'Playing' : 'Paused'}
              </span>
              <span className="font-mono tabular-nums text-[#1F2430]" data-testid="audio-duration">
                {formatAudioTime(duration)}
              </span>
            </div>
            <div className="relative flex items-center min-h-[44px]">
              <input
                type="range"
                aria-label="Seek audio position"
                min={0}
                max={canSeek ? duration : 0}
                step={0.1}
                value={canSeek ? Math.min(currentTime, duration) : 0}
                disabled={!canSeek}
                onPointerDown={() => {
                  isScrubbingRef.current = true;
                }}
                onPointerUp={() => {
                  isScrubbingRef.current = false;
                }}
                onChange={(e) => handleSeek(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #4A437A ${progressPercent}%, #EAE8F7 ${progressPercent}%)`,
                }}
                className="heartsync-range w-full h-2.5 rounded-full appearance-none cursor-pointer accent-[#4A437A] disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Primary Play/Pause, Stop & Volume Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#1F2430]/10">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleTogglePlayPause()}
                aria-label={
                  isPlaying
                    ? `Pause ${activeTrack?.title ?? category.name}`
                    : `Play ${activeTrack?.title ?? category.name}`
                }
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#4A437A] hover:bg-[#3C3665] text-white text-sm font-semibold transition-colors shrink-0"
              >
                {isBuffering && !isPlaying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
                <span>{isPlaying ? 'Pause' : currentTime > 0 ? 'Resume' : 'Play'}</span>
              </button>

              {(isPlaying || currentTime > 0) && (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Stop and reset track"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F9E5DA] hover:bg-[#EFB99A]/50 text-[#1F2430] text-xs sm:text-sm font-semibold transition-colors shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto sm:flex-1 sm:min-w-[200px] sm:max-w-xs min-h-[44px]">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={volumePercent === 0 ? 'Unmute audio' : 'Mute audio'}
                className="w-11 h-11 rounded-xl bg-[#F8F7FC] hover:bg-[#EAE8F7] flex items-center justify-center text-[#1F2430] transition-colors shrink-0"
              >
                {volumePercent === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                aria-label="Audio volume"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #4A437A ${volumePercent}%, #EAE8F7 ${volumePercent}%)`,
                }}
                className="heartsync-range flex-1 h-2.5 rounded-full appearance-none accent-[#4A437A] cursor-pointer"
              />
              <span className="text-xs font-mono tabular-nums text-[#555B6E] w-10 text-right shrink-0">
                {volumePercent}%
              </span>
            </div>
          </div>
          </div>
        </section>
      </div>
    </div>
  );
};

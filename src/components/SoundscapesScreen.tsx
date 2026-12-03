import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CloudRain,
  Headphones,
  Radio,
  Volume2,
  Waves,
} from 'lucide-react';
import {
  getSoundscapeCategory,
  getTotalSoundscapeTrackCount,
  SOUNDSCAPE_CATEGORIES,
  type SoundscapeCategoryId,
} from '../lib/soundscapesData';
import type { ScreenId } from '../lib/types';
import { SanctuarySubNav } from './SanctuarySubNav';
import { SoundscapePlayerView } from './SoundscapePlayerView';

interface SoundscapesScreenProps {
  onNavigate: (screen: ScreenId) => void;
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

function renderCategoryIllustration(id: SoundscapeCategoryId) {
  switch (id) {
    case 'pink-noise':
      return (
        <svg viewBox="0 0 132 42" className="w-28 h-9 text-[#9E587E]/65" aria-hidden="true">
          <path
            d="M4 22 Q 18 8, 34 22 T 64 22 T 94 22 T 128 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M10 30 Q 26 20, 42 30 T 74 30 T 106 30 T 124 27"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.55"
          />
          <circle cx="24" cy="10" r="2.2" fill="currentColor" opacity="0.6" />
          <circle cx="84" cy="12" r="1.8" fill="currentColor" opacity="0.5" />
          <circle cx="112" cy="10" r="2.4" fill="currentColor" opacity="0.65" />
        </svg>
      );
    case 'brown-noise':
      return (
        <svg viewBox="0 0 132 42" className="w-28 h-9 text-[#7D5B42]/65" aria-hidden="true">
          <path
            d="M4 27 C 24 8, 46 34, 68 20 C 90 6, 110 30, 128 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M8 34 C 30 22, 52 38, 76 28 C 98 18, 114 34, 126 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      );
    case 'white-noise':
      return (
        <svg viewBox="0 0 132 42" className="w-28 h-9 text-[#4F6276]/65" aria-hidden="true">
          <path
            d="M8 21 V21 M18 14 V28 M28 17 V25 M38 11 V31 M48 15 V27 M58 9 V33 M68 14 V28 M78 12 V30 M88 17 V25 M98 11 V31 M108 15 V27 M118 18 V24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 132 42" className="w-28 h-9 text-[#3E657E]/70" aria-hidden="true">
          <path
            d="M28 15 A 10 10 0 0 1 46 11 A 12 12 0 0 1 68 12 A 9 9 0 0 1 82 20 H28 Z"
            fill="currentColor"
            opacity="0.22"
          />
          <path
            d="M26 24 L21 36 M44 23 L39 35 M62 25 L57 37 M80 23 L75 35 M98 20 L93 32 M114 14 L109 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ocean-waves':
      return (
        <svg viewBox="0 0 132 42" className="w-28 h-9 text-[#366E72]/70" aria-hidden="true">
          <path
            d="M4 24 Q 22 8, 42 22 T 82 22 T 128 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
          <path
            d="M8 33 Q 30 22, 52 31 T 96 31 T 126 27"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.6"
          />
        </svg>
      );
  }
}

export const SoundscapesScreen: React.FC<SoundscapesScreenProps> = ({ onNavigate }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<SoundscapeCategoryId | null>(null);

  const selectedCategory = selectedCategoryId ? getSoundscapeCategory(selectedCategoryId) : null;
  const totalTracks = getTotalSoundscapeTrackCount();

  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-28 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center justify-between gap-3 pb-2 border-b border-[#1F2430]/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('sanctuary')}
            aria-label="Back to Digital Sanctuary"
            className="w-11 h-11 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 flex items-center justify-center text-[#1F2430] transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#4A437A]">
              Digital Sanctuary · Audio
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[#1F2430]">
              Soundscapes
            </h1>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EAE8F7] text-xs font-semibold text-[#4A437A]">
          <Headphones className="w-3.5 h-3.5" />
          <span>5 categories · {totalTracks} tracks</span>
        </span>
      </header>

      <SanctuarySubNav active="soundscapes" onNavigate={onNavigate} />

      <p className="text-sm sm:text-base text-[#555B6E] max-w-2xl leading-relaxed">
        Choose one of five calm listening spaces below. Each category opens a dedicated full-screen
        soundscape experience with curated audio tracks and soothing ambient visuals.
      </p>

      {/* 5 Distinct Soundscape Category Cards (2+2+1 on Tablet, equal-width centered 3+2 on Laptop/Desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:flex lg:flex-wrap lg:justify-center lg:gap-6">
        {SOUNDSCAPE_CATEGORIES.map((category, idx) => {
          const tabletSpan = idx === 4 ? 'sm:col-span-2' : '';
          const trackCount = category.tracks.length;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategoryId(category.id)}
              className={`${tabletSpan} lg:w-[calc((100%-3rem)/3)] group text-left rounded-3xl ${category.cardBg} border ${category.cardBorder} hover:border-[#4A437A]/55 p-6 lg:p-7 flex flex-col justify-between gap-5 lg:gap-6 card-elevated transition-all duration-200 motion-safe:hover:-translate-y-0.5`}
            >
              <div className="space-y-3.5 w-full">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-white/90 flex items-center justify-center shrink-0 shadow-xs transition-transform duration-300 motion-safe:group-hover:scale-105">
                    {renderCategoryIcon(category.id)}
                  </div>
                  <div className="transition-transform duration-500 motion-safe:group-hover:translate-x-0.5">
                    {renderCategoryIllustration(category.id)}
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                    {category.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/80 border border-[#1F2430]/10 text-xs font-semibold text-[#4A437A] whitespace-nowrap">
                    {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#555B6E]">{category.tagline}</p>
                <p className="text-sm text-[#1F2430]/85 leading-relaxed">{category.description}</p>
              </div>

              <div className="w-full inline-flex items-center justify-between gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-white/90 group-hover:bg-[#4A437A] text-[#1F2430] group-hover:text-white text-sm font-semibold transition-colors">
                <span>Open {category.name}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Dedicated Full-Screen Listening Experience */}
      {selectedCategory && (
        <SoundscapePlayerView
          category={selectedCategory}
          onBack={() => setSelectedCategoryId(null)}
        />
      )}
    </div>
  );
};

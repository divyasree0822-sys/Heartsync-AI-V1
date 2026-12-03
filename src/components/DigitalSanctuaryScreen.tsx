import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ScreenId } from '../lib/types';
import { FeatureIllustration } from './WellbeingIllustrations';

interface DigitalSanctuaryScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

export const DigitalSanctuaryScreen: React.FC<DigitalSanctuaryScreenProps> = ({ onNavigate }) => {
  const sections: Array<{
    id: ScreenId;
    feature: 'grounding' | 'soundscapes' | 'games';
    title: string;
    subtitle: string;
    description: string;
    highlights: string[];
    actionLabel: string;
    bg: string;
    border: string;
  }> = [
    {
      id: 'grounding-overview',
      feature: 'grounding',
      title: 'Grounding Activities',
      subtitle: '4 sensory exercises',
      description:
        'Step-by-step sensory resets—5-4-3-2-1, 3-3-3 Grounding, Texture Exploration, and Nature Observation—to help anchor attention at your own pace.',
      highlights: ['5-4-3-2-1', '3-3-3', 'Texture', 'Nature'],
      actionLabel: 'Open Grounding',
      bg: 'bg-[#9CC5A8]/24',
      border: 'border-[#9CC5A8]/70',
    },
    {
      id: 'soundscapes',
      feature: 'soundscapes',
      title: 'Soundscapes',
      subtitle: '5 categories · 5 audio tracks',
      description:
        'Listen to Pink Noise, Brown Noise, White Noise, Rain, and Ocean Waves with curated audio tracks and calming full-screen ambient visuals.',
      highlights: ['Pink', 'Brown', 'White', 'Rain', 'Ocean'],
      actionLabel: 'Open Soundscapes',
      bg: 'bg-[#DDEBF5]/90',
      border: 'border-[#8DB8D8]/75',
    },
    {
      id: 'games',
      feature: 'games',
      title: 'Games & Puzzles',
      subtitle: '3 games · 2 levels each',
      description:
        'Memory Game, Pattern Puzzles, and Word Connect—each with independent Easy and Medium progression for a calm study break.',
      highlights: ['Memory', 'Patterns', 'Word Connect'],
      actionLabel: 'Open Games',
      bg: 'bg-[#EAE8F7]/90',
      border: 'border-[#B9B3E6]/75',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center gap-3 pb-3 border-b border-[#1F2430]/10">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Back to Home Dashboard"
          className="w-11 h-11 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 flex items-center justify-center text-[#1F2430] transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#4A437A]">
            Independent Wellbeing Space
          </p>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[#1F2430]">
            Digital Sanctuary
          </h1>
        </div>
      </header>

      <p className="text-sm sm:text-base text-[#555B6E] max-w-2xl leading-relaxed">
        Step away from talking whenever you want a quieter break. Choose Grounding Activities,
        Soundscapes, or Games & Puzzles—each works independently with no saved tracking.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
        {sections.map((section) => (
          <div
            key={section.id}
            className={`rounded-3xl ${section.bg} border ${section.border} p-6 lg:p-7 flex flex-col justify-between gap-5 lg:gap-6 card-elevated card-interactive`}
          >
            <div className="space-y-3.5 lg:space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#555B6E]">{section.subtitle}</span>
              </div>
              <FeatureIllustration feature={section.feature} className="w-full h-24 lg:h-28" />
              <div className="space-y-2">
                <h2 className="font-display text-xl lg:text-[22px] font-semibold text-[#1F2430]">
                  {section.title}
                </h2>
                <p className="text-sm text-[#555B6E] leading-relaxed">{section.description}</p>
              </div>
              <p className="text-xs font-medium text-[#4A437A]">
                {section.highlights.join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(section.id)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{section.actionLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

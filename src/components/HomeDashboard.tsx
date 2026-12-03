import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { COMPANION_MODES, COMPANION_MODE_LIST } from '../lib/companionConfig';
import type { CompanionMode, ScreenId } from '../lib/types';
import { HeartSyncLogo } from './HeartSyncLogo';
import { FeatureIllustration, PersonaAvatar } from './WellbeingIllustrations';

interface HomeDashboardProps {
  activeMode: CompanionMode;
  messageCount: number;
  preferredName?: string;
  onSelectMode: (mode: CompanionMode) => void;
  onNavigate: (screen: ScreenId) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  activeMode,
  messageCount,
  preferredName,
  onSelectMode,
  onNavigate,
}) => {
  const modeInfo = COMPANION_MODES[activeMode];
  const trimmedName = preferredName?.trim();

  const coreSpaces: Array<{
    id: ScreenId;
    feature: 'companion' | 'grounding' | 'games' | 'soundscapes';
    title: string;
    meta: string;
    description: string;
    cta: string;
    bg: string;
    border: string;
  }> = [
    {
      id: 'chat',
      feature: 'companion',
      title: 'AI Companion',
      meta: `4 personas · ${messageCount > 0 ? `${messageCount} in session` : 'Ready'}`,
      description:
        'Talk freely in Normal, Friend, Sibling, or Mentor style across English, Hindi, and Telugu.',
      cta: `Open ${modeInfo.title.replace(' Mode', '')} Chat`,
      bg: 'bg-[#EAE8F7]/80',
      border: 'border-[#B9B3E6]/75',
    },
    {
      id: 'grounding-overview',
      feature: 'grounding',
      title: 'Grounding Techniques',
      meta: '4 sensory exercises · ~2–3 min',
      description:
        '5-4-3-2-1, 3-3-3 Grounding, Texture Exploration, and Nature Observation at your own pace.',
      cta: 'Explore Grounding',
      bg: 'bg-[#9CC5A8]/22',
      border: 'border-[#9CC5A8]/70',
    },
    {
      id: 'soundscapes',
      feature: 'soundscapes',
      title: 'Soundscapes',
      meta: '5 categories · 5 audio tracks',
      description:
        'Unwind with Pink Noise, Brown Noise, White Noise, Rain, and Ocean Waves plus calming visuals.',
      cta: 'Listen to Soundscapes',
      bg: 'bg-[#DDEBF5]/85',
      border: 'border-[#8DB8D8]/75',
    },
    {
      id: 'games',
      feature: 'games',
      title: 'Games & Puzzles',
      meta: '3 mindful games · 2 levels each',
      description:
        'Memory Match, Pattern Puzzles, and Word Connect for a calm, low-pressure mental break.',
      cta: 'Open Games',
      bg: 'bg-[#F9E5DA]/85',
      border: 'border-[#EFB99A]/80',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-5 md:pt-7 lg:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-7 lg:space-y-8">
      {/* Warm Welcome Banner */}
      <section
        aria-label="Welcome header"
        className="rounded-3xl bg-gradient-to-br from-[#FAF7F2] via-[#FFFFFF] to-[#EAE8F7]/65 border border-[#B9B3E6]/50 p-5 sm:p-7 lg:p-8 xl:p-9 card-elevated"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 lg:gap-10">
          <div className="space-y-2.5 lg:space-y-3 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="md:hidden shrink-0">
                <HeartSyncLogo size={34} />
              </div>
              <p className="text-xs lg:text-[13px] font-semibold tracking-wide text-[#4A437A]">
                HeartSync AI · A space to express. A companion to reflect.
              </p>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl md:text-[34px] lg:text-[38px] xl:text-[40px] font-semibold text-[#1F2430] leading-[1.15] lg:leading-[1.12]">
              {trimmedName
                ? `${getGreeting()}, ${trimmedName}.`
                : `${getGreeting()} — take a gentle pause.`}
            </h1>
            <p className="text-sm sm:text-[15px] lg:text-base text-[#555B6E] leading-relaxed max-w-xl">
              Whether you want to talk something through or step into the Digital Sanctuary for a
              quiet break, everything here moves at your pace with no saved history.
            </p>
          </div>

          <div className="flex flex-col min-[420px]:flex-row flex-wrap sm:flex-nowrap items-stretch min-[420px]:items-center gap-2.5 lg:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] lg:min-h-[48px] px-5 lg:px-6 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open AI Companion</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sanctuary')}
              className="inline-flex items-center justify-center min-h-[46px] lg:min-h-[48px] px-4 lg:px-5 py-2.5 rounded-2xl bg-white border border-[#1F2430]/12 text-[#1F2430] text-sm font-semibold hover:bg-[#F9E5DA]/55 transition-colors whitespace-nowrap shrink-0"
            >
              Digital Sanctuary
            </button>
          </div>
        </div>

        {/* Quick Persona Selector Bar */}
        <div className="mt-5 lg:mt-6 pt-4 lg:pt-5 border-t border-[#1F2430]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 lg:gap-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs lg:text-[13px] text-[#555B6E]">
            <span className="font-semibold text-[#1F2430]">Active companion style:</span>
            <span>{modeInfo.title} · {modeInfo.screenLabel}</span>
          </div>

          <div
            role="group"
            aria-label="Select active companion persona"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-1.5 lg:gap-2 sm:w-auto"
          >
            {COMPANION_MODE_LIST.map((item) => {
              const isSelected = item.id === activeMode;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMode(item.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center justify-center gap-1.5 lg:gap-2 min-h-[44px] sm:min-h-[40px] lg:min-h-[42px] rounded-xl px-2.5 lg:px-3.5 py-1.5 border text-xs lg:text-[13px] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] ${
                    isSelected
                      ? 'bg-white border-[#4A437A] text-[#1F2430] font-semibold shadow-xs'
                      : 'bg-white/65 border-[#1F2430]/8 text-[#555B6E] hover:bg-white hover:text-[#1F2430] font-medium'
                  }`}
                >
                  <PersonaAvatar mode={item.id} size={20} className="shrink-0 hidden sm:block" />
                  <span>{item.title.replace(' Mode', '')}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core 4 Features Discovery Grid */}
      <section aria-labelledby="spaces-heading" className="space-y-4 lg:space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="spaces-heading" className="font-display text-xl sm:text-2xl lg:text-[26px] font-semibold text-[#1F2430]">
              Explore HeartSync Spaces
            </h2>
            <p className="text-xs sm:text-sm lg:text-[15px] text-[#555B6E] mt-0.5">
              Four calm pillars designed for student reflection, sensory grounding, and unhurried focus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('modes')}
            className="text-xs sm:text-sm font-semibold text-[#4A437A] hover:underline whitespace-nowrap min-h-[36px] inline-flex items-center"
          >
            Compare 4 Companion Modes →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
          {coreSpaces.map((space) => (
            <button
              key={space.id}
              type="button"
              onClick={() => onNavigate(space.id)}
              aria-label={`Open ${space.title}: ${space.meta}`}
              className={`group text-left rounded-3xl ${space.bg} border ${space.border} p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5 lg:gap-6 card-elevated card-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A]`}
            >
              <div className="flex items-start justify-between gap-4 lg:gap-5">
                <div className="space-y-2 min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#555B6E]">{space.meta}</p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1F2430]">
                    {space.title}
                  </h3>
                  <p className="text-sm lg:text-[15px] text-[#1F2430]/80 leading-relaxed max-w-md">
                    {space.description}
                  </p>
                </div>
                <FeatureIllustration
                  feature={space.feature}
                  className="hidden min-[380px]:block w-20 h-16 sm:w-28 sm:h-22 lg:w-32 lg:h-24 shrink-0"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1F2430]/8">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A437A]">
                  <span>{space.cta}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Honest Boundaries & Privacy Strip */}
      <section className="rounded-2xl bg-[#F3E6EF]/75 border border-[#DFC2D7] px-5 lg:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#4A437A] shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs sm:text-sm text-[#1F2430] leading-relaxed">
            HeartSync AI is a supportive digital companion—not a therapist, medical tool, or crisis
            service. Chats stay in temporary browser session memory only.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="text-xs sm:text-sm font-semibold text-[#4A437A] hover:underline whitespace-nowrap shrink-0 self-start sm:self-center min-h-[44px] flex items-center"
        >
          Privacy & Support Info
        </button>
      </section>
    </div>
  );
};

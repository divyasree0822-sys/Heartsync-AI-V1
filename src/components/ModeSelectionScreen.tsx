import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { COMPANION_MODE_LIST } from '../lib/companionConfig';
import type { CompanionMode, ScreenId } from '../lib/types';
import { PersonaAvatar } from './WellbeingIllustrations';

interface ModeSelectionScreenProps {
  activeMode: CompanionMode;
  onSelectMode: (mode: CompanionMode) => void;
  onBack: (screen: ScreenId) => void;
}

export const ModeSelectionScreen: React.FC<ModeSelectionScreenProps> = ({
  activeMode,
  onSelectMode,
  onBack,
}) => {
  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center justify-between gap-4 pb-3 border-b border-[#1F2430]/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onBack('chat')}
            aria-label="Back to AI Companion chat"
            className="w-11 h-11 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 flex items-center justify-center text-[#1F2430] transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#4A437A]">
              AI Companion · 4 Personas
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[#1F2430]">
              Choose Conversation Mode
            </h1>
          </div>
        </div>
      </header>

      <p className="text-sm sm:text-base text-[#555B6E] max-w-2xl leading-relaxed">
        Pick the conversation style that feels right for this moment, or switch anytime inside AI
        Companion. Each persona keeps its own separate temporary session.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        {COMPANION_MODE_LIST.map((mode) => {
          const isSelected = mode.id === activeMode;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelectMode(mode.id)}
              className={`group text-left rounded-3xl p-6 lg:p-7 border transition-all flex flex-col justify-between gap-5 lg:gap-6 card-elevated card-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] ${
                isSelected
                  ? `${mode.accentBg} border-[#4A437A] ring-2 ring-[#4A437A]/20`
                  : 'bg-white border-[#1F2430]/10 hover:bg-[#FAF7F2]/80'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <PersonaAvatar mode={mode.id} size={56} className="shrink-0 shadow-xs rounded-2xl" />
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                        {mode.title}
                      </h2>
                      <p className="text-xs font-medium text-[#555B6E] mt-0.5">
                        {mode.screenLabel}
                      </p>
                    </div>
                  </div>
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A437A] whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-[#555B6E] group-hover:text-[#4A437A] whitespace-nowrap shrink-0">
                      Select
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#1F2430]/90 leading-relaxed">{mode.description}</p>

                <div className="rounded-2xl bg-[#FAF7F2] border border-[#1F2430]/8 px-4 py-3">
                  <p className="text-xs italic text-[#555B6E] leading-relaxed">{mode.sampleTone}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1F2430]/8 flex items-center justify-between gap-2 text-xs text-[#555B6E]">
                <span className="truncate">{mode.boundaryNote}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#4A437A] whitespace-nowrap shrink-0">
                  <span>Open Chat</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

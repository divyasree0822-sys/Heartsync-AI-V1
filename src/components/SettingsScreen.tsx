import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Info,
  LockKeyhole,
  MessageCircleHeart,
  PhoneCall,
  Sliders,
  Trash2,
} from 'lucide-react';
import { COMPANION_MODE_LIST, INDIA_HELPLINES } from '../lib/companionConfig';
import type { AppPreferences, CompanionMode, LanguageHint, ScreenId } from '../lib/types';
import { PersonaAvatar } from './WellbeingIllustrations';

interface SettingsScreenProps {
  activeMode: CompanionMode;
  preferences: AppPreferences;
  messageCount: number;
  onSelectMode: (mode: CompanionMode) => void;
  onUpdatePreferences: (next: AppPreferences) => void;
  onClearConversation: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  activeMode,
  preferences,
  messageCount,
  onSelectMode,
  onUpdatePreferences,
  onClearConversation,
  onNavigate,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedFeedback, setClearedFeedback] = useState(false);

  const handleConfirmClear = () => {
    onClearConversation();
    setConfirmClear(false);
    setClearedFeedback(true);
    window.setTimeout(() => setClearedFeedback(false), 3000);
  };

  const languageOptions: Array<{ id: LanguageHint; label: string }> = [
    { id: 'auto', label: 'Auto (English, Hindi & Telugu)' },
    { id: 'en', label: 'English' },
    { id: 'hi', label: 'हिन्दी (Hindi)' },
    { id: 'te', label: 'తెలుగు (Telugu)' },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center gap-3 pb-2 border-b border-[#1F2430]/10">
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
            Transparency & Controls
          </p>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[#1F2430]">
            Settings & Privacy
          </h1>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 items-start">
        {/* Left Column: Conversation Style & Preferences */}
        <div className="space-y-6 lg:space-y-7">
          <section className="rounded-3xl bg-white border border-[#1F2430]/10 p-6 lg:p-7 space-y-4 card-elevated">
            <div className="flex items-center gap-2.5">
              <MessageCircleHeart className="w-5 h-5 text-[#4A437A]" />
              <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                Conversation Style
              </h2>
            </div>
            <p className="text-sm text-[#555B6E]">
              Choose which persona card opens first when you enter AI Companion.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COMPANION_MODE_LIST.map((mode) => {
                const selected = activeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onSelectMode(mode.id)}
                    aria-pressed={selected}
                    aria-label={`${mode.title}: ${mode.screenLabel}`}
                    className={`text-left rounded-2xl p-4 border transition-colors flex items-start justify-between gap-3 ${
                      selected
                        ? `${mode.accentBg} border-[#4A437A] text-[#1F2430]`
                        : 'bg-[#F8F7FC] border-[#1F2430]/10 text-[#1F2430] hover:bg-[#EAE8F7]/45'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PersonaAvatar mode={mode.id} size={36} className="shrink-0 rounded-xl" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm">{mode.title}</p>
                        <p className="text-xs text-[#555B6E] mt-0.5 line-clamp-1">{mode.screenLabel}</p>
                      </div>
                    </div>
                    {selected && <Check className="w-4 h-4 text-[#4A437A] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl bg-white border border-[#1F2430]/10 p-6 lg:p-7 space-y-5 card-elevated">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-5 h-5 text-[#4A437A]" />
              <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                Language & Comfort
              </h2>
            </div>

            <div className="space-y-2">
              <label htmlFor="language-select" className="block text-sm font-medium text-[#1F2430]">
                Companion Language Preference
              </label>
              <select
                id="language-select"
                value={preferences.languageHint}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...preferences,
                    languageHint: e.target.value as LanguageHint,
                  })
                }
                className="w-full min-h-[44px] rounded-xl bg-[#F8F7FC] border border-[#1F2430]/15 px-4 py-2.5 text-sm text-[#1F2430] focus:border-[#4A437A]"
              >
                {languageOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 pt-1">
              <label className="flex items-center justify-between gap-4 min-h-[44px] cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-[#1F2430]">
                    Gentle activity chimes
                  </span>
                  <span className="block text-xs text-[#555B6E]">
                    Soft audio cue during grounding & games
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.gentleSoundFx}
                  onChange={(e) =>
                    onUpdatePreferences({ ...preferences, gentleSoundFx: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#4A437A] rounded cursor-pointer"
                />
              </label>

              <div className="h-px bg-[#1F2430]/10" />

              <label className="flex items-center justify-between gap-4 min-h-[44px] cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-[#1F2430]">Reduced motion</span>
                  <span className="block text-xs text-[#555B6E]">
                    Minimises card slide & screen animations
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.reducedMotion}
                  onChange={(e) =>
                    onUpdatePreferences({ ...preferences, reducedMotion: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#4A437A] rounded cursor-pointer"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Privacy & Limitations */}
        <div className="space-y-6 lg:space-y-7">
          <section className="rounded-3xl bg-[#DDEBF5]/80 border border-[#8DB8D8]/75 p-6 lg:p-7 space-y-4 card-elevated">
            <div className="flex items-center gap-2.5">
              <LockKeyhole className="w-5 h-5 text-[#4A437A]" />
              <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                Privacy & Session Data
              </h2>
            </div>

            <ul className="space-y-2 text-sm text-[#1F2430]/90 leading-relaxed list-disc pl-5">
              <li>
                Conversations stay in temporary browser session memory only and disappear when you
                close or clear.
              </li>
              <li>No permanent chat history, no database storage, and no mandatory login.</li>
              <li>No mood tracking, emotional scoring, streaks, or contact list access.</li>
              <li>
                Messages sent to the AI companion are forwarded to our server-side Gemini API
                route solely to generate your reply.
              </li>
            </ul>

            <div className="pt-2 border-t border-[#1F2430]/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#555B6E]">
                Session messages across all 4 cards:{' '}
                <strong className="text-[#1F2430] font-mono tabular-nums">{messageCount}</strong>
              </span>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#4A437A] text-white text-xs sm:text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear All Session Data</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[44px] px-3.5 rounded-xl bg-white text-[#1F2430] text-xs font-medium hover:bg-[#F8F7FC]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClear}
                    className="min-h-[44px] px-3.5 rounded-xl bg-[#1F2430] text-white text-xs font-semibold hover:bg-[#32394A]"
                  >
                    Confirm Clear
                  </button>
                </div>
              )}
            </div>

            {clearedFeedback && (
              <p role="status" className="text-xs font-semibold text-[#4A437A]">
                Temporary session memory across all 4 personas has been cleared.
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-[#F9E5DA]/80 border border-[#EFB99A]/80 p-6 lg:p-7 space-y-4 card-elevated">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-[#1F2430]" />
              <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                About HeartSync AI & Limitations
              </h2>
            </div>
            <p className="text-sm text-[#1F2430]/90 leading-relaxed">
              HeartSync AI is built for undergraduate and postgraduate students in India seeking a
              calm, non-judgmental space to reflect on exams, family expectations, hostel life,
              friendships, financial worries, and future uncertainty.
            </p>
            <p className="text-sm font-medium text-[#1F2430] leading-relaxed">
              HeartSync AI is NOT a therapist, counsellor, medical professional, diagnostic tool, or
              emergency service, and never replaces human relationships or professional care.
            </p>

            <div className="pt-2 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1F2430]">
                <PhoneCall className="w-4 h-4 text-[#4A437A]" />
                <span>Free & Confidential Support Helplines (India)</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {INDIA_HELPLINES.map((line) => (
                  <div
                    key={line.name}
                    className="rounded-2xl bg-white p-3.5 text-xs flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1F2430]">{line.name}</p>
                      <p className="text-[#555B6E] mt-0.5">{line.note}</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="font-mono font-semibold text-[#4A437A] tabular-nums">
                        {line.number}
                      </p>
                      <p className="text-[#555B6E]">{line.hours}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

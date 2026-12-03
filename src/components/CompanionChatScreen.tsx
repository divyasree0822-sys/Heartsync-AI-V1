import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Globe,
  PhoneCall,
  RotateCw,
  Send,
  Settings,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { COMPANION_MODES, detectSeriousDistress, INDIA_HELPLINES } from '../lib/companionConfig';
import {
  evaluateHorizontalSwipe,
  evaluateWheelSwipe,
  formatMessageCountLabel,
  getAdjacentPersona,
  getPersonaIndex,
  getSlideDirection,
  PERSONA_ORDER,
} from '../lib/personaNavigation';
import type { ChatMessage, CompanionMode, LanguageHint, ScreenId } from '../lib/types';
import { PersonaAvatar } from './WellbeingIllustrations';

interface CompanionChatScreenProps {
  mode: CompanionMode;
  messages: ChatMessage[];
  languageHint: LanguageHint;
  preferredName?: string;
  isLoading: boolean;
  errorMessage: string | null;
  reducedMotion: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onRetryLastMessage: () => Promise<void>;
  onSwitchPersona: (mode: CompanionMode) => void;
  onChangeLanguageHint: (languageHint: LanguageHint) => void;
  onClearConversation: () => void;
  onNavigate: (screen: ScreenId) => void;
}

const MODE_SHORT_LABEL: Record<CompanionMode, string> = {
  normal: 'Normal',
  friend: 'Friend',
  sibling: 'Sibling',
  mentor: 'Mentor',
};

const LANGUAGE_CHOICES: Array<{ id: LanguageHint; label: string; title: string }> = [
  { id: 'auto', label: 'Auto', title: 'Auto-match English, Hindi, or Telugu' },
  { id: 'en', label: 'English', title: 'Prefer English' },
  { id: 'hi', label: 'हिन्दी', title: 'Prefer Hindi / Hinglish' },
  { id: 'te', label: 'తెలుగు', title: 'Prefer Telugu / Tenglish' },
];

export const CompanionChatScreen: React.FC<CompanionChatScreenProps> = ({
  mode,
  messages,
  languageHint,
  preferredName,
  isLoading,
  errorMessage,
  reducedMotion,
  onSendMessage,
  onRetryLastMessage,
  onSwitchPersona,
  onChangeLanguageHint,
  onClearConversation,
  onNavigate,
}) => {
  const [draft, setDraft] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [justCleared, setJustCleared] = useState(false);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const endRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevModeRef = useRef<CompanionMode>(mode);
  const suppressClickRef = useRef(false);
  const lastWheelSwitchAtRef = useRef(0);
  const pointerStartRef = useRef<{
    x: number;
    y: number;
    pointerId: number;
    startedInInput: boolean;
  } | null>(null);

  const modeInfo = COMPANION_MODES[mode];
  const prevPersona = getAdjacentPersona(mode, 'prev');
  const nextPersona = getAdjacentPersona(mode, 'next');
  const activeIndex = getPersonaIndex(mode);
  const progressPercent = ((activeIndex + 1) / PERSONA_ORDER.length) * 100;

  const scrollToLatest = (behavior: ScrollBehavior) => {
    endRef.current?.scrollIntoView({ behavior, block: 'end' });
  };

  useEffect(() => {
    if (prevModeRef.current !== mode) {
      setSlideDirection(getSlideDirection(prevModeRef.current, mode));
      prevModeRef.current = mode;
      setConfirmClearOpen(false);
      setJustCleared(false);
    }
  }, [mode]);

  useEffect(() => {
    if (messages.length > 0 || isLoading || errorMessage) {
      scrollToLatest(reducedMotion ? 'auto' : 'smooth');
    } else if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [messages, isLoading, errorMessage, reducedMotion, mode]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let prevHeight = el.clientHeight;
    const observer = new ResizeObserver(() => {
      const nextHeight = el.clientHeight;
      if (nextHeight !== prevHeight) {
        const distanceFromBottom = el.scrollHeight - (el.scrollTop + prevHeight);
        prevHeight = nextHeight;
        if (distanceFromBottom < 80 && (messages.length > 0 || isLoading)) {
          endRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [messages.length, isLoading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [draft]);

  const switchWithDirection = (target: CompanionMode | null) => {
    if (!target || target === mode) return;
    setSlideDirection(getSlideDirection(mode, target));
    prevModeRef.current = target;
    setConfirmClearOpen(false);
    onSwitchPersona(target);
  };

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const activeTag = (document.activeElement?.tagName || '').toLowerCase();
    if (activeTag === 'textarea' || activeTag === 'input' || activeTag === 'select') {
      return;
    }
    if (e.key === 'ArrowLeft' && prevPersona) {
      e.preventDefault();
      switchWithDirection(prevPersona);
    } else if (e.key === 'ArrowRight' && nextPersona) {
      e.preventDefault();
      switchWithDirection(nextPersona);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    const startedInInput = Boolean(target?.closest('textarea, input, select'));
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      startedInInput,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== e.pointerId || start.startedInInput) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      window.getSelection()?.removeAllRanges();
      if (!reducedMotion) {
        const clamped = Math.max(-28, Math.min(28, dx * 0.25));
        setDragOffsetX(clamped);
      }
    }
  };

  const handlePointerFinish = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    setDragOffsetX(0);

    if (!start || start.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    }

    const swipeDir = evaluateHorizontalSwipe({
      dx,
      dy,
      startedInInteractiveControl: start.startedInInput,
    });

    if (swipeDir === 'next') {
      switchWithDirection(nextPersona);
    } else if (swipeDir === 'prev') {
      switchWithDirection(prevPersona);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const insideInput = Boolean(target?.closest('textarea, input, select'));
    const now = Date.now();
    const wheelDir = evaluateWheelSwipe({
      deltaX: e.deltaX,
      deltaY: e.deltaY,
      insideInput,
      msSinceLastSwitch: now - lastWheelSwitchAtRef.current,
    });

    if (wheelDir === 'next' && nextPersona) {
      lastWheelSwitchAtRef.current = now;
      switchWithDirection(nextPersona);
    } else if (wheelDir === 'prev' && prevPersona) {
      lastWheelSwitchAtRef.current = now;
      switchWithDirection(prevPersona);
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
    setDragOffsetX(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    setDraft('');
    await onSendMessage(trimmed);
  };

  const handleConfirmClear = () => {
    onClearConversation();
    setConfirmClearOpen(false);
    setJustCleared(true);
    window.setTimeout(() => setJustCleared(false), 2600);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit(e);
    }
  };

  const handleComposerFocus = () => {
    if (messages.length > 0) {
      window.setTimeout(() => {
        scrollToLatest(reducedMotion ? 'auto' : 'smooth');
      }, 160);
    }
  };

  const hasDistressNotice = messages.some(
    (m) => m.distressSupport || (m.role === 'user' && detectSeriousDistress(m.text))
  );
  const canRetry = Boolean(
    errorMessage && messages.length > 0 && messages[messages.length - 1].role === 'user' && !isLoading
  );

  return (
    <div
      onKeyDown={handleContainerKeyDown}
      tabIndex={-1}
      className="w-full lg:w-[calc(100%-4rem)] flex-1 min-h-0 flex flex-col bg-[#F8F7FC] focus:outline-none lg:max-w-[1100px] lg:mx-auto lg:my-4 xl:my-5 lg:rounded-3xl lg:border lg:border-[#1F2430]/10 lg:bg-white lg:shadow-[0_10px_32px_rgba(74,67,122,0.06)] lg:overflow-hidden"
    >
      {/* Full-Screen Top Header & Persona Switcher */}
      <div className="shrink-0 bg-white/95 backdrop-blur-md border-b border-[#1F2430]/8">
        <div className="mx-auto w-full max-w-4xl lg:max-w-none px-2.5 min-[360px]:px-3 sm:px-6 lg:px-7 pt-[max(0.625rem,env(safe-area-inset-top))] lg:pt-4 pb-2.5 lg:pb-3 space-y-2.5 [@media(max-height:520px)]:pt-1.5 [@media(max-height:520px)]:pb-1.5 [@media(max-height:520px)]:space-y-1.5">
          {/* Row 1: Active Persona Avatar, Companion Header & Utility Controls */}
          <div className="flex items-center justify-between gap-1.5 min-[360px]:gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 min-[360px]:gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="Back to Home Dashboard"
                className="md:hidden w-10 h-10 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 flex items-center justify-center text-[#1F2430] transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <PersonaAvatar
                mode={mode}
                size={36}
                className="hidden min-[360px]:block shrink-0 rounded-xl shadow-xs"
              />

              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <h1 className="font-display text-[15px] sm:text-lg font-semibold text-[#1F2430] leading-tight truncate">
                    AI Companion
                  </h1>
                  {messages.length > 0 && (
                    <span className="hidden sm:inline font-mono text-[11px] text-[#555B6E] whitespace-nowrap shrink-0 tabular-nums">
                      · {formatMessageCountLabel(messages.length)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] sm:text-xs text-[#555B6E] leading-tight truncate [@media(max-height:520px)]:hidden">
                  <span className="sm:hidden">{modeInfo.screenLabel}</span>
                  <span className="hidden sm:inline">{modeInfo.shortTagline}</span>
                </p>
              </div>
            </div>

            {/* Quiet Language Selector + Utility Actions */}
            <div className="flex items-center gap-1 min-[360px]:gap-1.5 shrink-0">
              <div className="relative flex items-center">
                <Globe
                  className="w-3.5 h-3.5 text-[#555B6E] pointer-events-none absolute left-2"
                  aria-hidden="true"
                />
                <label htmlFor="companion-language-select" className="sr-only">
                  Companion reply language
                </label>
                <select
                  id="companion-language-select"
                  aria-label="Companion reply language"
                  value={languageHint}
                  onChange={(e) => onChangeLanguageHint(e.target.value as LanguageHint)}
                  className="min-h-[40px] rounded-xl border border-[#1F2430]/12 bg-[#F8F7FC] hover:bg-white pl-6 pr-1.5 sm:pl-7 sm:pr-2.5 py-1 text-xs font-medium text-[#555B6E] hover:text-[#1F2430] focus:border-[#4A437A] transition-colors cursor-pointer"
                >
                  {LANGUAGE_CHOICES.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('modes')}
                aria-label="Compare all 4 personas"
                className="hidden sm:inline-flex items-center min-h-[40px] px-2.5 rounded-xl border border-[#1F2430]/12 text-[#555B6E] hover:text-[#1F2430] hover:bg-[#F8F7FC] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Styles
              </button>

              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Open Settings & Privacy"
                className="md:hidden w-10 h-10 rounded-xl border border-[#1F2430]/12 text-[#555B6E] hover:text-[#1F2430] hover:bg-[#F8F7FC] flex items-center justify-center transition-colors shrink-0"
              >
                <Settings className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setConfirmClearOpen((open) => !open)}
                disabled={messages.length === 0 && !errorMessage}
                aria-label="Clear conversation"
                aria-expanded={confirmClearOpen}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] w-10 sm:w-auto sm:px-3 rounded-xl border border-[#1F2430]/12 text-[#555B6E] hover:text-[#1F2430] hover:bg-[#F9E5DA]/70 disabled:opacity-35 disabled:hover:bg-transparent text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>
          </div>

          {/* Row 2: Primary Persona Switcher (4-Position Control with Avatars) */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => switchWithDirection(prevPersona)}
              disabled={!prevPersona}
              aria-label={
                prevPersona
                  ? `Previous persona: ${COMPANION_MODES[prevPersona].title}`
                  : 'Previous persona'
              }
              className="w-8 sm:w-9 min-h-[40px] [@media(max-height:520px)]:min-h-[34px] rounded-xl flex items-center justify-center text-[#555B6E] hover:text-[#1F2430] hover:bg-[#EAE8F7] disabled:opacity-30 disabled:hover:bg-transparent transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              role="group"
              aria-label="Persona position indicator"
              className="grid grid-cols-4 gap-1 sm:gap-1.5 flex-1 min-w-0"
            >
              {PERSONA_ORDER.map((personaId) => {
                const isCurrent = personaId === mode;
                const info = COMPANION_MODES[personaId];
                return (
                  <button
                    key={personaId}
                    type="button"
                    onClick={() => switchWithDirection(personaId)}
                    aria-label={`Switch to ${info.title}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`min-h-[40px] [@media(max-height:520px)]:min-h-[34px] px-1 min-[360px]:px-1.5 sm:px-2.5 py-1.5 [@media(max-height:520px)]:py-1 rounded-xl border text-center transition-all flex items-center justify-center gap-1.5 min-w-0 ${
                      isCurrent
                        ? `${info.accentBg} border-[#4A437A] text-[#1F2430] font-semibold shadow-xs`
                        : 'bg-[#F8F7FC] border-[#1F2430]/10 text-[#555B6E] hover:text-[#1F2430] hover:bg-white'
                    }`}
                  >
                    <PersonaAvatar mode={personaId} size={18} className="hidden sm:block shrink-0 rounded-md" />
                    <span className="text-[11px] min-[360px]:text-xs truncate">
                      {MODE_SHORT_LABEL[personaId]}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => switchWithDirection(nextPersona)}
              disabled={!nextPersona}
              aria-label={
                nextPersona
                  ? `Next persona: ${COMPANION_MODES[nextPersona].title}`
                  : 'Next persona'
              }
              className="w-8 sm:w-9 min-h-[40px] [@media(max-height:520px)]:min-h-[34px] rounded-xl flex items-center justify-center text-[#555B6E] hover:text-[#1F2430] hover:bg-[#EAE8F7] disabled:opacity-30 disabled:hover:bg-transparent transition-colors shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="hidden sm:inline-block font-mono text-[11px] text-[#555B6E] pl-1 whitespace-nowrap tabular-nums">
              {activeIndex + 1} / 4
            </span>
          </div>

          {/* Thin 4-Step Persona Position Indicator */}
          <div
            aria-hidden="true"
            className="h-0.5 w-full rounded-full bg-[#EAE8F7] overflow-hidden [@media(max-height:520px)]:hidden"
          >
            <div
              className="h-full bg-[#4A437A] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Inline Clear Confirmation / Status */}
      {confirmClearOpen && (
        <div
          role="region"
          aria-label="Confirm clearing conversation"
          className="shrink-0 bg-[#F9E5DA] border-b border-[#EFB99A] px-3 sm:px-6 py-2.5 text-xs text-[#1F2430]"
        >
          <div className="mx-auto w-full max-w-3xl flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">
              Clear {modeInfo.title} messages from this temporary session?
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[34px] px-3 rounded-xl bg-white text-[#1F2430] font-medium hover:bg-[#F8F7FC] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[34px] px-3 rounded-xl bg-[#1F2430] text-white font-semibold hover:bg-[#32394A] transition-colors"
              >
                Confirm Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {justCleared && (
        <div
          role="status"
          className="shrink-0 bg-[#EAE8F7] border-b border-[#B9B3E6] px-3 sm:px-6 py-2 text-xs font-medium text-[#1F2430]"
        >
          <div className="mx-auto w-full max-w-3xl">
            {modeInfo.title} conversation cleared from temporary session memory.
          </div>
        </div>
      )}

      {/* Full-Screen Swipeable Conversation Area (Only This Region Scrolls Vertically) */}
      <div
        data-testid="companion-swipe-viewport"
        data-active-persona={mode}
        aria-label="Companion conversation area. Swipe horizontally or press Left or Right arrow keys to switch personas."
        tabIndex={0}
        onClickCapture={handleClickCapture}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerFinish}
        onPointerCancel={handlePointerCancel}
        onWheel={handleWheel}
        className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-gradient-to-b from-[#F8F7FC] to-[#FAF7F2]/60 touch-pan-y select-text focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4A437A]/55"
        aria-live="polite"
      >
        <motion.div
          key={mode}
          initial={
            reducedMotion
              ? false
              : { x: slideDirection * 32, opacity: 0.45 }
          }
          animate={{
            x: dragOffsetX,
            opacity: 1,
          }}
          transition={{ duration: reducedMotion ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 min-h-0 flex flex-col"
        >
          <div
            ref={scrollContainerRef}
            data-testid="companion-message-scroll"
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-7 [@media(max-height:520px)]:py-2.5"
          >
            <div className="mx-auto w-full max-w-4xl lg:max-w-[840px] xl:max-w-[880px] space-y-5 [@media(max-height:520px)]:space-y-3">
              {messages.length === 0 ? (
                <div className="py-2 sm:py-6 lg:py-4 space-y-5 lg:space-y-6">
                  <div
                    className={`rounded-3xl ${modeInfo.accentBg} border ${modeInfo.accentBorder} p-5 sm:p-6 lg:p-7 flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-5 card-elevated`}
                  >
                    <PersonaAvatar mode={mode} size={56} className="shrink-0 rounded-2xl shadow-xs" />
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-xs font-semibold text-[#4A437A]">
                        {modeInfo.title} · {modeInfo.screenLabel}
                      </p>
                      <p className="text-sm sm:text-[15px] lg:text-base text-[#1F2430] leading-relaxed">
                        {preferredName?.trim()
                          ? `Whenever you're ready, ${preferredName.trim()} — ${modeInfo.description.charAt(0).toLowerCase()}${modeInfo.description.slice(1)}`
                          : modeInfo.description}
                      </p>
                      <p className="text-xs text-[#555B6E]">
                        {modeInfo.boundaryNote} · Swipe left or right anytime to switch personas
                        without mixing chats.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 lg:space-y-3">
                    <p className="text-xs font-medium text-[#555B6E] px-1">
                      Or start gently with a prompt:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:gap-3.5">
                      {modeInfo.starterPrompts.map((prompt) => (
                        <button
                          key={prompt.label}
                          type="button"
                          onClick={() => void onSendMessage(prompt.text)}
                          disabled={isLoading}
                          className="text-left rounded-2xl bg-white hover:bg-[#EAE8F7]/45 border border-[#1F2430]/10 hover:border-[#B9B3E6] px-4 py-3 lg:p-4 transition-all card-interactive min-h-[44px]"
                        >
                          <span className="block text-xs font-semibold text-[#4A437A]">
                            {prompt.label}
                          </span>
                          <span className="block text-xs lg:text-[13px] text-[#555B6E] mt-1 line-clamp-2 leading-snug">
                            {prompt.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-[#555B6E] mb-1.5 px-1">
                          {!isUser && (
                            <PersonaAvatar
                              mode={msg.mode}
                              size={18}
                              className="shrink-0 rounded-md"
                            />
                          )}
                          <span>
                            {isUser
                              ? 'You'
                              : `HeartSync · ${COMPANION_MODES[msg.mode].title}`}{' '}
                            · {msg.timestamp}
                          </span>
                        </div>
                        <div
                          className={`max-w-[86%] sm:max-w-[74%] lg:max-w-[68%] rounded-2xl px-4 lg:px-5 py-3 lg:py-3.5 text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap ${
                            isUser
                              ? 'bg-[#4A437A] text-white rounded-br-xs shadow-xs'
                              : 'bg-white border border-[#B9B3E6]/45 text-[#1F2430] rounded-bl-xs shadow-[0_2px_12px_rgba(74,67,122,0.045)]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Animated Typing Indicator Bubble */}
              {isLoading && (
                <div
                  className="flex flex-col items-start"
                  role="status"
                  aria-label="AI companion is typing"
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-[#555B6E] mb-1.5 px-1">
                    <PersonaAvatar mode={mode} size={18} className="shrink-0 rounded-md" />
                    <span>HeartSync · {modeInfo.title}</span>
                  </div>
                  <div className="rounded-2xl rounded-bl-xs bg-white border border-[#B9B3E6]/45 px-4 py-3 flex items-center gap-3 shadow-[0_2px_12px_rgba(74,67,122,0.045)]">
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#4A437A] animate-bounce"
                        style={{ animationDuration: '900ms' }}
                      />
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#4A437A] animate-bounce"
                        style={{ animationDuration: '900ms', animationDelay: '160ms' }}
                      />
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#4A437A] animate-bounce"
                        style={{ animationDuration: '900ms', animationDelay: '320ms' }}
                      />
                    </span>
                    <span className="text-xs text-[#555B6E]">Listening and reflecting...</span>
                  </div>
                </div>
              )}

              {/* Error State with Retry */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-2xl bg-[#F9E5DA] border border-[#EFB99A] p-4 flex flex-wrap items-start justify-between gap-3 text-sm text-[#1F2430]"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <AlertCircle className="w-5 h-5 text-[#7A3528] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">Unable to receive AI response</p>
                      <p className="text-xs sm:text-sm text-[#1F2430]/90 leading-relaxed">
                        {errorMessage}
                      </p>
                    </div>
                  </div>
                  {canRetry && (
                    <button
                      type="button"
                      onClick={() => void onRetryLastMessage()}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#1F2430] text-white text-xs font-semibold hover:bg-[#32394A] transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              )}

              {/* Supportive Crisis Helpline Card */}
              {hasDistressNotice && (
                <div className="rounded-2xl bg-[#F3E6EF] border border-[#DFC2D7] p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2430]">
                    <PhoneCall className="w-4 h-4 text-[#4A437A]" />
                    <span>Real human support is available right now</span>
                  </div>
                  <p className="text-xs text-[#555B6E] leading-relaxed">
                    HeartSync AI cannot handle emergencies. If you feel unsafe or overwhelmed, please
                    reach out to a trusted person or a free helpline in India:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {INDIA_HELPLINES.map((line) => (
                      <div key={line.name} className="rounded-xl bg-white p-3 text-xs space-y-1">
                        <p className="font-semibold text-[#1F2430]">{line.name}</p>
                        <a
                          href={`tel:${line.number.replace(/[^0-9+]/g, '')}`}
                          aria-label={`Call ${line.name} at ${line.number}`}
                          className="inline-block font-mono font-semibold text-[#4A437A] underline underline-offset-2 tabular-nums"
                        >
                          {line.number}
                        </a>
                        <p className="text-[#555B6E]">{line.hours}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Anchored Message Composer with Comfortable Spacing & Safe-Area Inset */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#1F2430]/8 px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3 lg:pt-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-4 [@media(max-height:520px)]:pt-1.5 [@media(max-height:520px)]:pb-1.5"
      >
        <div className="mx-auto w-full max-w-4xl lg:max-w-[840px] xl:max-w-[880px] space-y-1.5">
          <div className="flex items-end gap-2 lg:gap-2.5 rounded-2xl bg-[#F8F7FC] border border-[#1F2430]/14 p-1.5 sm:p-2 lg:p-2.5 focus-within:bg-white focus-within:border-[#4A437A] focus-within:ring-2 focus-within:ring-[#4A437A]/25 transition-colors">
            <label htmlFor="companion-input" className="sr-only">
              Share what is on your mind
            </label>
            <textarea
              ref={textareaRef}
              id="companion-input"
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={handleComposerFocus}
              placeholder="Write a thought (EN / हिन्दी / తెలుగు)..."
              className="flex-1 resize-none bg-transparent px-3 py-2.5 text-sm sm:text-base leading-normal text-[#1F2430] placeholder:text-[#555B6E] focus-visible:outline-none max-h-32 min-h-[42px]"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 sm:px-4 lg:px-5 py-2 rounded-xl bg-[#4A437A] text-white font-semibold text-sm hover:bg-[#3C3665] disabled:opacity-40 disabled:hover:bg-[#4A437A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-center text-[#555B6E] truncate [@media(max-height:520px)]:hidden">
            <span className="sm:hidden">Supportive AI · Not a therapist · Session memory only</span>
            <span className="hidden sm:inline">
              Supportive AI companion · Not a therapist or medical service · Session memory only
            </span>
          </p>
        </div>
      </form>
    </div>
  );
};

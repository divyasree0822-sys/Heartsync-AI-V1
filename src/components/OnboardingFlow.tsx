import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  Check,
  Cloud,
  CloudRain,
  Compass,
  GraduationCap,
  HeartHandshake,
  Home,
  Moon,
  PenLine,
  Repeat,
  Sprout,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { HeartSyncLogo } from './HeartSyncLogo';
import {
  EDUCATION_OPTIONS,
  finalizeSessionContext,
  ONBOARDING_REASONS,
  toggleReasonSelection,
  validateOnboardingStep,
  type OnboardingStep,
} from '../lib/onboardingData';
import type { EducationLevel, OnboardingReasonId, SessionUserContext } from '../lib/types';

interface OnboardingFlowProps {
  value: SessionUserContext;
  reducedMotion: boolean;
  onChange: (next: SessionUserContext) => void;
  onBackToWelcome: () => void;
  onComplete: (finalData: SessionUserContext) => void;
}

const EDUCATION_ICONS: Record<EducationLevel, React.ReactNode> = {
  ug: <GraduationCap className="w-5 h-5" />,
  pg: <BookOpenCheck className="w-5 h-5" />,
  post_pg: <Award className="w-5 h-5" />,
};

const REASON_ICONS: Record<OnboardingReasonId, React.ReactNode> = {
  academic_stress: <BookOpen className="w-5 h-5" />,
  anxiety_worry: <CloudRain className="w-5 h-5" />,
  family_issues: <Home className="w-5 h-5" />,
  friendship_issues: <Users className="w-5 h-5" />,
  overthinking: <Repeat className="w-5 h-5" />,
  low_confidence: <Sprout className="w-5 h-5" />,
  feeling_low: <Cloud className="w-5 h-5" />,
  loneliness: <Moon className="w-5 h-5" />,
  personal_challenges: <HeartHandshake className="w-5 h-5" />,
  just_exploring: <Compass className="w-5 h-5" />,
  something_else: <PenLine className="w-5 h-5" />,
};

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  value,
  reducedMotion,
  onChange,
  onBackToWelcome,
  onComplete,
}) => {
  const [step, setStep] = useState<OnboardingStep>(1);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isWelcoming, setIsWelcoming] = useState(false);

  const completedRef = useRef(false);
  const finalPayloadRef = useRef<SessionUserContext | null>(null);

  useEffect(() => {
    if (!isWelcoming) return;
    const delayMs = reducedMotion ? 450 : 1400;
    const timer = window.setTimeout(() => {
      if (!completedRef.current && finalPayloadRef.current) {
        completedRef.current = true;
        onComplete(finalPayloadRef.current);
      }
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isWelcoming, reducedMotion, onComplete]);

  const finishOnboarding = (nextData: SessionUserContext) => {
    const finalized = finalizeSessionContext(nextData);
    onChange(finalized);
    finalPayloadRef.current = finalized;
    completedRef.current = false;
    setIsWelcoming(true);
  };

  const handleBack = () => {
    setValidationError(null);
    if (step === 1) {
      onBackToWelcome();
      return;
    }
    setSlideDir(-1);
    setStep((prev) => (prev === 3 ? 2 : 1));
  };

  const handleContinue = () => {
    const error = validateOnboardingStep(step, value);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);

    if (step === 1) {
      setSlideDir(1);
      setStep(2);
      return;
    }

    if (step === 2) {
      setSlideDir(1);
      setStep(3);
      return;
    }

    finishOnboarding(value);
  };

  const handleSkipName = () => {
    setValidationError(null);
    const updated: SessionUserContext = { ...value, preferredName: '' };
    onChange(updated);
    setSlideDir(1);
    setStep(3);
  };

  const handleSkipReasons = () => {
    setValidationError(null);
    finishOnboarding(value);
  };

  const handleEnterHomeNow = () => {
    if (completedRef.current || !finalPayloadRef.current) return;
    completedRef.current = true;
    onComplete(finalPayloadRef.current);
  };

  if (isWelcoming) {
    const greetingName = finalPayloadRef.current?.preferredName;
    return (
      <main className="min-h-screen bg-[#F8F7FC] text-[#1F2430] flex items-center justify-center px-5 py-10">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg rounded-3xl bg-white border border-[#B9B3E6]/65 p-8 sm:p-10 text-center space-y-5 card-elevated"
          role="status"
          aria-live="polite"
        >
          <div className="flex justify-center">
            <HeartSyncLogo size={68} />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2430]">
              {greetingName ? `Welcome, ${greetingName}.` : 'Welcome to HeartSync AI.'}
            </h1>
            <p className="text-sm sm:text-base text-[#555B6E] leading-relaxed">
              Your calm space is ready. Take things at your own pace—nothing here is permanently
              stored.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleEnterHomeNow}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap"
            >
              <span>Enter HeartSync Home</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  const progressPercent = (step / 3) * 100;
  const somethingElseSelected = value.reasons.includes('something_else');

  return (
    <main className="min-h-dvh bg-[#F8F7FC] text-[#1F2430] flex flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-7 lg:py-9">
      {/* Compact Header & Progress */}
      <div className="mx-auto w-full max-w-2xl lg:max-w-3xl xl:max-w-[820px] space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <HeartSyncLogo size={34} />
            <span className="font-display text-base sm:text-lg font-semibold text-[#1F2430]">
              HeartSync AI
            </span>
          </div>

          <span className="font-mono text-xs sm:text-sm font-semibold text-[#4A437A] tabular-nums">
            Question {step} of 3
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={3}
          aria-label={`Onboarding progress: Question ${step} of 3`}
          className="h-2 w-full rounded-full bg-[#EAE8F7] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-[#4A437A] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Step Card */}
      <div className="mx-auto w-full max-w-2xl lg:max-w-3xl xl:max-w-[820px] flex-1 flex flex-col justify-center py-4 sm:py-6">
        <motion.section
          key={step}
          initial={reducedMotion ? false : { opacity: 0, x: slideDir * 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-white border border-[#1F2430]/10 p-5 sm:p-7 lg:p-8 xl:p-9 space-y-5 lg:space-y-6 card-elevated"
        >
          {/* Question 1: Education */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#4A437A]">Question 1 of 3</p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2430]">
                  What are you currently studying?
                </h1>
                <p className="text-sm text-[#555B6E]">
                  Pick the stage that best describes where you are right now.
                </p>
              </div>

              <div role="radiogroup" aria-label="Current study stage" className="space-y-3">
                {EDUCATION_OPTIONS.map((option) => {
                  const selected = value.education === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setValidationError(null);
                        onChange({ ...value, education: option.id });
                      }}
                      className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-all flex items-center justify-between gap-4 min-h-[72px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] ${
                        selected
                          ? 'bg-[#EAE8F7]/85 border-[#4A437A] shadow-xs'
                          : 'bg-[#F8F7FC] border-[#1F2430]/12 hover:bg-[#EAE8F7]/40 hover:border-[#B9B3E6]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[#4A437A] text-white'
                              : 'bg-white text-[#4A437A] border border-[#1F2430]/8'
                          }`}
                        >
                          {EDUCATION_ICONS[option.id]}
                        </span>
                        <div className="min-w-0">
                          <span className="block font-semibold text-base text-[#1F2430]">
                            {option.label}
                          </span>
                          <span className="block text-xs sm:text-sm text-[#555B6E] mt-0.5">
                            {option.description}
                          </span>
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-[#4A437A] border-[#4A437A] text-white'
                            : 'bg-white border-[#1F2430]/20 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {validationError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#F9E5DA] border border-[#EFB99A] px-4 py-2.5 text-sm font-medium text-[#1F2430]"
                >
                  {validationError}
                </p>
              )}
            </div>
          )}

          {/* Question 2: Preferred Name */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#4A437A]">Question 2 of 3 · Optional</p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2430]">
                  What would you like me to call you?
                </h1>
                <p className="text-sm text-[#555B6E]">
                  Your name stays in this temporary session only—or feel free to skip this step.
                </p>
              </div>

              <div className="space-y-2.5">
                <label
                  htmlFor="preferred-name-input"
                  className="block text-sm font-medium text-[#1F2430]"
                >
                  Preferred name or nickname
                </label>
                <input
                  id="preferred-name-input"
                  type="text"
                  maxLength={48}
                  value={value.preferredName}
                  onChange={(e) => onChange({ ...value, preferredName: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleContinue();
                    }
                  }}
                  placeholder="Enter your name or nickname..."
                  className="w-full min-h-[50px] rounded-2xl bg-[#F8F7FC] border border-[#1F2430]/15 px-4 py-3 text-base text-[#1F2430] placeholder:text-[#555B6E] focus:bg-white focus:border-[#4A437A] transition-colors"
                />
                <p className="text-xs text-[#555B6E]">
                  The AI Companion will use it naturally and sparingly—never repeating it in every
                  reply.
                </p>
              </div>
            </div>
          )}

          {/* Question 3: Reasons */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#4A437A]">Question 3 of 3 · Optional</p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2430]">
                  What brings you to HeartSync today?
                </h1>
                <p className="text-sm text-[#555B6E]">
                  Choose the topics you'd feel comfortable talking about.
                </p>
              </div>

              <div
                role="group"
                aria-label="Topics you feel comfortable talking about"
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 lg:gap-3.5"
              >
                {ONBOARDING_REASONS.map((reason) => {
                  const selected = value.reasons.includes(reason.id);
                  return (
                    <button
                      key={reason.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onChange({
                          ...value,
                          reasons: toggleReasonSelection(value.reasons, reason.id),
                        })
                      }
                      className={`relative min-h-[112px] sm:min-h-[124px] lg:min-h-[130px] rounded-2xl p-3 lg:p-4 pt-4 border transition-all flex flex-col items-center justify-center text-center gap-2 lg:gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A] ${
                        selected
                          ? 'bg-[#EAE8F7] border-2 border-[#4A437A] text-[#1F2430] shadow-xs'
                          : `${reason.tintBg} border border-[#1F2430]/10 text-[#1F2430] hover:border-[#B9B3E6] hover:bg-white`
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#4A437A] text-white'
                            : 'bg-white/80 border border-[#1F2430]/15 text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </span>

                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          selected ? 'bg-white text-[#4A437A]' : 'bg-white/90 text-[#4A437A]'
                        }`}
                      >
                        {REASON_ICONS[reason.id]}
                      </span>

                      <span className="text-xs sm:text-sm font-semibold leading-snug px-1">
                        {reason.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {somethingElseSelected && (
                <div className="rounded-2xl bg-[#EAE8F7]/45 border border-[#B9B3E6]/70 p-4 space-y-2">
                  <label
                    htmlFor="custom-reason-input"
                    className="block text-sm font-medium text-[#1F2430]"
                  >
                    Something else on your mind (optional)
                  </label>
                  <input
                    id="custom-reason-input"
                    type="text"
                    maxLength={160}
                    value={value.customReason}
                    onChange={(e) => onChange({ ...value, customReason: e.target.value })}
                    placeholder="Write a brief note if you’d like..."
                    className="w-full min-h-[44px] rounded-xl bg-white border border-[#1F2430]/15 px-3.5 py-2 text-sm text-[#1F2430] placeholder:text-[#555B6E] focus:border-[#4A437A]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Bottom Navigation Bar */}
          <div className="pt-3 border-t border-[#1F2430]/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#1F2430]/15 bg-[#F8F7FC] text-[#1F2430] text-sm font-medium hover:bg-[#EAE8F7]/60 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2.5 ml-auto">
              {step === 2 && (
                <button
                  type="button"
                  onClick={handleSkipName}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#555B6E] hover:text-[#1F2430] hover:bg-[#EAE8F7]/45 transition-colors whitespace-nowrap shrink-0"
                >
                  Skip for now
                </button>
              )}

              {step === 3 && (
                <button
                  type="button"
                  onClick={handleSkipReasons}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#555B6E] hover:text-[#1F2430] hover:bg-[#EAE8F7]/45 transition-colors whitespace-nowrap shrink-0"
                >
                  Skip for now
                </button>
              )}

              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
};

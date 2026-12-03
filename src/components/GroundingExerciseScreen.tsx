import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Droplets,
  Ear,
  Eye,
  Hand,
  Leaf,
  RotateCcw,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  getGroundingActivity,
  getGroundingProgressPercent,
  type GroundingActivityId,
} from '../lib/groundingData';
import { playSoftChime } from '../lib/soundscapeEngine';
import type { ScreenId } from '../lib/types';
import { NatureObservationScene } from './WellbeingIllustrations';

interface GroundingExerciseScreenProps {
  activityId: GroundingActivityId;
  gentleSoundFx: boolean;
  onNavigate: (screen: ScreenId) => void;
}

function getSenseIcon(sense: string): React.ReactNode {
  const lower = sense.toLowerCase();
  if (lower.includes('see') || lower.includes('focus')) return <Eye className="w-5 h-5" />;
  if (lower.includes('feel') || lower.includes('surface') || lower.includes('firmness')) {
    return <Hand className="w-5 h-5" />;
  }
  if (lower.includes('hear')) return <Ear className="w-5 h-5" />;
  if (lower.includes('smell')) return <Wind className="w-5 h-5" />;
  if (lower.includes('taste')) return <Droplets className="w-5 h-5" />;
  if (lower.includes('move')) return <Activity className="w-5 h-5" />;
  if (lower.includes('temp')) return <Thermometer className="w-5 h-5" />;
  if (lower.includes('light')) return <Sun className="w-5 h-5" />;
  return <Leaf className="w-5 h-5" />;
}

export const GroundingExerciseScreen: React.FC<GroundingExerciseScreenProps> = ({
  activityId,
  gentleSoundFx,
  onNavigate,
}) => {
  const activity = getGroundingActivity(activityId);
  const steps = activity.steps;

  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [checkedSlots, setCheckedSlots] = useState<Record<number, boolean[]>>({});
  const [selectedDescriptors, setSelectedDescriptors] = useState<Record<number, string[]>>({});
  const [ephemeralNotes, setEphemeralNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    setStepIndex(0);
    setCompleted(false);
    setCheckedSlots({});
    setSelectedDescriptors({});
    setEphemeralNotes({});
  }, [activityId]);

  const currentStep = steps[stepIndex] ?? steps[0];
  const progressPercent = getGroundingProgressPercent(stepIndex, completed, steps.length);
  const stepChecks =
    checkedSlots[stepIndex] ?? Array.from({ length: currentStep.count }, () => false);
  const activeDescriptors = selectedDescriptors[stepIndex] ?? [];

  const toggleSlot = (slotIdx: number) => {
    playSoftChime(gentleSoundFx);
    setCheckedSlots((prev) => {
      const current = prev[stepIndex] ?? Array.from({ length: currentStep.count }, () => false);
      const next = current.map((val, idx) => (idx === slotIdx ? !val : val));
      return { ...prev, [stepIndex]: next };
    });
  };

  const toggleDescriptor = (choice: string) => {
    playSoftChime(gentleSoundFx);
    setSelectedDescriptors((prev) => {
      const current = prev[stepIndex] ?? [];
      const exists = current.includes(choice);
      const next = exists ? current.filter((item) => item !== choice) : [...current, choice];
      return { ...prev, [stepIndex]: next };
    });
  };

  const handleNext = () => {
    playSoftChime(gentleSoundFx);
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setCompleted(true);
    }
  };

  const handlePrevious = () => {
    if (completed) {
      setCompleted(false);
      return;
    }
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
    }
  };

  const handleRepeat = () => {
    setStepIndex(0);
    setCompleted(false);
    setCheckedSlots({});
    setSelectedDescriptors({});
    setEphemeralNotes({});
  };

  const isCountingActivity =
    activity.id === 'five-four-three-two-one' || activity.id === 'three-three-three';

  return (
    <div className="mx-auto w-full max-w-3xl lg:max-w-[780px] xl:max-w-[820px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center justify-between gap-3 pb-3 border-b border-[#1F2430]/10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('grounding-overview')}
            aria-label="Back to Grounding Techniques"
            className="w-11 h-11 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 flex items-center justify-center text-[#1F2430] transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#4A437A] truncate">
              {activity.title}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1F2430] truncate">
              {completed ? 'Activity Complete' : `Step ${currentStep.stepNumber} of ${steps.length}`}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <span className="font-mono text-xs font-semibold text-[#4A437A] tabular-nums">
            {progressPercent}%
          </span>
          <button
            type="button"
            onClick={() => onNavigate('sanctuary')}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#1F2430]/15 text-xs font-medium text-[#1F2430] hover:bg-[#EAE8F7]/60 transition-colors whitespace-nowrap"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Step Trail + Progress Bar */}
      <div className="space-y-2.5">
        <div
          className={`grid gap-1.5 ${steps.length === 5 ? 'grid-cols-5' : 'grid-cols-3'}`}
          aria-hidden="true"
        >
          {steps.map((step, idx) => {
            const isActive = !completed && idx === stepIndex;
            const isPast = completed || idx < stepIndex;
            return (
              <div
                key={step.stepNumber}
                className={`rounded-xl px-1.5 sm:px-2 py-2 text-center text-xs font-mono transition-colors truncate ${
                  isActive
                    ? 'bg-[#4A437A] text-white font-semibold shadow-xs'
                    : isPast
                    ? 'bg-[#9CC5A8]/45 text-[#1F2430] font-semibold'
                    : 'bg-[#EAE8F7] text-[#555B6E]'
                }`}
              >
                <span>{isCountingActivity ? step.count : step.stepNumber}</span>
                <span className="hidden min-[440px]:inline"> · {step.sense}</span>
              </div>
            );
          })}
        </div>
        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Grounding activity progress"
          className="w-full h-2 rounded-full bg-[#EAE8F7] overflow-hidden"
        >
          <div
            className="h-full bg-[#4A437A] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {completed ? (
        <motion.section
          key="complete"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-[#9CC5A8]/24 border border-[#9CC5A8]/75 p-7 sm:p-9 text-center space-y-5 card-elevated"
        >
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto text-[#4A437A] shadow-xs">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <p className="text-xs font-semibold text-[#4A437A]">{activity.title}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2430]">
              You took a steady pause.
            </h2>
            <p className="text-sm sm:text-base text-[#555B6E] leading-relaxed">
              Take one more unhurried breath before returning to your day. This activity is a gentle
              wellbeing pause—not medical care—and none of your observations were saved.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRepeat}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Repeat Activity</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('grounding-overview')}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-2xl bg-white text-[#1F2430] text-sm font-medium hover:bg-[#F8F7FC] transition-colors whitespace-nowrap shrink-0"
            >
              Other Grounding Activities
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sanctuary')}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-2xl border border-[#1F2430]/15 bg-white/75 text-[#1F2430] text-sm font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              Exit to Sanctuary
            </button>
          </div>
        </motion.section>
      ) : (
        <motion.section
          key={`${activity.id}-${stepIndex}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className={`rounded-3xl ${currentStep.accentBg} border border-[#1F2430]/10 p-6 sm:p-8 lg:p-9 space-y-6 lg:space-y-7 card-elevated`}
        >
          {/* Tailored Sense Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#1F2430]/8 flex items-center justify-center text-[#4A437A] shrink-0 shadow-xs">
                {getSenseIcon(currentStep.sense)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#4A437A]">
                  {currentStep.sense === 'Focus'
                    ? 'Observation Focus'
                    : `Focus: ${currentStep.sense}`}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F2430]">
                  {currentStep.promptTitle}
                </h2>
              </div>
            </div>

            {isCountingActivity && (
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-2xl bg-white/85 border border-[#B9B3E6]/70 flex items-center justify-center font-mono text-xl font-bold text-[#4A437A] shrink-0 tabular-nums"
              >
                {currentStep.count}
              </div>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#1F2430]/85 leading-relaxed">
            {currentStep.instruction}
          </p>

          {/* Activity-Specific Interactive Visual Stage */}
          {activity.id === 'nature' && (
            <NatureObservationScene
              selectedElements={selectedDescriptors[0] ?? []}
              stepIndex={stepIndex}
            />
          )}

          {activity.id === 'texture' && (
            <div className="rounded-2xl bg-white/80 border border-[#1F2430]/8 p-4 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#4A437A]">
                  Tactile Focus · {currentStep.sense}
                </p>
                <p className="text-xs sm:text-sm text-[#555B6E]">
                  Rest your fingers gently on any safe object nearby and compare how it feels.
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-2 shrink-0" aria-hidden="true">
                <span className="w-8 h-8 rounded-full bg-[#F9E5DA] border border-[#EFB99A]" />
                <span className="w-8 h-8 rounded-lg bg-[#F3E6EF] border border-[#DFC2D7]" />
                <span className="w-8 h-8 rounded-2xl bg-[#EAE8F7] border border-[#B9B3E6]" />
              </div>
            </div>
          )}

          {/* Optional Descriptor Focus Chips (Texture / Nature / 3-3-3 Move) */}
          {currentStep.descriptorChoices && currentStep.descriptorChoices.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#555B6E]">
                Optional: tap what matches what you are noticing right now:
              </p>
              <div className="flex flex-wrap gap-2">
                {currentStep.descriptorChoices.map((choice) => {
                  const active = activeDescriptors.includes(choice);
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => toggleDescriptor(choice)}
                      aria-pressed={active}
                      className={`min-h-[42px] px-4 py-2 rounded-2xl border text-xs sm:text-sm font-medium transition-all ${
                        active
                          ? 'bg-[#4A437A] border-[#4A437A] text-white shadow-xs'
                          : 'bg-white border-[#1F2430]/14 text-[#1F2430] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Tap-to-Notice Slots */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#555B6E]">
                Optional: tap each marker as you quietly pause and notice:
              </p>
              <span className="font-mono text-xs text-[#4A437A] font-semibold tabular-nums whitespace-nowrap">
                {stepChecks.filter(Boolean).length} / {currentStep.count} noticed
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {stepChecks.map((checked, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleSlot(idx)}
                  aria-pressed={checked}
                  aria-label={`Notice item ${idx + 1} of ${currentStep.count}`}
                  className={`min-w-[54px] min-h-[54px] px-4 rounded-2xl border flex items-center justify-center gap-2 font-mono text-sm font-semibold transition-all ${
                    checked
                      ? 'bg-[#4A437A] border-[#4A437A] text-white shadow-xs scale-[1.02]'
                      : 'bg-white border-[#1F2430]/15 text-[#1F2430] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {checked ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span className="tabular-nums">{idx + 1}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#555B6E] leading-relaxed">
            <span className="font-semibold text-[#1F2430]">Ideas: </span>
            {currentStep.examples.join(' · ')}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="grounding-note" className="block text-xs font-medium text-[#555B6E]">
              Optional mental scratchpad (never saved)
            </label>
            <input
              id="grounding-note"
              type="text"
              value={ephemeralNotes[stepIndex] ?? ''}
              onChange={(e) =>
                setEphemeralNotes((prev) => ({ ...prev, [stepIndex]: e.target.value }))
              }
              placeholder={`Jot a word or two for "${currentStep.sense.toLowerCase()}" if helpful...`}
              className="w-full min-h-[44px] rounded-2xl bg-white border border-[#1F2430]/15 px-4 py-2.5 text-sm text-[#1F2430] placeholder:text-[#555B6E] focus:border-[#4A437A]"
            />
          </div>

          <div className="pt-3 border-t border-[#1F2430]/10 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={stepIndex === 0}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-white text-[#1F2430] text-sm font-medium hover:bg-[#F8F7FC] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{stepIndex === steps.length - 1 ? 'Finish Activity' : 'Next Step'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.section>
      )}
    </div>
  );
};

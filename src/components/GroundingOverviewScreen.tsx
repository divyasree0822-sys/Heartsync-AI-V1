import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Shield } from 'lucide-react';
import {
  getGroundingActivity,
  GROUNDING_ACTIVITIES,
  type GroundingActivityId,
} from '../lib/groundingData';
import type { ScreenId } from '../lib/types';
import { SanctuarySubNav } from './SanctuarySubNav';
import { GroundingIllustration } from './WellbeingIllustrations';

interface GroundingOverviewScreenProps {
  selectedActivityId: GroundingActivityId;
  onSelectActivity: (id: GroundingActivityId) => void;
  onStartExercise: (id: GroundingActivityId) => void;
  onNavigate: (screen: ScreenId) => void;
}

const WHAT_YOU_DO: Record<GroundingActivityId, string> = {
  'five-four-three-two-one': '5 See · 4 Feel · 3 Hear · 2 Smell · 1 Taste',
  'three-three-three': '3 See · 3 Hear · 3 Gentle Body Movements',
  texture: 'Notice surface, firmness & temperature of a nearby object',
  nature: 'Observe leaves, clouds, trees, sunlight, or the open sky',
};

export const GroundingOverviewScreen: React.FC<GroundingOverviewScreenProps> = ({
  selectedActivityId,
  onSelectActivity,
  onStartExercise,
  onNavigate,
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const activeActivity = getGroundingActivity(selectedActivityId);

  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center gap-3 pb-3 border-b border-[#1F2430]/10">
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
            Digital Sanctuary · Grounding
          </p>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[#1F2430]">
            Grounding Techniques
          </h1>
        </div>
      </header>

      <SanctuarySubNav active="grounding" onNavigate={onNavigate} />

      <p className="text-sm sm:text-base text-[#555B6E] max-w-2xl leading-relaxed">
        Choose a gentle sensory pause below. Each activity moves at your pace—you can skip steps or
        exit anytime. These are everyday grounding exercises, not clinical treatment.
      </p>

      {/* 4 Illustrated Grounding Cards with Direct Start */}
      <div
        role="list"
        aria-label="Available grounding techniques"
        className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6"
      >
        {GROUNDING_ACTIVITIES.map((activity) => {
          const isSelected = activity.id === selectedActivityId;
          return (
            <article
              key={activity.id}
              role="listitem"
              className={`rounded-3xl ${activity.accentBg} border p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5 lg:gap-6 card-elevated transition-all ${
                isSelected ? 'border-[#4A437A] ring-2 ring-[#4A437A]/15' : activity.accentBorder
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#555B6E]">
                  <span className="font-semibold text-[#4A437A]">
                    {activity.steps.length} steps · {activity.durationLabel}
                  </span>
                  <span>Self-paced</span>
                </div>

                <GroundingIllustration activityId={activity.id} className="w-full h-24 lg:h-28" />

                <div className="space-y-2">
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1F2430]">
                    {activity.title}
                  </h2>
                  <p className="text-sm lg:text-[15px] text-[#1F2430]/85 leading-relaxed">{activity.summary}</p>
                  <p className="text-xs font-medium text-[#4A437A] pt-1">
                    What you&apos;ll do: {WHAT_YOU_DO[activity.id]}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1F2430]/10 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onStartExercise(activity.id)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start Activity</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setPreviewOpen((prev) => !prev);
                    } else {
                      onSelectActivity(activity.id);
                      setPreviewOpen(true);
                    }
                  }}
                  aria-expanded={isSelected && previewOpen}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-[#1F2430]/10 text-xs font-semibold text-[#1F2430] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{isSelected && previewOpen ? 'Hide Steps' : 'Preview Steps'}</span>
                  {isSelected && previewOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Expandable Step Outline for Selected Activity */}
      {previewOpen && (
        <section
          aria-label={`${activeActivity.title} step preview`}
          className="rounded-3xl bg-white border border-[#B9B3E6]/65 p-5 sm:p-7 lg:p-8 space-y-5 card-elevated"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-semibold text-[#4A437A]">
                Step Outline · {activeActivity.title}
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                {activeActivity.introNote}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onStartExercise(activeActivity.id)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Begin {activeActivity.shortLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div
            className={`grid grid-cols-1 gap-3 ${
              activeActivity.steps.length === 5
                ? 'sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
                : 'sm:grid-cols-3'
            }`}
          >
            {activeActivity.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-2xl bg-[#FAF7F2] border border-[#1F2430]/8 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[#4A437A]">
                  <span className="font-mono text-base font-semibold tabular-nums">
                    {activeActivity.id === 'five-four-three-two-one' ||
                    activeActivity.id === 'three-three-three'
                      ? step.count
                      : `0${step.stepNumber}`}
                  </span>
                  <span className="text-xs font-semibold">{step.sense}</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#1F2430] leading-snug">
                  {step.promptTitle}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-center gap-2.5 text-xs text-[#555B6E] px-1">
        <Shield className="w-4 h-4 text-[#4A437A] shrink-0" />
        <span>
          Your observations stay completely in the moment—nothing here is recorded or saved.
        </span>
      </div>
    </div>
  );
};

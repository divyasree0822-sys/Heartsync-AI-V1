import type { EducationLevel, OnboardingReasonId, SessionUserContext } from './types';

export interface EducationOption {
  id: EducationLevel;
  label: string;
  description: string;
}

export const EDUCATION_OPTIONS: EducationOption[] = [
  {
    id: 'ug',
    label: 'UG – Undergraduate',
    description: 'Bachelor’s coursework, semester exams, hostel or campus life.',
  },
  {
    id: 'pg',
    label: 'PG – Postgraduate',
    description: 'Master’s studies, dissertations, internships or placement prep.',
  },
  {
    id: 'post_pg',
    label: 'Higher studies after PG',
    description: 'Doctoral research, fellowships, entrance prep or career transitions.',
  },
];

export interface OnboardingReasonOption {
  id: OnboardingReasonId;
  label: string;
  tintBg: string;
}

export const ONBOARDING_REASONS: OnboardingReasonOption[] = [
  { id: 'academic_stress', label: 'Academic Stress', tintBg: 'bg-[#DDEBF5]/60' },
  { id: 'anxiety_worry', label: 'Anxiety & Worry', tintBg: 'bg-[#EAE8F7]/70' },
  { id: 'family_issues', label: 'Family Issues', tintBg: 'bg-[#F9E5DA]/65' },
  { id: 'friendship_issues', label: 'Friendship Issues', tintBg: 'bg-[#F3E6EF]/75' },
  { id: 'overthinking', label: 'Overthinking', tintBg: 'bg-[#EAE8F7]/70' },
  { id: 'low_confidence', label: 'Low Confidence', tintBg: 'bg-[#F9E5DA]/65' },
  { id: 'feeling_low', label: 'Feeling Low', tintBg: 'bg-[#DDEBF5]/60' },
  { id: 'loneliness', label: 'Loneliness', tintBg: 'bg-[#F3E6EF]/75' },
  { id: 'personal_challenges', label: 'Personal Challenges', tintBg: 'bg-[#9CC5A8]/25' },
  { id: 'just_exploring', label: 'Just Exploring', tintBg: 'bg-[#9CC5A8]/25' },
  { id: 'something_else', label: 'Something Else', tintBg: 'bg-[#EAE8F7]/55' },
];

export type OnboardingStep = 1 | 2 | 3;

export function createInitialSessionContext(): SessionUserContext {
  return {
    education: null,
    preferredName: '',
    reasons: [],
    customReason: '',
  };
}

export function sanitizePreferredName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 48);
}

export function validateOnboardingStep(
  step: OnboardingStep,
  data: SessionUserContext
): string | null {
  if (step === 1 && !data.education) {
    return 'Please select what you are currently studying to continue.';
  }
  return null;
}

export function toggleReasonSelection(
  current: OnboardingReasonId[],
  reasonId: OnboardingReasonId
): OnboardingReasonId[] {
  if (current.includes(reasonId)) {
    return current.filter((item) => item !== reasonId);
  }
  return [...current, reasonId];
}

export function getEducationLabel(education: EducationLevel | null): string | null {
  if (!education) return null;
  return EDUCATION_OPTIONS.find((opt) => opt.id === education)?.label ?? null;
}

export function getSelectedReasonLabels(
  reasons: OnboardingReasonId[],
  customReason = ''
): string[] {
  const labels: string[] = [];
  for (const id of reasons) {
    if (id === 'something_else') {
      const cleaned = customReason.trim();
      if (cleaned) {
        labels.push(cleaned);
      } else {
        labels.push('Something else on their mind');
      }
      continue;
    }
    const found = ONBOARDING_REASONS.find((item) => item.id === id);
    if (found) {
      labels.push(found.label);
    }
  }
  return labels;
}

export function finalizeSessionContext(data: SessionUserContext): SessionUserContext {
  const includesCustom = data.reasons.includes('something_else');
  return {
    education: data.education,
    preferredName: sanitizePreferredName(data.preferredName),
    reasons: [...data.reasons],
    customReason: includesCustom ? data.customReason.trim().slice(0, 160) : '',
  };
}

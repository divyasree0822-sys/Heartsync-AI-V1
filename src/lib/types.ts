export type CompanionMode = 'normal' | 'friend' | 'sibling' | 'mentor';

export type ScreenId =
  | 'welcome'
  | 'onboarding'
  | 'home'
  | 'chat'
  | 'modes'
  | 'sanctuary'
  | 'grounding-overview'
  | 'grounding-exercise'
  | 'soundscapes'
  | 'games'
  | 'settings';

export type LanguageHint = 'auto' | 'en' | 'hi' | 'te';

export type EducationLevel = 'ug' | 'pg' | 'post_pg';

export type OnboardingReasonId =
  | 'academic_stress'
  | 'anxiety_worry'
  | 'family_issues'
  | 'friendship_issues'
  | 'overthinking'
  | 'low_confidence'
  | 'feeling_low'
  | 'loneliness'
  | 'personal_challenges'
  | 'just_exploring'
  | 'something_else';

export interface SessionUserContext {
  education: EducationLevel | null;
  preferredName: string;
  reasons: OnboardingReasonId[];
  customReason: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  mode: CompanionMode;
  timestamp: string;
  distressSupport?: boolean;
}

export interface AppPreferences {
  languageHint: LanguageHint;
  gentleSoundFx: boolean;
  reducedMotion: boolean;
}

export interface HelplineResource {
  name: string;
  number: string;
  hours: string;
  note: string;
}

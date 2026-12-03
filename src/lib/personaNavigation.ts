import type { ChatMessage, CompanionMode } from './types';

export const PERSONA_ORDER: readonly CompanionMode[] = ['normal', 'friend', 'sibling', 'mentor'];

export type PersonaConversations = Record<CompanionMode, ChatMessage[]>;
export type PersonaLoadingMap = Record<CompanionMode, boolean>;
export type PersonaErrorMap = Record<CompanionMode, string | null>;

export function createEmptyPersonaConversations(): PersonaConversations {
  return {
    normal: [],
    friend: [],
    sibling: [],
    mentor: [],
  };
}

export function createInitialPersonaLoading(): PersonaLoadingMap {
  return {
    normal: false,
    friend: false,
    sibling: false,
    mentor: false,
  };
}

export function createInitialPersonaErrors(): PersonaErrorMap {
  return {
    normal: null,
    friend: null,
    sibling: null,
    mentor: null,
  };
}

export function getPersonaIndex(mode: CompanionMode): number {
  return PERSONA_ORDER.indexOf(mode);
}

export function getAdjacentPersona(
  current: CompanionMode,
  direction: 'next' | 'prev'
): CompanionMode | null {
  const index = getPersonaIndex(current);
  if (index === -1) return null;
  const targetIndex = direction === 'next' ? index + 1 : index - 1;
  if (targetIndex < 0 || targetIndex >= PERSONA_ORDER.length) {
    return null;
  }
  return PERSONA_ORDER[targetIndex];
}

export function getSlideDirection(from: CompanionMode, to: CompanionMode): 1 | -1 {
  return getPersonaIndex(to) >= getPersonaIndex(from) ? 1 : -1;
}

export function getTotalSessionMessageCount(conversations: PersonaConversations): number {
  return PERSONA_ORDER.reduce((sum, mode) => sum + conversations[mode].length, 0);
}

export interface SwipeEvaluationInput {
  dx: number;
  dy: number;
  startedInInteractiveControl: boolean;
}

export function evaluateHorizontalSwipe({
  dx,
  dy,
  startedInInteractiveControl,
}: SwipeEvaluationInput): 'next' | 'prev' | null {
  if (startedInInteractiveControl) return null;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < 56) return null;
  if (absX <= absY * 1.5) return null;
  return dx < 0 ? 'next' : 'prev';
}

export interface WheelSwipeInput {
  deltaX: number;
  deltaY: number;
  insideInput: boolean;
  msSinceLastSwitch: number;
}

export function evaluateWheelSwipe({
  deltaX,
  deltaY,
  insideInput,
  msSinceLastSwitch,
}: WheelSwipeInput): 'next' | 'prev' | null {
  if (insideInput) return null;
  if (msSinceLastSwitch < 450) return null;
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  if (absX < 38) return null;
  if (absX <= absY * 1.6) return null;
  return deltaX > 0 ? 'next' : 'prev';
}

export function formatMessageCountLabel(count: number): string {
  if (count <= 0) return 'New chat';
  if (count === 1) return '1 msg';
  return `${count} msgs`;
}

export function resolveMobileChatHeight(
  visualViewportHeight: number | null | undefined,
  layoutHeight: number
): number | null {
  if (
    typeof visualViewportHeight !== 'number' ||
    !Number.isFinite(visualViewportHeight) ||
    visualViewportHeight <= 0
  ) {
    return null;
  }
  if (visualViewportHeight < layoutHeight - 24) {
    return Math.round(visualViewportHeight);
  }
  return null;
}

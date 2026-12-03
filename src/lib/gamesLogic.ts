// Pure game logic for Memory Match, Pattern Puzzles, and Word Connect
// Supports 2 independent levels per game (Level 1 Easy, Level 2 Medium)

export type GameId = 'memory' | 'pattern' | 'word';
export type GameLevelNumber = 1 | 2;

export interface GameLevelMeta {
  level: GameLevelNumber;
  label: string;
  difficulty: 'Easy' | 'Medium';
  summary: string;
}

export interface GameProgressState {
  unlockedLevels: GameLevelNumber[];
  completedLevels: GameLevelNumber[];
}

export type AllGamesProgression = Record<GameId, GameProgressState>;

export const GAME_LEVEL_LIST: GameLevelNumber[] = [1, 2];

export function createInitialGameProgression(): AllGamesProgression {
  return {
    memory: { unlockedLevels: [1], completedLevels: [] },
    pattern: { unlockedLevels: [1], completedLevels: [] },
    word: { unlockedLevels: [1], completedLevels: [] },
  };
}

export function isLevelUnlocked(
  progression: AllGamesProgression,
  gameId: GameId,
  level: GameLevelNumber
): boolean {
  return progression[gameId].unlockedLevels.includes(level);
}

export function isLevelCompleted(
  progression: AllGamesProgression,
  gameId: GameId,
  level: GameLevelNumber
): boolean {
  return progression[gameId].completedLevels.includes(level);
}

export function completeGameLevel(
  progression: AllGamesProgression,
  gameId: GameId,
  completedLevel: GameLevelNumber
): AllGamesProgression {
  const current = progression[gameId];
  const nextCompleted = current.completedLevels.includes(completedLevel)
    ? current.completedLevels
    : [...current.completedLevels, completedLevel];

  const nextUnlock: GameLevelNumber | null =
    completedLevel === 1 ? 2 : null;

  const nextUnlocked =
    nextUnlock && !current.unlockedLevels.includes(nextUnlock)
      ? [...current.unlockedLevels, nextUnlock]
      : current.unlockedLevels;

  return {
    ...progression,
    [gameId]: {
      unlockedLevels: nextUnlocked,
      completedLevels: nextCompleted,
    },
  };
}

// ---------------------------------------------------------------------------
// 1. MEMORY MATCH (2 Levels: 4 pairs, 6 pairs)
// ---------------------------------------------------------------------------

export interface MemoryCard {
  id: string;
  pairKey: string;
  label: string;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const MEMORY_SYMBOLS: Array<{ pairKey: string; label: string; symbol: string }> = [
  { pairKey: 'leaf', label: 'Sage Leaf', symbol: '🌿' },
  { pairKey: 'tea', label: 'Warm Chai', symbol: '🍵' },
  { pairKey: 'moon', label: 'Calm Moon', symbol: '🌙' },
  { pairKey: 'wave', label: 'Gentle Wave', symbol: '🌊' },
  { pairKey: 'sun', label: 'Morning Sun', symbol: '☀️' },
  { pairKey: 'lotus', label: 'Quiet Bloom', symbol: '🪷' },
];

export const MEMORY_LEVEL_META: Record<
  GameLevelNumber,
  GameLevelMeta & { pairCount: number }
> = {
  1: {
    level: 1,
    label: 'Level 1',
    difficulty: 'Easy',
    pairCount: 4,
    summary: '4 calm symbol pairs (8 cards) for a gentle warm-up.',
  },
  2: {
    level: 2,
    label: 'Level 2',
    difficulty: 'Medium',
    pairCount: 6,
    summary: '6 calm symbol pairs (12 cards) with balanced recall.',
  },
};

export function createMemoryDeck(
  levelOrShuffle:
    | GameLevelNumber
    | (<T>(items: T[]) => T[]) = 2,
  maybeShuffleFn?: <T>(items: T[]) => T[]
): MemoryCard[] {
  const level: GameLevelNumber =
    typeof levelOrShuffle === 'number' ? levelOrShuffle : 2;
  const shuffleFn =
    typeof levelOrShuffle === 'function' ? levelOrShuffle : maybeShuffleFn;

  const pairCount = MEMORY_LEVEL_META[level].pairCount;
  const symbols = MEMORY_SYMBOLS.slice(0, pairCount);

  const base: MemoryCard[] = [];
  symbols.forEach((item) => {
    base.push({
      id: `${item.pairKey}-a`,
      pairKey: item.pairKey,
      label: item.label,
      symbol: item.symbol,
      isFlipped: false,
      isMatched: false,
    });
    base.push({
      id: `${item.pairKey}-b`,
      pairKey: item.pairKey,
      label: item.label,
      symbol: item.symbol,
      isFlipped: false,
      isMatched: false,
    });
  });

  if (shuffleFn) {
    return shuffleFn(base);
  }
  const copy = [...base];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isMemoryGameComplete(cards: MemoryCard[]): boolean {
  return cards.length > 0 && cards.every((card) => card.isMatched);
}

export function evaluateMemoryPair(
  cards: MemoryCard[],
  firstId: string,
  secondId: string
): { isMatch: boolean; nextCards: MemoryCard[] } {
  const first = cards.find((c) => c.id === firstId);
  const second = cards.find((c) => c.id === secondId);
  if (!first || !second || first.id === second.id) {
    return { isMatch: false, nextCards: cards };
  }

  const isMatch = first.pairKey === second.pairKey;
  const nextCards = cards.map((card) => {
    if (card.id === firstId || card.id === secondId) {
      return isMatch
        ? { ...card, isMatched: true, isFlipped: true }
        : { ...card, isFlipped: false };
    }
    return card;
  });

  return { isMatch, nextCards };
}

// ---------------------------------------------------------------------------
// 2. PATTERN PUZZLES (2 Levels × 5 Placements = 10 Total Placements)
// Preserves the 5 original concepts: Shapes, Number Step, Botanical Cycle,
// Mirrored Symmetry, and Directional Flow.
// ---------------------------------------------------------------------------

export interface PatternPuzzleItem {
  id: string;
  level: GameLevelNumber;
  concept: string;
  prompt: string;
  /** Use '?' inside sequence for missing-element challenges, or omit '?' to append at end */
  sequence: string[];
  options: string[];
  answer: string;
  explanation: string;
}

export const PATTERN_LEVEL_META: Record<GameLevelNumber, GameLevelMeta> = {
  1: {
    level: 1,
    label: 'Level 1',
    difficulty: 'Easy',
    summary: '5 foundational rhythm, number, botanical, symmetry, and arrow patterns.',
  },
  2: {
    level: 2,
    label: 'Level 2',
    difficulty: 'Medium',
    summary: '5 longer sequences and missing middle-element puzzles.',
  },
};

export const PATTERN_PUZZLES_BY_LEVEL: Record<GameLevelNumber, PatternPuzzleItem[]> = {
  1: [
    {
      id: 'p1-1',
      level: 1,
      concept: 'Calm Rhythm',
      prompt: 'Which shape completes the calm rhythm?',
      sequence: ['○', '△', '○', '△', '○', '?'],
      options: ['○', '△', '□', '◇'],
      answer: '△',
      explanation: 'The sequence alternates gently between circle and triangle.',
    },
    {
      id: 'p1-2',
      level: 1,
      concept: 'Steady Climb',
      prompt: 'Find the next number in this steady climb:',
      sequence: ['3', '6', '9', '12', '15', '?'],
      options: ['16', '17', '18', '20'],
      answer: '18',
      explanation: 'Each step adds 3 to the previous number.',
    },
    {
      id: 'p1-3',
      level: 1,
      concept: 'Botanical Cycle',
      prompt: 'What comes next in the botanical cycle?',
      sequence: ['🌱', '🌿', '🌸', '🌱', '🌿', '?'],
      options: ['🌱', '🌸', '🍂', '🌿'],
      answer: '🌸',
      explanation: 'The three-step pattern repeats: sprout, leaf, bloom.',
    },
    {
      id: 'p1-4',
      level: 1,
      concept: 'Mirrored Symmetry',
      prompt: 'Notice the mirrored symmetry:',
      sequence: ['2', '4', '8', '4', '2', '?'],
      options: ['2', '4', '8', '16'],
      answer: '4',
      explanation: 'After reaching 2, it rises again: 2, 4, 8, 4, 2, 4.',
    },
    {
      id: 'p1-5',
      level: 1,
      concept: 'Directional Flow',
      prompt: 'Complete the directional flow:',
      sequence: ['↑', '→', '↓', '←', '↑', '?'],
      options: ['↑', '→', '↓', '←'],
      answer: '→',
      explanation: 'The arrow rotates clockwise one quarter-turn each step.',
    },
  ],
  2: [
    {
      id: 'p2-1',
      level: 2,
      concept: 'Calm Rhythm',
      prompt: 'Which shape completes this 3-beat rhythm?',
      sequence: ['○', '○', '△', '○', '○', '△', '○', '?'],
      options: ['○', '△', '□', '◇'],
      answer: '○',
      explanation: 'Every cycle places two circles before one triangle.',
    },
    {
      id: 'p2-2',
      level: 2,
      concept: 'Steady Climb',
      prompt: 'Which number fills the missing step in the climb?',
      sequence: ['5', '10', '15', '?', '25', '30'],
      options: ['18', '20', '22', '24'],
      answer: '20',
      explanation: 'Each steady step increases by 5.',
    },
    {
      id: 'p2-3',
      level: 2,
      concept: 'Botanical Cycle',
      prompt: 'Find the missing stage in the four-part botanical cycle:',
      sequence: ['🌱', '🌿', '🌸', '🍂', '🌱', '🌿', '?', '🍂'],
      options: ['🌱', '🌿', '🌸', '🍂'],
      answer: '🌸',
      explanation: 'The four-season cycle runs sprout, leaf, bloom, fallen leaf.',
    },
    {
      id: 'p2-4',
      level: 2,
      concept: 'Mirrored Symmetry',
      prompt: 'Complete the symmetrical arch:',
      sequence: ['1', '3', '6', '10', '6', '3', '?'],
      options: ['1', '2', '3', '6'],
      answer: '1',
      explanation: 'The numbers mirror cleanly down from 10 back to 1.',
    },
    {
      id: 'p2-5',
      level: 2,
      concept: 'Directional Flow',
      prompt: 'Follow the eight-point compass turn clockwise:',
      sequence: ['↑', '↗', '→', '↘', '↓', '?'],
      options: ['↙', '←', '↘', '↖'],
      answer: '↙',
      explanation: 'The direction turns 45 degrees clockwise each step.',
    },
  ],
};

// Backwards-compatible Level 1 list alias for tests/references
export const PATTERN_PUZZLES: PatternPuzzleItem[] = PATTERN_PUZZLES_BY_LEVEL[1];

export const PATTERN_SYMBOL_LABELS: Record<string, string> = {
  '○': 'Circle',
  '△': 'Triangle',
  '□': 'Square',
  '◇': 'Diamond',
  '↑': 'Up arrow',
  '↗': 'Up-right arrow',
  '→': 'Right arrow',
  '↘': 'Down-right arrow',
  '↓': 'Down arrow',
  '↙': 'Down-left arrow',
  '←': 'Left arrow',
  '↖': 'Up-left arrow',
  '🌱': 'Sprout',
  '🌿': 'Leaf',
  '🌸': 'Bloom',
  '🍂': 'Fallen leaf',
};

export function getPatternSymbolLabel(symbol: string): string {
  if (symbol === '?') return 'Missing tile';
  return PATTERN_SYMBOL_LABELS[symbol] ?? symbol;
}

export function checkPatternAnswer(puzzle: PatternPuzzleItem, choice: string): boolean {
  return puzzle.answer === choice;
}

// ---------------------------------------------------------------------------
// 3. WORD CONNECT (2 Levels × 5 Placements = 10 Total Placements)
// Preserves the 5 original concepts: Calmness, Rest, Hope, Warmth, Breath/Pause.
// ---------------------------------------------------------------------------

export interface WordConnectRound {
  id: string;
  level: GameLevelNumber;
  concept: string;
  clue: string;
  targetWord: string;
  letters: string[];
}

export const WORD_LEVEL_META: Record<GameLevelNumber, GameLevelMeta> = {
  1: {
    level: 1,
    label: 'Level 1',
    difficulty: 'Easy',
    summary: '5 gentle 4–5 letter words with a single extra tile.',
  },
  2: {
    level: 2,
    label: 'Level 2',
    difficulty: 'Medium',
    summary: '5 longer 5–6 letter words with extra decoy letters.',
  },
};

export const WORD_CONNECT_BY_LEVEL: Record<GameLevelNumber, WordConnectRound[]> = {
  1: [
    {
      id: 'w1-1',
      level: 1,
      concept: 'Calmness',
      clue: 'A quiet, settled state of mind',
      targetWord: 'CALM',
      letters: ['L', 'C', 'A', 'M', 'S'],
    },
    {
      id: 'w1-2',
      level: 1,
      concept: 'Rest',
      clue: 'Taking a pause to recharge your energy',
      targetWord: 'REST',
      letters: ['T', 'R', 'E', 'S', 'O'],
    },
    {
      id: 'w1-3',
      level: 1,
      concept: 'Hope',
      clue: 'A gentle feeling that tomorrow can be lighter',
      targetWord: 'HOPE',
      letters: ['P', 'H', 'O', 'E', 'A'],
    },
    {
      id: 'w1-4',
      level: 1,
      concept: 'Warmth',
      clue: 'Kindness and comfort, like a cup of chai',
      targetWord: 'WARM',
      letters: ['R', 'W', 'A', 'M', 'N'],
    },
    {
      id: 'w1-5',
      level: 1,
      concept: 'Pause & Breath',
      clue: 'A slow breath in and out',
      targetWord: 'PAUSE',
      letters: ['U', 'P', 'A', 'S', 'E', 'L'],
    },
  ],
  2: [
    {
      id: 'w2-1',
      level: 2,
      concept: 'Calmness',
      clue: 'Unrushed and quiet inside, even on a busy day',
      targetWord: 'STILL',
      letters: ['T', 'S', 'I', 'L', 'L', 'E', 'N'],
    },
    {
      id: 'w2-2',
      level: 2,
      concept: 'Rest',
      clue: 'Letting tension soften across your shoulders',
      targetWord: 'RELAX',
      letters: ['E', 'R', 'L', 'A', 'X', 'T', 'S'],
    },
    {
      id: 'w2-3',
      level: 2,
      concept: 'Hope',
      clue: 'A steady spark that brightens a long evening',
      targetWord: 'LIGHT',
      letters: ['G', 'H', 'L', 'I', 'T', 'S', 'E'],
    },
    {
      id: 'w2-4',
      level: 2,
      concept: 'Warmth',
      clue: 'A soft, kind tone toward yourself',
      targetWord: 'GENTLE',
      letters: ['N', 'G', 'E', 'T', 'L', 'E', 'R', 'A'],
    },
    {
      id: 'w2-5',
      level: 2,
      concept: 'Pause & Breath',
      clue: 'Inhaling slowly and letting your shoulders drop',
      targetWord: 'BREATH',
      letters: ['R', 'B', 'E', 'A', 'T', 'H', 'S', 'O'],
    },
  ],
};

// Backwards-compatible Level 1 list alias for tests/references
export const WORD_CONNECT_ROUNDS: WordConnectRound[] = WORD_CONNECT_BY_LEVEL[1];

export function evaluateWordAttempt(
  attempt: string,
  targetWord: string
): {
  isCorrect: boolean;
  normalized: string;
} {
  const normalized = attempt.trim().toUpperCase();
  return {
    isCorrect: normalized === targetWord.toUpperCase(),
    normalized,
  };
}

export function canSpellWordFromTiles(targetWord: string, letters: string[]): boolean {
  const pool = [...letters.map((l) => l.toUpperCase())];
  for (const ch of targetWord.toUpperCase()) {
    const idx = pool.indexOf(ch);
    if (idx === -1) return false;
    pool.splice(idx, 1);
  }
  return true;
}

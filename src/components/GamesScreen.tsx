import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Delete,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  checkPatternAnswer,
  completeGameLevel,
  createMemoryDeck,
  evaluateMemoryPair,
  evaluateWordAttempt,
  GAME_LEVEL_LIST,
  getPatternSymbolLabel,
  isLevelCompleted,
  isLevelUnlocked,
  isMemoryGameComplete,
  MEMORY_LEVEL_META,
  PATTERN_LEVEL_META,
  PATTERN_PUZZLES_BY_LEVEL,
  WORD_CONNECT_BY_LEVEL,
  WORD_LEVEL_META,
  type AllGamesProgression,
  type GameId,
  type GameLevelMeta,
  type GameLevelNumber,
  type MemoryCard,
} from '../lib/gamesLogic';
import { playSoftChime } from '../lib/soundscapeEngine';
import type { ScreenId } from '../lib/types';
import { SanctuarySubNav } from './SanctuarySubNav';
import { GameIllustration } from './WellbeingIllustrations';

interface GamesScreenProps {
  gentleSoundFx: boolean;
  progression: AllGamesProgression;
  onUpdateProgression: React.Dispatch<React.SetStateAction<AllGamesProgression>>;
  onNavigate: (screen: ScreenId) => void;
}

const LEVEL_CARD_STYLES: Record<GameLevelNumber, { bg: string; border: string }> = {
  1: { bg: 'bg-[#DDEBF5]/85', border: 'border-[#8DB8D8]' },
  2: { bg: 'bg-[#EAE8F7]/85', border: 'border-[#B9B3E6]' },
};

const GAME_CARDS: Array<{
  id: GameId;
  title: string;
  shortTitle: string;
  tagline: string;
  bg: string;
  border: string;
}> = [
  {
    id: 'memory',
    title: 'Memory Game',
    shortTitle: 'Memory',
    tagline: 'Flip two cards at a time to pair calm botanical and nature symbols.',
    bg: 'bg-[#DDEBF5]/75',
    border: 'border-[#8DB8D8]/80',
  },
  {
    id: 'pattern',
    title: 'Pattern Puzzles',
    shortTitle: 'Patterns',
    tagline: 'Spot rhythms, number steps, botanical cycles, symmetry, and directional flow.',
    bg: 'bg-[#EAE8F7]/80',
    border: 'border-[#B9B3E6]/80',
  },
  {
    id: 'word',
    title: 'Word Connect',
    shortTitle: 'Words',
    tagline: 'Tap letter tiles in order to form calm, grounding words from gentle clues.',
    bg: 'bg-[#F9E5DA]/80',
    border: 'border-[#EFB99A]/80',
  },
];

export const GamesScreen: React.FC<GamesScreenProps> = ({
  gentleSoundFx,
  progression,
  onUpdateProgression,
  onNavigate,
}) => {
  const [activeGame, setActiveGame] = useState<GameId>('memory');
  const [viewMode, setViewMode] = useState<'hub' | 'levels' | 'play'>('hub');
  const [minutesElapsed, setMinutesElapsed] = useState(0);

  // Mindful ~20-minute break guideline timer (applies to Games only, never stored)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setMinutesElapsed((m) => m + 1);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // -------------------------------------------------------------------------
  // 1. MEMORY MATCH STATE
  // -------------------------------------------------------------------------
  const [memoryLevel, setMemoryLevel] = useState<GameLevelNumber>(1);
  const [cards, setCards] = useState<MemoryCard[]>(() => createMemoryDeck(1));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  const memoryWon = isMemoryGameComplete(cards);
  const memoryMatchedPairs = cards.filter((c) => c.isMatched).length / 2;
  const memoryTotalPairs = MEMORY_LEVEL_META[memoryLevel].pairCount;

  const startMemoryLevel = (level: GameLevelNumber) => {
    setMemoryLevel(level);
    setCards(createMemoryDeck(level));
    setSelectedIds([]);
    setMoves(0);
    setIsLocked(false);
    setActiveGame('memory');
    setViewMode('play');
  };

  useEffect(() => {
    if (memoryWon && activeGame === 'memory' && viewMode === 'play') {
      onUpdateProgression((prev) => completeGameLevel(prev, 'memory', memoryLevel));
    }
  }, [memoryWon, activeGame, viewMode, memoryLevel, onUpdateProgression]);

  const handleFlipCard = (cardId: string) => {
    if (isLocked) return;
    const target = cards.find((c) => c.id === cardId);
    if (!target || target.isFlipped || target.isMatched) return;

    playSoftChime(gentleSoundFx);
    const flippedCards = cards.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c));
    setCards(flippedCards);

    if (selectedIds.length === 0) {
      setSelectedIds([cardId]);
      return;
    }

    const firstId = selectedIds[0];
    setMoves((m) => m + 1);
    setSelectedIds([]);
    setIsLocked(true);

    const evaluation = evaluateMemoryPair(flippedCards, firstId, cardId);
    if (evaluation.isMatch) {
      setCards(evaluation.nextCards);
      setIsLocked(false);
    } else {
      window.setTimeout(() => {
        setCards(evaluation.nextCards);
        setIsLocked(false);
      }, 650);
    }
  };

  // -------------------------------------------------------------------------
  // 2. PATTERN PUZZLES STATE (2 Levels × 5 Placements)
  // -------------------------------------------------------------------------
  const [patternLevel, setPatternLevel] = useState<GameLevelNumber>(1);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [patternFeedback, setPatternFeedback] = useState<'correct' | 'try-again' | null>(null);
  const [patternLevelComplete, setPatternLevelComplete] = useState(false);

  const patternLevelPuzzles = PATTERN_PUZZLES_BY_LEVEL[patternLevel];
  const currentPuzzle = patternLevelPuzzles[puzzleIdx];

  const startPatternLevel = (level: GameLevelNumber) => {
    setPatternLevel(level);
    setPuzzleIdx(0);
    setSelectedChoice(null);
    setPatternFeedback(null);
    setPatternLevelComplete(false);
    setActiveGame('pattern');
    setViewMode('play');
  };

  const handleSelectPatternOption = (choice: string) => {
    if (patternFeedback === 'correct' || patternLevelComplete) return;
    setSelectedChoice(choice);
    const ok = checkPatternAnswer(currentPuzzle, choice);
    setPatternFeedback(ok ? 'correct' : 'try-again');
    if (ok) {
      playSoftChime(gentleSoundFx);
      if (puzzleIdx === patternLevelPuzzles.length - 1) {
        setPatternLevelComplete(true);
        onUpdateProgression((prev) => completeGameLevel(prev, 'pattern', patternLevel));
      }
    }
  };

  const handleNextPuzzle = () => {
    if (puzzleIdx < patternLevelPuzzles.length - 1) {
      setPuzzleIdx((idx) => idx + 1);
      setSelectedChoice(null);
      setPatternFeedback(null);
    }
  };

  // -------------------------------------------------------------------------
  // 3. WORD CONNECT STATE (2 Levels × 5 Placements)
  // -------------------------------------------------------------------------
  const [wordLevel, setWordLevel] = useState<GameLevelNumber>(1);
  const [wordRoundIdx, setWordRoundIdx] = useState(0);
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);
  const [wordStatus, setWordStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [showWordHint, setShowWordHint] = useState(false);
  const [wordLevelComplete, setWordLevelComplete] = useState(false);

  const wordLevelRounds = WORD_CONNECT_BY_LEVEL[wordLevel];
  const currentWordRound = wordLevelRounds[wordRoundIdx];
  const builtWord = usedTileIndices.map((idx) => currentWordRound.letters[idx]).join('');

  const startWordLevel = (level: GameLevelNumber) => {
    setWordLevel(level);
    setWordRoundIdx(0);
    setUsedTileIndices([]);
    setWordStatus('idle');
    setShowWordHint(false);
    setWordLevelComplete(false);
    setActiveGame('word');
    setViewMode('play');
  };

  const handleTapLetter = (tileIndex: number) => {
    if (usedTileIndices.includes(tileIndex) || wordStatus === 'correct') return;
    playSoftChime(gentleSoundFx);
    setUsedTileIndices((prev) => [...prev, tileIndex]);
    setWordStatus('idle');
  };

  const handleBackspaceWord = () => {
    setUsedTileIndices((prev) => prev.slice(0, -1));
    setWordStatus('idle');
  };

  const handleClearWord = () => {
    setUsedTileIndices([]);
    setWordStatus('idle');
  };

  const handleSubmitWord = () => {
    if (!builtWord || wordStatus === 'correct') return;
    const { isCorrect } = evaluateWordAttempt(builtWord, currentWordRound.targetWord);
    setWordStatus(isCorrect ? 'correct' : 'incorrect');
    if (isCorrect) {
      playSoftChime(gentleSoundFx);
      if (wordRoundIdx === wordLevelRounds.length - 1) {
        setWordLevelComplete(true);
        onUpdateProgression((prev) => completeGameLevel(prev, 'word', wordLevel));
      }
    }
  };

  const handleNextWordRound = () => {
    if (wordRoundIdx < wordLevelRounds.length - 1) {
      setWordRoundIdx((idx) => idx + 1);
      setUsedTileIndices([]);
      setWordStatus('idle');
      setShowWordHint(false);
    }
  };

  const handleSelectGame = (game: GameId) => {
    setActiveGame(game);
    setViewMode('levels');
  };

  // Shared Level Selector Renderer (Independent per Game)
  const renderLevelSelection = (
    gameId: GameId,
    gameTitle: string,
    gameDescription: string,
    levelMeta: Record<GameLevelNumber, GameLevelMeta>,
    onStartLevel: (lvl: GameLevelNumber) => void
  ) => {
    const completedCount = progression[gameId].completedLevels.length;

    return (
      <section className="rounded-3xl bg-white border border-[#1F2430]/10 p-5 sm:p-7 lg:p-8 space-y-6 card-elevated">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1F2430]/10">
          <div className="flex items-center gap-4 min-w-0">
            <GameIllustration gameId={gameId} className="w-16 h-14 shrink-0 hidden sm:block" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('hub')}
                  className="min-h-[36px] inline-flex items-center text-xs font-semibold text-[#4A437A] hover:underline"
                >
                  All Games
                </button>
                <span className="text-xs text-[#555B6E]">/</span>
                <span className="text-xs font-medium text-[#555B6E]">{gameTitle}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1F2430]">{gameTitle}</h2>
              <p className="text-sm text-[#555B6E]">{gameDescription}</p>
            </div>
          </div>

          <span className="font-mono text-xs font-semibold text-[#4A437A] tabular-nums whitespace-nowrap">
            {completedCount} / {GAME_LEVEL_LIST.length} levels completed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GAME_LEVEL_LIST.map((lvl) => {
            const meta = levelMeta[lvl];
            const unlocked = isLevelUnlocked(progression, gameId, lvl);
            const completed = isLevelCompleted(progression, gameId, lvl);
            const style = LEVEL_CARD_STYLES[lvl];

            return (
              <div
                key={lvl}
                className={`rounded-3xl border p-5 flex flex-col justify-between gap-5 transition-all ${
                  unlocked
                    ? `${style.bg} ${style.border}`
                    : 'bg-[#F8F7FC] border-[#1F2430]/12 opacity-80'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#4A437A]">
                      {meta.label} · {meta.difficulty}
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F2430]">
                        <CheckCircle2 className="w-4 h-4 text-[#4A437A]" />
                        <span>Completed</span>
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#555B6E]">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Locked</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#4A437A]">Unlocked</span>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#1F2430]">
                    {meta.difficulty} Stage
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555B6E] leading-relaxed">
                    {meta.summary}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onStartLevel(lvl)}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap"
                  >
                    {completed ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{completed ? `Replay ${meta.label}` : `Play ${meta.label}`}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-white border border-[#1F2430]/12 text-[#555B6E] text-xs font-medium cursor-not-allowed whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Complete Level {lvl - 1} to unlock</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 pb-24 md:pb-12 lg:pb-14 space-y-6 lg:space-y-7">
      <header className="flex items-center justify-between gap-3 pb-3 border-b border-[#1F2430]/10">
        <div className="flex items-center gap-3">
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
              Digital Sanctuary · Mindful Breaks
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[#1F2430]">
              Games & Puzzles
            </h1>
          </div>
        </div>
      </header>

      <div className="space-y-6 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-5">
        <SanctuarySubNav active="games" onNavigate={onNavigate} />

        {/* ~20-Minute Mindful Usage Guideline (Games Only) */}
        <div className="rounded-2xl bg-[#EAE8F7]/75 border border-[#B9B3E6]/65 px-4 py-3 lg:py-2.5 lg:flex-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1F2430]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#4A437A] shrink-0" />
            <span>
              {minutesElapsed >= 20
                ? 'You have been playing for ~20 minutes—consider resting your eyes or taking a stretch.'
                : 'Mindful break guideline: keep game breaks gentle, around 20 minutes. Progress stays in this session only.'}
            </span>
          </div>
          <span className="font-mono text-[#555B6E] tabular-nums whitespace-nowrap">
            {minutesElapsed}m in games
          </span>
        </div>
      </div>

      {/* GAMES HUB VIEW */}
      {viewMode === 'hub' ? (
        <section aria-label="Choose a game" className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {GAME_CARDS.map((game) => {
            const completedCount = progression[game.id].completedLevels.length;
            const unlockedMax = Math.max(...progression[game.id].unlockedLevels);
            return (
              <div
                key={game.id}
                className={`rounded-3xl ${game.bg} border ${game.border} p-6 lg:p-7 flex flex-col justify-between gap-5 lg:gap-6 card-elevated card-interactive`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#4A437A] tabular-nums">
                      {completedCount} / {GAME_LEVEL_LIST.length} completed
                    </span>
                    <span className="text-xs text-[#555B6E]">Level {unlockedMax} unlocked</span>
                  </div>

                  <div className="rounded-2xl bg-white/75 border border-[#1F2430]/6 p-4 lg:p-5 flex items-center justify-center">
                    <GameIllustration gameId={game.id} className="w-24 h-20 lg:w-28 lg:h-22" />
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl lg:text-[22px] font-semibold text-[#1F2430]">
                      {game.title}
                    </h2>
                    <p className="text-sm text-[#1F2430]/80 leading-relaxed">{game.tagline}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectGame(game.id)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] transition-colors whitespace-nowrap"
                >
                  <span>Explore Levels</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </section>
      ) : (
        <div
          className={`space-y-6 mx-auto w-full ${
            viewMode === 'play' ? 'lg:max-w-3xl xl:max-w-[820px]' : 'lg:max-w-4xl'
          }`}
        >
          {/* Quick Switcher Tabs when inside Levels/Play */}
          <div
            role="tablist"
            aria-label="Choose a game"
            className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#1F2430]/10"
          >
            {GAME_CARDS.map((game) => (
              <button
                key={game.id}
                type="button"
                role="tab"
                aria-selected={activeGame === game.id}
                onClick={() => handleSelectGame(game.id)}
                className={`min-h-[44px] px-1.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors min-w-0 truncate ${
                  activeGame === game.id
                    ? 'bg-[#4A437A] text-white'
                    : 'text-[#555B6E] hover:text-[#1F2430] hover:bg-[#F8F7FC]'
                }`}
              >
                <span className="min-[520px]:hidden">{game.shortTitle}</span>
                <span className="hidden min-[520px]:inline">{game.title}</span>
              </button>
            ))}
          </div>

          {/* =================================================================== */}
          {/* 1. MEMORY GAME (3D Flip Cards) */}
          {/* =================================================================== */}
          {activeGame === 'memory' &&
            (viewMode === 'levels' ? (
              renderLevelSelection(
                'memory',
                'Memory Game',
                'Flip two cards at a time to pair calm symbols across two progressive board sizes.',
                MEMORY_LEVEL_META,
                startMemoryLevel
              )
            ) : (
              <section className="rounded-3xl bg-white border border-[#1F2430]/10 p-4 sm:p-7 space-y-5 card-elevated">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode('levels')}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#F8F7FC] border border-[#1F2430]/12 hover:bg-[#EAE8F7] text-xs font-semibold text-[#1F2430] transition-colors whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All Levels</span>
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#555B6E] tabular-nums">
                        {memoryMatchedPairs}/{memoryTotalPairs} pairs · {moves} moves
                      </span>
                      <button
                        type="button"
                        onClick={() => startMemoryLevel(memoryLevel)}
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 text-[#1F2430] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                      Memory Game · Level {memoryLevel} ({MEMORY_LEVEL_META[memoryLevel].difficulty})
                    </h2>
                    <p className="text-xs sm:text-sm text-[#555B6E]">
                      Flip two cards at a time to pair all {memoryTotalPairs} calm symbols.
                    </p>
                  </div>
                </div>

                {memoryWon && (
                  <div
                    role="status"
                    className="rounded-2xl bg-[#9CC5A8]/25 border border-[#9CC5A8] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2430]">
                      <CheckCircle2 className="w-5 h-5 text-[#4A437A] shrink-0" />
                      <span>
                        Level {memoryLevel} complete—all {memoryTotalPairs} pairs matched in {moves}{' '}
                        moves.
                        {memoryLevel < 2 ? ` Level ${memoryLevel + 1} is now unlocked.` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startMemoryLevel(memoryLevel)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#1F2430]/12 text-[#1F2430] text-xs font-semibold whitespace-nowrap"
                      >
                        Replay Level
                      </button>
                      {memoryLevel < 2 ? (
                        <button
                          type="button"
                          onClick={() => startMemoryLevel((memoryLevel + 1) as GameLevelNumber)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Next Level</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setViewMode('levels')}
                          className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          All Levels
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div
                  className={`grid gap-2 sm:gap-3 lg:gap-3.5 lg:max-w-[660px] lg:mx-auto lg:w-full ${
                    memoryLevel === 1
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-3 sm:grid-cols-4'
                  }`}
                >
                  {cards.map((card, idx) => {
                    const faceUp = card.isFlipped || card.isMatched;
                    const cardAriaLabel = card.isMatched
                      ? `${card.label}, matched`
                      : faceUp
                      ? `${card.label}, revealed`
                      : `Hidden card ${idx + 1}`;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleFlipCard(card.id)}
                        disabled={faceUp || isLocked}
                        aria-pressed={faceUp}
                        aria-label={cardAriaLabel}
                        className="perspective-1000 aspect-[4/3] min-h-[68px] sm:min-h-[84px] lg:min-h-[96px] w-full rounded-2xl"
                      >
                        <div className={`flip-card-inner ${faceUp ? 'flip-card-flipped' : ''}`}>
                          {/* Card Back */}
                          <span className="flip-card-face rounded-2xl bg-gradient-to-br from-[#DDEBF5] to-[#EAE8F7] border border-[#8DB8D8]/80 hover:border-[#4A437A]/50 flex flex-col items-center justify-center shadow-xs">
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 32 32"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle
                                cx="16"
                                cy="16"
                                r="12"
                                stroke="#4A437A"
                                strokeOpacity="0.35"
                                strokeWidth="1.5"
                              />
                              <path
                                d="M16 9C16 9 20.5 12.2 20.5 16.5C20.5 19.2 18.5 21 16 21C13.5 21 11.5 19.2 11.5 16.5C11.5 12.2 16 9 16 9Z"
                                fill="#4A437A"
                                fillOpacity="0.45"
                              />
                            </svg>
                          </span>

                          {/* Card Front */}
                          <span
                            className={`flip-card-face flip-card-front rounded-2xl border flex flex-col items-center justify-center gap-0.5 sm:gap-1 px-1 shadow-xs ${
                              card.isMatched
                                ? 'bg-[#9CC5A8]/25 border-[#9CC5A8] text-[#1F2430]'
                                : 'bg-[#FAF7F2] border-[#4A437A] text-[#1F2430]'
                            }`}
                          >
                            <span className="text-xl sm:text-3xl leading-none" aria-hidden="true">
                              {card.symbol}
                            </span>
                            <span className="text-[10px] sm:text-[11px] font-semibold text-[#555B6E] truncate max-w-full">
                              {card.label}
                            </span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

          {/* =================================================================== */}
          {/* 2. PATTERN PUZZLES (2 Levels × 5 Placements = 10 Total) */}
          {/* =================================================================== */}
          {activeGame === 'pattern' &&
            (viewMode === 'levels' ? (
              renderLevelSelection(
                'pattern',
                'Pattern Puzzles',
                'Explore five pattern concepts—shapes, numbers, botanical cycles, symmetry, and directional flow—across two levels.',
                PATTERN_LEVEL_META,
                startPatternLevel
              )
            ) : (
              <section className="rounded-3xl bg-white border border-[#1F2430]/10 p-4 sm:p-7 space-y-5 card-elevated">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode('levels')}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#F8F7FC] border border-[#1F2430]/12 hover:bg-[#EAE8F7] text-xs font-semibold text-[#1F2430] transition-colors whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All Levels</span>
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#555B6E] tabular-nums">
                        Puzzle {puzzleIdx + 1} / {patternLevelPuzzles.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => startPatternLevel(patternLevel)}
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 text-[#1F2430] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                      Pattern Puzzles · Level {patternLevel} (
                      {PATTERN_LEVEL_META[patternLevel].difficulty})
                    </h2>
                    <p className="text-xs sm:text-sm text-[#555B6E]">
                      {currentPuzzle.concept} · Find the tile that fits the sequence.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {patternLevelPuzzles.map((p, i) => {
                    const done = i < puzzleIdx || (i === puzzleIdx && patternFeedback === 'correct');
                    const active = i === puzzleIdx;
                    return (
                      <div
                        key={p.id}
                        className={`h-1.5 rounded-full transition-colors ${
                          done ? 'bg-[#4A437A]' : active ? 'bg-[#B9B3E6]' : 'bg-[#EAE8F7]'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-[#FAF7F2] border border-[#1F2430]/8 p-4 sm:p-6 space-y-4">
                  <p className="text-sm font-medium text-[#1F2430]">{currentPuzzle.prompt}</p>
                  <div
                    role="list"
                    aria-label="Pattern sequence"
                    className="flex flex-wrap items-center gap-2 sm:gap-3"
                  >
                    {currentPuzzle.sequence.map((item, i) => {
                      const isMissingSlot = item === '?';
                      if (isMissingSlot) {
                        const revealedLabel =
                          patternFeedback === 'correct'
                            ? getPatternSymbolLabel(currentPuzzle.answer)
                            : 'Missing tile';
                        return (
                          <div
                            key={i}
                            role="listitem"
                            aria-label={revealedLabel}
                            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center text-xl font-semibold transition-all ${
                              patternFeedback === 'correct'
                                ? 'bg-[#9CC5A8]/25 border-[#9CC5A8] text-[#1F2430]'
                                : 'bg-[#EAE8F7] border-dashed border-[#4A437A] text-[#4A437A]'
                            }`}
                          >
                            <span aria-hidden="true">
                              {patternFeedback === 'correct' ? currentPuzzle.answer : '?'}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={i}
                          role="listitem"
                          aria-label={getPatternSymbolLabel(item)}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border border-[#1F2430]/10 shadow-xs flex items-center justify-center text-xl font-semibold text-[#1F2430]"
                        >
                          <span aria-hidden="true">{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {currentPuzzle.options.map((opt) => {
                    const isSelected = selectedChoice === opt;
                    const isCorrectOption =
                      opt === currentPuzzle.answer && patternFeedback === 'correct';
                    const isTriedWrong = isSelected && patternFeedback === 'try-again';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectPatternOption(opt)}
                        disabled={patternFeedback === 'correct'}
                        aria-pressed={isSelected}
                        aria-label={`Choose ${getPatternSymbolLabel(opt)}${
                          isCorrectOption ? ', correct' : isTriedWrong ? ', tried' : ''
                        }`}
                        className={`min-h-[58px] px-2 rounded-2xl border text-xl font-semibold transition-all flex items-center justify-center gap-1.5 ${
                          isCorrectOption
                            ? 'bg-[#9CC5A8]/25 border-[#9CC5A8] text-[#1F2430] shadow-xs'
                            : isTriedWrong
                            ? 'bg-[#F9E5DA] border-[#EFB99A] text-[#1F2430]'
                            : 'bg-[#F8F7FC] border-[#1F2430]/12 hover:bg-[#EAE8F7] text-[#1F2430]'
                        }`}
                      >
                        <span aria-hidden="true">{opt}</span>
                        {isTriedWrong && (
                          <span className="text-[11px] font-medium text-[#7A3528]">Tried</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {patternFeedback === 'correct' && !patternLevelComplete && (
                  <div className="rounded-2xl bg-[#9CC5A8]/25 border border-[#9CC5A8] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#1F2430]">Nice catch.</p>
                      <p className="text-xs text-[#555B6E]">{currentPuzzle.explanation}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextPuzzle}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      <span>Next Puzzle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {patternLevelComplete && (
                  <div
                    role="status"
                    className="rounded-2xl bg-[#9CC5A8]/25 border border-[#9CC5A8] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#1F2430]">
                        Level {patternLevel} complete—all 5 pattern puzzles solved.
                        {patternLevel < 2 ? ` Level ${patternLevel + 1} is now unlocked.` : ''}
                      </p>
                      <p className="text-xs text-[#555B6E]">{currentPuzzle.explanation}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startPatternLevel(patternLevel)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#1F2430]/12 text-[#1F2430] text-xs font-semibold whitespace-nowrap"
                      >
                        Replay Level
                      </button>
                      {patternLevel < 2 ? (
                        <button
                          type="button"
                          onClick={() => startPatternLevel((patternLevel + 1) as GameLevelNumber)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Next Level</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setViewMode('levels')}
                          className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          All Levels
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {patternFeedback === 'try-again' && (
                  <p role="status" className="text-xs font-medium text-[#7A3528]">
                    Not quite that one—take another look at the rhythm and try another tile.
                  </p>
                )}
              </section>
            ))}

          {/* =================================================================== */}
          {/* 3. WORD CONNECT (2 Levels × 5 Placements = 10 Total) */}
          {/* =================================================================== */}
          {activeGame === 'word' &&
            (viewMode === 'levels' ? (
              renderLevelSelection(
                'word',
                'Word Connect',
                'Connect calm letter tiles to form grounding words across two progressively richer levels.',
                WORD_LEVEL_META,
                startWordLevel
              )
            ) : (
              <section className="rounded-3xl bg-white border border-[#1F2430]/10 p-4 sm:p-7 space-y-5 card-elevated">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode('levels')}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#F8F7FC] border border-[#1F2430]/12 hover:bg-[#EAE8F7] text-xs font-semibold text-[#1F2430] transition-colors whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All Levels</span>
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#555B6E] tabular-nums">
                        Word {wordRoundIdx + 1} / {wordLevelRounds.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => startWordLevel(wordLevel)}
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#EAE8F7] hover:bg-[#B9B3E6]/45 text-[#1F2430] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1F2430]">
                      Word Connect · Level {wordLevel} ({WORD_LEVEL_META[wordLevel].difficulty})
                    </h2>
                    <p className="text-xs sm:text-sm text-[#555B6E]">
                      {currentWordRound.concept} · Tap letters in order to match the clue.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {wordLevelRounds.map((w, i) => {
                    const done = i < wordRoundIdx || (i === wordRoundIdx && wordStatus === 'correct');
                    const active = i === wordRoundIdx;
                    return (
                      <div
                        key={w.id}
                        className={`h-1.5 rounded-full transition-colors ${
                          done ? 'bg-[#4A437A]' : active ? 'bg-[#B9B3E6]' : 'bg-[#EAE8F7]'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-[#FAF7F2] border border-[#1F2430]/8 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-[#1F2430]">
                      <span className="font-semibold">Clue:</span> {currentWordRound.clue}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowWordHint((v) => !v)}
                      aria-expanded={showWordHint}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A437A] min-h-[44px] px-2.5 rounded-xl hover:bg-white/75"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{showWordHint ? 'Hide Hint' : 'Show Hint'}</span>
                    </button>
                  </div>

                  {showWordHint && (
                    <p className="text-xs text-[#555B6E]">
                      Hint: Starts with{' '}
                      <strong className="text-[#1F2430]">{currentWordRound.targetWord[0]}</strong> and
                      has{' '}
                      <strong className="text-[#1F2430]">{currentWordRound.targetWord.length}</strong>{' '}
                      letters.
                    </p>
                  )}

                  {/* Crisp Target Word Slot Boxes */}
                  <div
                    role="status"
                    aria-live="polite"
                    aria-label={builtWord ? `Current word: ${builtWord}` : 'Current word is empty'}
                    className="min-h-[64px] rounded-2xl bg-white border border-[#1F2430]/12 px-3 sm:px-4 py-3 flex flex-wrap items-center justify-center gap-2"
                  >
                    {builtWord.length > 0 ? (
                      builtWord.split('').map((ch, idx) => (
                        <span
                          key={idx}
                          className={`w-10 h-11 rounded-xl border flex items-center justify-center font-mono text-lg font-bold ${
                            wordStatus === 'correct'
                              ? 'bg-[#9CC5A8]/25 border-[#9CC5A8] text-[#1F2430]'
                              : 'bg-[#EAE8F7]/65 border-[#B9B3E6] text-[#4A437A]'
                          }`}
                        >
                          {ch}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#555B6E]">
                        Tap letters below ({currentWordRound.targetWord.length} letters)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  {currentWordRound.letters.map((letter, idx) => {
                    const isUsed = usedTileIndices.includes(idx);
                    return (
                      <button
                        key={`${letter}-${idx}`}
                        type="button"
                        onClick={() => handleTapLetter(idx)}
                        disabled={isUsed || wordStatus === 'correct'}
                        aria-label={isUsed ? `${letter} (used)` : `Add letter ${letter}`}
                        className={`w-12 h-12 sm:w-13 sm:h-13 rounded-2xl border font-mono text-lg font-semibold transition-all ${
                          isUsed
                            ? 'bg-[#EAE8F7]/45 border-dashed border-[#1F2430]/20 text-[#555B6E]/60 scale-95'
                            : 'bg-white border-[#1F2430]/15 text-[#1F2430] hover:bg-[#EAE8F7]/75 hover:border-[#4A437A]/50 shadow-xs'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleBackspaceWord}
                      disabled={usedTileIndices.length === 0 || wordStatus === 'correct'}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#1F2430]/15 text-xs font-semibold text-[#1F2430] disabled:opacity-40"
                    >
                      <Delete className="w-4 h-4" />
                      <span>Undo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearWord}
                      disabled={usedTileIndices.length === 0 || wordStatus === 'correct'}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#1F2430]/15 text-xs font-semibold text-[#1F2430] disabled:opacity-40"
                    >
                      Clear
                    </button>
                  </div>

                  {wordStatus === 'correct' && !wordLevelComplete ? (
                    <button
                      type="button"
                      onClick={handleNextWordRound}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] whitespace-nowrap"
                    >
                      <span>Next Word</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : wordStatus !== 'correct' ? (
                    <button
                      type="button"
                      onClick={handleSubmitWord}
                      disabled={builtWord.length === 0}
                      className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#4A437A] text-white text-sm font-semibold hover:bg-[#3C3665] disabled:opacity-40 whitespace-nowrap"
                    >
                      Check Word
                    </button>
                  ) : null}
                </div>

                {wordStatus === 'correct' && !wordLevelComplete && (
                  <p role="status" className="text-sm font-semibold text-[#4A437A]">
                    Well done—&ldquo;{currentWordRound.targetWord}&rdquo; fits gently.
                  </p>
                )}

                {wordLevelComplete && (
                  <div
                    role="status"
                    className="rounded-2xl bg-[#9CC5A8]/25 border border-[#9CC5A8] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2430]">
                      <CheckCircle2 className="w-5 h-5 text-[#4A437A] shrink-0" />
                      <span>
                        Level {wordLevel} complete—all 5 words solved.
                        {wordLevel < 2 ? ` Level ${wordLevel + 1} is now unlocked.` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startWordLevel(wordLevel)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#1F2430]/12 text-[#1F2430] text-xs font-semibold whitespace-nowrap"
                      >
                        Replay Level
                      </button>
                      {wordLevel < 2 ? (
                        <button
                          type="button"
                          onClick={() => startWordLevel((wordLevel + 1) as GameLevelNumber)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Next Level</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setViewMode('levels')}
                          className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#4A437A] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          All Levels
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {wordStatus === 'incorrect' && (
                  <p role="status" className="text-xs font-medium text-[#7A3528]">
                    That combination doesn&apos;t match the clue yet—tap Undo or Clear to try again.
                  </p>
                )}
              </section>
            ))}
        </div>
      )}
    </div>
  );
};

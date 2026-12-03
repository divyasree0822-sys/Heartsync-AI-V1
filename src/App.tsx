import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { BottomNav } from './components/BottomNav';
import { CompanionChatScreen } from './components/CompanionChatScreen';
import { DigitalSanctuaryScreen } from './components/DigitalSanctuaryScreen';
import { GamesScreen } from './components/GamesScreen';
import { GroundingExerciseScreen } from './components/GroundingExerciseScreen';
import { GroundingOverviewScreen } from './components/GroundingOverviewScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { ModeSelectionScreen } from './components/ModeSelectionScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { SettingsScreen } from './components/SettingsScreen';
import { SoundscapesScreen } from './components/SoundscapesScreen';
import { TopNav } from './components/TopNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { detectSeriousDistress } from './lib/companionConfig';
import { createInitialSessionContext } from './lib/onboardingData';
import { createInitialGameProgression, type AllGamesProgression } from './lib/gamesLogic';
import type { GroundingActivityId } from './lib/groundingData';
import {
  createEmptyPersonaConversations,
  createInitialPersonaErrors,
  createInitialPersonaLoading,
  getTotalSessionMessageCount,
  PERSONA_ORDER,
  resolveMobileChatHeight,
  type PersonaConversations,
  type PersonaErrorMap,
  type PersonaLoadingMap,
} from './lib/personaNavigation';
import type {
  AppPreferences,
  ChatMessage,
  CompanionMode,
  LanguageHint,
  ScreenId,
  SessionUserContext,
} from './lib/types';

function getInitialScreen(): ScreenId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'home';
    }
  }
  return 'welcome';
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const CLIENT_REQUEST_TIMEOUT_MS = 70000;

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(getInitialScreen);
  const [activeMode, setActiveMode] = useState<CompanionMode>('normal');
  const [conversationsByMode, setConversationsByMode] = useState<PersonaConversations>(
    createEmptyPersonaConversations
  );
  const [loadingByMode, setLoadingByMode] = useState<PersonaLoadingMap>(
    createInitialPersonaLoading
  );
  const [errorByMode, setErrorByMode] = useState<PersonaErrorMap>(
    createInitialPersonaErrors
  );
  const [preferences, setPreferences] = useState<AppPreferences>(() => ({
    languageHint: 'auto',
    gentleSoundFx: false,
    reducedMotion:
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false),
  }));
  const [selectedGroundingId, setSelectedGroundingId] = useState<GroundingActivityId>(
    'five-four-three-two-one'
  );
  const [gameProgression, setGameProgression] = useState<AllGamesProgression>(
    createInitialGameProgression
  );
  const [sessionContext, setSessionContext] = useState<SessionUserContext>(
    createInitialSessionContext
  );
  const [chatViewportHeight, setChatViewportHeight] = useState<number | null>(null);

  // Synchronous refs eliminate stale closures and prevent duplicate concurrent sends/retries
  const conversationsRef = useRef<PersonaConversations>(conversationsByMode);
  conversationsRef.current = conversationsByMode;

  const inFlightByModeRef = useRef<Record<CompanionMode, boolean>>(createInitialPersonaLoading());
  const requestGenerationByModeRef = useRef<Record<CompanionMode, number>>({
    normal: 0,
    friend: 0,
    sibling: 0,
    mentor: 0,
  });
  const abortControllersByModeRef = useRef<Record<CompanionMode, AbortController | null>>({
    normal: null,
    friend: null,
    sibling: null,
    mentor: null,
  });

  useEffect(() => {
    const controllers = abortControllersByModeRef.current;
    return () => {
      for (const modeKey of PERSONA_ORDER) {
        controllers[modeKey]?.abort();
        controllers[modeKey] = null;
      }
    };
  }, []);

  useEffect(() => {
    if (screen !== 'chat' || typeof window === 'undefined') {
      setChatViewportHeight(null);
      return;
    }

    const vv = window.visualViewport;
    const updateHeight = () => {
      const nextHeight = resolveMobileChatHeight(vv?.height, window.innerHeight);
      setChatViewportHeight(nextHeight);
      if (nextHeight !== null && window.scrollY !== 0) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    updateHeight();
    vv?.addEventListener('resize', updateHeight);
    window.addEventListener('resize', updateHeight);

    return () => {
      vv?.removeEventListener('resize', updateHeight);
      window.removeEventListener('resize', updateHeight);
    };
  }, [screen]);

  const handleNavigate = useCallback((nextScreen: ScreenId) => {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectModeAndOpenChat = useCallback((mode: CompanionMode) => {
    setActiveMode(mode);
    setScreen('chat');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSwitchPersonaInChat = useCallback((mode: CompanionMode) => {
    setActiveMode(mode);
  }, []);

  const handleChangeLanguageHint = useCallback((languageHint: LanguageHint) => {
    setPreferences((prev) => ({ ...prev, languageHint }));
  }, []);

  const handleClearActiveConversation = useCallback(() => {
    requestGenerationByModeRef.current[activeMode] += 1;
    abortControllersByModeRef.current[activeMode]?.abort();
    abortControllersByModeRef.current[activeMode] = null;
    inFlightByModeRef.current[activeMode] = false;

    const cleared = {
      ...conversationsRef.current,
      [activeMode]: [],
    };
    conversationsRef.current = cleared;
    setConversationsByMode(cleared);
    setLoadingByMode((prev) => ({
      ...prev,
      [activeMode]: false,
    }));
    setErrorByMode((prev) => ({
      ...prev,
      [activeMode]: null,
    }));
  }, [activeMode]);

  const handleClearAllConversations = useCallback(() => {
    for (const modeKey of PERSONA_ORDER) {
      requestGenerationByModeRef.current[modeKey] += 1;
      abortControllersByModeRef.current[modeKey]?.abort();
      abortControllersByModeRef.current[modeKey] = null;
      inFlightByModeRef.current[modeKey] = false;
    }
    const empty = createEmptyPersonaConversations();
    conversationsRef.current = empty;
    setConversationsByMode(empty);
    setLoadingByMode(createInitialPersonaLoading());
    setErrorByMode(createInitialPersonaErrors());
  }, []);

  const requestCompanionReply = useCallback(
    async (targetMode: CompanionMode, history: ChatMessage[], lastUserText: string) => {
      if (inFlightByModeRef.current[targetMode]) return;

      inFlightByModeRef.current[targetMode] = true;
      const requestGeneration = ++requestGenerationByModeRef.current[targetMode];
      const controller = new AbortController();
      abortControllersByModeRef.current[targetMode] = controller;

      const timeoutId = window.setTimeout(() => {
        controller.abort();
      }, CLIENT_REQUEST_TIMEOUT_MS);

      setErrorByMode((prev) => ({
        ...prev,
        [targetMode]: null,
      }));
      setLoadingByMode((prev) => ({
        ...prev,
        [targetMode]: true,
      }));

      try {
        const requestBody = JSON.stringify({
          mode: targetMode,
          languageHint: preferences.languageHint,
          sessionContext,
          messages: history.map((m) => ({
            role: m.role,
            text: m.text,
          })),
        });

        let payload: {
          reply?: string;
          distressSupport?: boolean;
          message?: string;
        } = {};
        let succeeded = false;
        let lastErrorMessage =
          'Could not reach the HeartSync AI server. Please tap Retry to try again.';

        // Retry once only if the browser hit a raw transport drop or proxy 502/504 without an error payload
        for (let attempt = 0; attempt < 2; attempt += 1) {
          if (requestGenerationByModeRef.current[targetMode] !== requestGeneration) {
            return;
          }

          try {
            const res = await fetch('/api/companion/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: requestBody,
            });

            payload = (await res.json().catch(() => ({}))) as {
              reply?: string;
              distressSupport?: boolean;
              message?: string;
            };

            if (res.ok && typeof payload.reply === 'string' && payload.reply.trim().length > 0) {
              succeeded = true;
              break;
            }

            lastErrorMessage =
              payload.message || 'Could not reach the HeartSync AI server. Please tap Retry.';

            const isProxyTransient =
              !payload.message && (res.status === 502 || res.status === 503 || res.status === 504);
            if (!isProxyTransient || attempt === 1) {
              break;
            }
          } catch (fetchErr) {
            if (controller.signal.aborted) {
              throw fetchErr;
            }
            lastErrorMessage =
              'Unable to connect to the AI companion. Please check your connection and tap Retry.';
            if (attempt === 1) {
              throw new Error(lastErrorMessage);
            }
          }

          await new Promise((resolve) => window.setTimeout(resolve, 500));
        }

        if (requestGenerationByModeRef.current[targetMode] !== requestGeneration) {
          return;
        }

        if (!succeeded || !payload.reply?.trim()) {
          throw new Error(lastErrorMessage);
        }

        const aiMessage: ChatMessage = {
          id: `m-${Date.now()}-${requestGeneration}`,
          role: 'model',
          text: payload.reply.trim(),
          mode: targetMode,
          timestamp: formatNowTime(),
          distressSupport: Boolean(payload.distressSupport) || detectSeriousDistress(lastUserText),
        };

        setConversationsByMode((prev) => {
          const currentList = prev[targetMode];
          // Guard against duplicate AI replies if the tail is already a model response for this turn
          if (
            currentList.length > 0 &&
            currentList[currentList.length - 1].role === 'model' &&
            currentList.length > history.length
          ) {
            return prev;
          }
          const updated = {
            ...prev,
            [targetMode]: [...currentList, aiMessage],
          };
          conversationsRef.current = updated;
          return updated;
        });
      } catch (err) {
        if (requestGenerationByModeRef.current[targetMode] !== requestGeneration) {
          return;
        }
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        const msg = isAbort
          ? 'The AI companion took too long to respond. Please tap Retry to try again.'
          : err instanceof Error
          ? err.message
          : 'Unable to connect to the AI companion. Please check your connection and tap Retry.';
        setErrorByMode((prev) => ({
          ...prev,
          [targetMode]: msg,
        }));
      } finally {
        window.clearTimeout(timeoutId);
        if (abortControllersByModeRef.current[targetMode] === controller) {
          abortControllersByModeRef.current[targetMode] = null;
        }
        if (requestGenerationByModeRef.current[targetMode] === requestGeneration) {
          inFlightByModeRef.current[targetMode] = false;
          setLoadingByMode((prev) => ({
            ...prev,
            [targetMode]: false,
          }));
        }
      }
    },
    [preferences.languageHint, sessionContext]
  );

  const handleSendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      const targetMode = activeMode;
      if (!trimmed || inFlightByModeRef.current[targetMode]) return;

      const userMessage: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        mode: targetMode,
        timestamp: formatNowTime(),
      };

      const nextHistory = [...conversationsRef.current[targetMode], userMessage];
      conversationsRef.current = {
        ...conversationsRef.current,
        [targetMode]: nextHistory,
      };
      setConversationsByMode((prev) => {
        const updated = {
          ...prev,
          [targetMode]: [...prev[targetMode], userMessage],
        };
        conversationsRef.current = updated;
        return updated;
      });

      await requestCompanionReply(targetMode, nextHistory, trimmed);
    },
    [activeMode, requestCompanionReply]
  );

  const handleRetryLastMessage = useCallback(async () => {
    const targetMode = activeMode;
    const history = conversationsRef.current[targetMode];
    if (inFlightByModeRef.current[targetMode] || history.length === 0) return;
    const lastMessage = history[history.length - 1];
    if (lastMessage.role !== 'user') return;
    await requestCompanionReply(targetMode, history, lastMessage.text);
  }, [activeMode, requestCompanionReply]);

  const totalSessionMessages = getTotalSessionMessageCount(conversationsByMode);

  const isFullScreenChat = screen === 'chat';

  return (
    <MotionConfig reducedMotion={preferences.reducedMotion ? 'always' : 'user'}>
      <div
        style={
          isFullScreenChat && chatViewportHeight !== null
            ? { height: `${chatViewportHeight}px` }
            : undefined
        }
        className={`${
          isFullScreenChat ? 'h-dvh overflow-hidden flex flex-col' : 'min-h-screen'
        } bg-[#F8F7FC] text-[#1F2430] ${preferences.reducedMotion ? 'reduced-motion' : ''}`}
      >
        {screen === 'welcome' && (
          <WelcomeScreen onGetStarted={() => handleNavigate('onboarding')} />
        )}

        {screen === 'onboarding' && (
          <OnboardingFlow
            value={sessionContext}
            reducedMotion={preferences.reducedMotion}
            onChange={setSessionContext}
            onBackToWelcome={() => handleNavigate('welcome')}
            onComplete={(finalData) => {
              setSessionContext(finalData);
              handleNavigate('home');
            }}
          />
        )}

        {screen !== 'welcome' && screen !== 'onboarding' && (
          <>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#4A437A] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
            >
              Skip to main content
            </a>
            <TopNav currentScreen={screen} onNavigate={handleNavigate} />
            <main
              id="main-content"
              tabIndex={-1}
              className={`focus:outline-none ${
                isFullScreenChat ? 'flex-1 min-h-0 flex flex-col overflow-hidden' : ''
              }`}
            >
            {screen === 'chat' ? (
              <CompanionChatScreen
                mode={activeMode}
                messages={conversationsByMode[activeMode]}
                languageHint={preferences.languageHint}
                preferredName={sessionContext.preferredName}
                isLoading={loadingByMode[activeMode]}
                errorMessage={errorByMode[activeMode]}
                reducedMotion={preferences.reducedMotion}
                onSendMessage={handleSendMessage}
                onRetryLastMessage={handleRetryLastMessage}
                onSwitchPersona={handleSwitchPersonaInChat}
                onChangeLanguageHint={handleChangeLanguageHint}
                onClearConversation={handleClearActiveConversation}
                onNavigate={handleNavigate}
              />
            ) : (
              <motion.div
                key={screen}
                initial={preferences.reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: preferences.reducedMotion ? 0 : 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {screen === 'home' && (
                  <HomeDashboard
                    activeMode={activeMode}
                    messageCount={conversationsByMode[activeMode].length}
                    preferredName={sessionContext.preferredName}
                    onSelectMode={(mode) => setActiveMode(mode)}
                    onNavigate={handleNavigate}
                  />
                )}

                {screen === 'modes' && (
                  <ModeSelectionScreen
                    activeMode={activeMode}
                    onSelectMode={handleSelectModeAndOpenChat}
                    onBack={handleNavigate}
                  />
                )}

                {screen === 'sanctuary' && (
                  <DigitalSanctuaryScreen onNavigate={handleNavigate} />
                )}

                {screen === 'grounding-overview' && (
                  <GroundingOverviewScreen
                    selectedActivityId={selectedGroundingId}
                    onSelectActivity={setSelectedGroundingId}
                    onStartExercise={(id) => {
                      setSelectedGroundingId(id);
                      handleNavigate('grounding-exercise');
                    }}
                    onNavigate={handleNavigate}
                  />
                )}

                {screen === 'grounding-exercise' && (
                  <GroundingExerciseScreen
                    activityId={selectedGroundingId}
                    gentleSoundFx={preferences.gentleSoundFx}
                    onNavigate={handleNavigate}
                  />
                )}

                {screen === 'soundscapes' && (
                  <SoundscapesScreen onNavigate={handleNavigate} />
                )}

                {screen === 'games' && (
                  <GamesScreen
                    gentleSoundFx={preferences.gentleSoundFx}
                    progression={gameProgression}
                    onUpdateProgression={setGameProgression}
                    onNavigate={handleNavigate}
                  />
                )}

                {screen === 'settings' && (
                  <SettingsScreen
                    activeMode={activeMode}
                    preferences={preferences}
                    messageCount={totalSessionMessages}
                    onSelectMode={(mode) => setActiveMode(mode)}
                    onUpdatePreferences={setPreferences}
                    onClearConversation={handleClearAllConversations}
                    onNavigate={handleNavigate}
                  />
                )}
              </motion.div>
            )}
          </main>
            {!isFullScreenChat && <BottomNav currentScreen={screen} onNavigate={handleNavigate} />}
          </>
        )}
      </div>
    </MotionConfig>
  );
}

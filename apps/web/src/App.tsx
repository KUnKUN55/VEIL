import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '@veil/game-core/public';
import { TopNav, type AppRoute } from './components/TopNav';
import { pathToRoute, routeToPath } from './routing';
import { LandingView } from './views/LandingView';
import { MainMenuView } from './views/MainMenuView';
import { ScenarioLibraryView } from './views/ScenarioLibraryView';
import { OnlineLobbyView } from './views/OnlineLobbyView';
import { LocalSetupView } from './views/LocalSetupView';
import { GameRoomView, type GameRoomActions } from './views/GameRoomView';
import { HowToPlayView } from './views/HowToPlayView';
import { SettingsView } from './views/SettingsView';
import { CreditsView } from './views/CreditsView';
import {
  soundEngine,
  DEFAULT_AUDIO_SETTINGS,
  type AudioSettings,
} from './audio/SoundEngine';
import { localGameController } from './controllers/LocalGameController';
import {
  onlineGameController,
  type OnlineControllerSnapshot,
} from './controllers/OnlineGameController';

export const App: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('th');
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return 'LANDING';
    const params = new URLSearchParams(window.location.search);
    if (params.get('room')) return 'ONLINE_LOBBY';
    return pathToRoute(window.location.pathname);
  });
  const routeRef = useRef<AppRoute>(route);
  routeRef.current = route;

  const [selectedScenarioId, setSelectedScenarioId] = useState<string | 'RANDOM'>('RANDOM');
  const [inviteRoomCode, setInviteRoomCode] = useState<string | undefined>(
    () => {
      if (typeof window === 'undefined') return undefined;
      const roomParam = new URLSearchParams(window.location.search).get('room');
      return roomParam ? roomParam.toUpperCase() : undefined;
    }
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [audio, setAudio] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS);

  // Local Pass & Play reactive state
  const [localTick, setLocalTick] = useState(0);
  const [localActivePlayerId, setLocalActivePlayerId] = useState<string>('');

  // Online Multiplayer reactive state
  const [onlineSnap, setOnlineSnap] = useState<OnlineControllerSnapshot>(() =>
    onlineGameController.getSnapshot()
  );

  const navigateTo = useCallback(
    (nextRoute: AppRoute, options?: { replace?: boolean; search?: string }) => {
      setRoute(nextRoute);
      if (typeof window !== 'undefined') {
        const nextUrl = routeToPath(nextRoute, options?.search);
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        if (currentUrl !== nextUrl) {
          if (options?.replace) {
            window.history.replaceState({ route: nextRoute }, '', nextUrl);
          } else {
            window.history.pushState({ route: nextRoute }, '', nextUrl);
          }
        }
      }
    },
    []
  );

  // Scroll to top whenever route changes so navigating never lands mid-page
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [route]);

  // Browser Back / Forward history synchronization
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam) {
        setInviteRoomCode(roomParam.toUpperCase());
        setRoute('ONLINE_LOBBY');
        return;
      }
      const nextRoute = pathToRoute(window.location.pathname);
      if (nextRoute === 'GAME_LOCAL' && !localGameController.getRawState()) {
        if (localGameController.hasSavedSession()) {
          void localGameController.preloadForResume().then((ok) => {
            if (ok) {
              setRoute('GAME_LOCAL');
            } else {
              navigateTo('LOCAL_SETUP', { replace: true });
            }
          });
          return;
        }
        navigateTo('LOCAL_SETUP', { replace: true });
        return;
      }
      if (nextRoute === 'GAME_ONLINE' && !onlineGameController.getSnapshot().game) {
        navigateTo('ONLINE_LOBBY', { replace: true });
        return;
      }
      setRoute(nextRoute);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navigateTo]);

  useEffect(() => {
    const unsubLocal = localGameController.subscribe(() => {
      setLocalTick((t) => t + 1);
    });
    const unsubOnline = onlineGameController.subscribe(() => {
      const next = onlineGameController.getSnapshot();
      setOnlineSnap(next);
      // Only auto-enter GAME_ONLINE when transitioning from ONLINE_LOBBY
      // (so users who explicitly minimized to Home aren't yanked back on incoming messages!)
      if (next.game && routeRef.current === 'ONLINE_LOBBY') {
        navigateTo('GAME_ONLINE');
      } else if (!next.game && next.lobby && routeRef.current === 'GAME_ONLINE') {
        navigateTo('ONLINE_LOBBY', { replace: true });
      }
    });
    return () => {
      unsubLocal();
      unsubOnline();
    };
  }, [navigateTo]);

  // Check invite link (?room=XXXXXX), direct /play/local URL, or existing Online session refresh on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      const upper = roomParam.toUpperCase();
      setInviteRoomCode(upper);
      navigateTo('ONLINE_LOBBY', { replace: true, search: `room=${upper}` });
      return;
    }

    const initialRoute = pathToRoute(window.location.pathname);
    if (initialRoute === 'GAME_LOCAL') {
      if (localGameController.hasSavedSession()) {
        void localGameController.preloadForResume().then((ok) => {
          if (!ok) navigateTo('LOCAL_SETUP', { replace: true });
        });
      } else {
        navigateTo('LOCAL_SETUP', { replace: true });
      }
      return;
    }

    if (onlineGameController.getStoredCredentials()) {
      void onlineGameController.tryResumeSession().then((ok) => {
        if (ok) {
          const snap = onlineGameController.getSnapshot();
          if (initialRoute === 'LANDING' || initialRoute === 'ONLINE_LOBBY' || initialRoute === 'GAME_ONLINE') {
            navigateTo(snap.game ? 'GAME_ONLINE' : 'ONLINE_LOBBY', { replace: true });
          }
        } else if (initialRoute === 'GAME_ONLINE') {
          navigateTo('ONLINE_LOBBY', { replace: true });
        }
      });
    } else if (initialRoute === 'GAME_ONLINE') {
      navigateTo('ONLINE_LOBBY', { replace: true });
    }
  }, [navigateTo]);

  // Ensure localActivePlayerId stays valid whenever local state changes
  const rawLocalState = localGameController.getRawState();
  void localTick;
  useEffect(() => {
    if (rawLocalState && rawLocalState.players.length > 0) {
      const stillValid = rawLocalState.players.some(
        (p) => p.id === localActivePlayerId
      );
      if (!stillValid) {
        setLocalActivePlayerId(rawLocalState.players[0]!.id);
      }
    }
  }, [rawLocalState, localActivePlayerId]);

  const handleToggleAudio = () => {
    if (!audio.enabled) {
      setAudio(soundEngine.enableAndUnlock());
    } else {
      setAudio(soundEngine.updateSettings({ muted: !audio.muted }));
    }
  };

  const handleUpdateAudio = (patch: Partial<AudioSettings>) => {
    if (patch.enabled && !audio.enabled) {
      setAudio(soundEngine.enableAndUnlock());
      setAudio(soundEngine.updateSettings(patch));
    } else {
      setAudio(soundEngine.updateSettings(patch));
    }
  };

  const handleLaunchScenario = (
    scenarioId: string | 'RANDOM',
    mode: 'ONLINE' | 'LOCAL'
  ) => {
    setSelectedScenarioId(scenarioId);
    navigateTo(mode === 'ONLINE' ? 'ONLINE_LOBBY' : 'LOCAL_SETUP');
  };

  const handleResumeLocal = () => {
    void localGameController.preloadForResume().then((ok) => {
      if (ok) navigateTo('GAME_LOCAL');
    });
  };

  const handleResumeOnline = () => {
    if (onlineSnap.game) {
      navigateTo('GAME_ONLINE');
    } else if (onlineSnap.lobby) {
      navigateTo('ONLINE_LOBBY');
    } else {
      void onlineGameController.tryResumeSession().then((ok) => {
        navigateTo(
          ok && onlineGameController.getSnapshot().game
            ? 'GAME_ONLINE'
            : 'ONLINE_LOBBY'
        );
      });
    }
  };

  // Build Local GameRoom props
  const localActions: GameRoomActions = {
    advancePhase: () => localGameController.advancePhase(),
    sendMessage: (input) => localGameController.sendMessage(input),
    pinEvidence: (input) => localGameController.pinEvidence(input),
    linkEvidence: (input) => localGameController.linkEvidence(input),
    revealCard: (pid, cid) => localGameController.revealCard(pid, cid),
    revealSecret: (pid) => localGameController.revealSecret(pid),
    submitAction: (input) => localGameController.submitAction(input),
    submitVote: (pid, oid) => localGameController.submitVote(pid, oid),
    playAgain: () => {
      localGameController.clearSession();
      navigateTo('LOCAL_SETUP');
    },
    exitGame: () => {
      navigateTo('LANDING');
    },
  };

  // Build Online GameRoom props
  const onlineActions: GameRoomActions = {
    advancePhase: () => onlineGameController.advancePhase(),
    sendMessage: ({ content, recipientPlayerId, isAnonymous }) =>
      onlineGameController.sendMessage({ content, recipientPlayerId, isAnonymous }),
    pinEvidence: ({ cardId, slotTimestamp, note }) =>
      onlineGameController.pinEvidence({ cardId, slotTimestamp, note }),
    linkEvidence: ({ cardIdA, cardIdB, hypothesis }) =>
      onlineGameController.linkEvidence({ cardIdA, cardIdB, hypothesis }),
    revealCard: (_pid, cid) => onlineGameController.revealCard(cid),
    revealSecret: () => onlineGameController.revealSecret(),
    submitAction: ({ actionType, targetId, secondaryTargetId, note }) =>
      onlineGameController.submitAction({
        actionType,
        targetId,
        secondaryTargetId,
        note,
      }),
    submitVote: (_pid, oid) => onlineGameController.submitVote(oid),
    playAgain: () => onlineGameController.resetToLobby(),
    minimizeToHome: () => {
      navigateTo('LANDING');
    },
    exitGame: () => {
      onlineGameController.leaveRoom();
      navigateTo('LANDING');
    },
  };

  const localProjectedView =
    route === 'GAME_LOCAL' && rawLocalState
      ? localGameController.getProjectedViewForPlayer(
          localActivePlayerId || rawLocalState.players[0]!.id
        )
      : null;

  const activeOnlineRoomCode =
    onlineSnap.roomCode && route !== 'GAME_ONLINE' && route !== 'ONLINE_LOBBY'
      ? onlineSnap.roomCode
      : null;

  return (
    <div
      className={`veil-grain min-h-screen bg-[#0B0B0D] text-[#E5DEC9] ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <TopNav
        route={route}
        onNavigate={navigateTo}
        locale={locale}
        onToggleLocale={() => setLocale((l) => (l === 'th' ? 'en' : 'th'))}
        audio={audio}
        onToggleAudio={handleToggleAudio}
        activeOnlineRoomCode={activeOnlineRoomCode}
        onReturnToOnlineGame={handleResumeOnline}
      />

      <main>
        {route === 'LANDING' && (
          <LandingView
            locale={locale}
            onNavigate={navigateTo}
            onSelectScenario={handleLaunchScenario}
          />
        )}

        {route === 'MENU' && (
          <MainMenuView
            locale={locale}
            hasLocalSave={localGameController.hasSavedSession()}
            hasOnlineSession={Boolean(
              onlineSnap.lobby || onlineGameController.getStoredCredentials()
            )}
            onNavigate={navigateTo}
            onResumeLocal={handleResumeLocal}
            onResumeOnline={handleResumeOnline}
          />
        )}

        {route === 'SCENARIOS' && (
          <ScenarioLibraryView
            locale={locale}
            onLaunchScenario={handleLaunchScenario}
          />
        )}

        {route === 'ONLINE_LOBBY' && (
          <OnlineLobbyView
            locale={locale}
            initialScenarioId={selectedScenarioId}
            initialRoomCode={inviteRoomCode}
            onlineSnap={onlineSnap}
          />
        )}

        {route === 'LOCAL_SETUP' && (
          <LocalSetupView
            locale={locale}
            initialScenarioId={selectedScenarioId}
            hasLocalSave={localGameController.hasSavedSession()}
            onStartLocalGame={() => {
              const s = localGameController.getRawState();
              if (s?.players[0]) setLocalActivePlayerId(s.players[0].id);
              navigateTo('GAME_LOCAL');
            }}
            onResumeLocalGame={handleResumeLocal}
          />
        )}

        {route === 'GAME_LOCAL' && localProjectedView && rawLocalState && (
          <GameRoomView
            mode="LOCAL"
            locale={locale}
            view={localProjectedView}
            actions={localActions}
            audio={audio}
            onToggleAudio={handleToggleAudio}
            localPlayerSwitcher={{
              activePlayerId: localProjectedView.self.id,
              allPlayers: rawLocalState.players.map((p) => ({
                id: p.id,
                name: p.name,
                hasActed: p.hasActedThisRound,
                hasVoted: p.hasVotedThisRound,
              })),
              onSelectPlayer: (pid) => setLocalActivePlayerId(pid),
              verifyPin: (pid, pin) =>
                localGameController.verifyPlayerPin(pid, pin),
              getPinLockoutStatus: (pid) =>
                localGameController.getPinLockoutStatus(pid),
            }}
          />
        )}

        {route === 'GAME_ONLINE' && onlineSnap.game && (
          <GameRoomView
            mode="ONLINE"
            locale={locale}
            view={onlineSnap.game}
            actions={onlineActions}
            audio={audio}
            onToggleAudio={handleToggleAudio}
            onlineStatus={{
              connectionStatus: onlineSnap.connectionStatus,
              latencyMs: onlineSnap.latencyMs,
              lastError: onlineSnap.lastError,
              lastErrorCode: onlineSnap.lastErrorCode,
              onClaimHost: () => onlineGameController.claimHostIfOffline(),
            }}
          />
        )}

        {route === 'HOW_TO_PLAY' && (
          <HowToPlayView locale={locale} onNavigate={navigateTo} />
        )}

        {route === 'SETTINGS' && (
          <SettingsView
            locale={locale}
            onChangeLocale={setLocale}
            audio={audio}
            onUpdateAudio={handleUpdateAudio}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={() => setReducedMotion((m) => !m)}
            onClearLocalData={() => {
              localGameController.clearSession();
              setLocalTick((n) => n + 1);
            }}
          />
        )}

        {route === 'CREDITS' && <CreditsView locale={locale} />}
      </main>
    </div>
  );
};

export default App;

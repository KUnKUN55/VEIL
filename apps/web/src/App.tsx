import React, { useEffect, useState } from 'react';
import type { Locale } from '@veil/game-core/public';
import { TopNav, type AppRoute } from './components/TopNav';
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
  const [route, setRoute] = useState<AppRoute>('LANDING');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | 'RANDOM'>('RANDOM');
  const [inviteRoomCode, setInviteRoomCode] = useState<string | undefined>(
    undefined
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

  useEffect(() => {
    const unsubLocal = localGameController.subscribe(() => {
      setLocalTick((t) => t + 1);
    });
    const unsubOnline = onlineGameController.subscribe(() => {
      const next = onlineGameController.getSnapshot();
      setOnlineSnap(next);
      if (next.game) {
        setRoute('GAME_ONLINE');
      } else if (next.lobby && route === 'GAME_ONLINE') {
        setRoute('ONLINE_LOBBY');
      }
    });
    return () => {
      unsubLocal();
      unsubOnline();
    };
  }, [route]);

  // Check invite link (?room=XXXXXX) or existing Online session refresh on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setInviteRoomCode(roomParam.toUpperCase());
      setRoute('ONLINE_LOBBY');
      return;
    }
    if (onlineGameController.getStoredCredentials()) {
      void onlineGameController.tryResumeSession().then((ok) => {
        if (ok) {
          const snap = onlineGameController.getSnapshot();
          setRoute(snap.game ? 'GAME_ONLINE' : 'ONLINE_LOBBY');
        }
      });
    }
  }, []);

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
    setRoute(mode === 'ONLINE' ? 'ONLINE_LOBBY' : 'LOCAL_SETUP');
  };

  const handleResumeLocal = () => {
    void localGameController.preloadForResume().then((ok) => {
      if (ok) setRoute('GAME_LOCAL');
    });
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
      setRoute('LOCAL_SETUP');
    },
    exitGame: () => {
      setRoute('SCENARIOS');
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
    exitGame: () => {
      onlineGameController.leaveRoom();
      setRoute('SCENARIOS');
    },
  };

  const localProjectedView =
    route === 'GAME_LOCAL' && rawLocalState
      ? localGameController.getProjectedViewForPlayer(
          localActivePlayerId || rawLocalState.players[0]!.id
        )
      : null;

  return (
    <div
      className={`veil-grain min-h-screen bg-[#0B0B0D] text-[#E5DEC9] ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <TopNav
        route={route}
        onNavigate={setRoute}
        locale={locale}
        onToggleLocale={() => setLocale((l) => (l === 'th' ? 'en' : 'th'))}
        audio={audio}
        onToggleAudio={handleToggleAudio}
      />

      <main>
        {route === 'LANDING' && (
          <LandingView
            locale={locale}
            onNavigate={setRoute}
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
            onNavigate={setRoute}
            onResumeLocal={handleResumeLocal}
            onResumeOnline={() => {
              if (onlineSnap.game) {
                setRoute('GAME_ONLINE');
              } else if (onlineSnap.lobby) {
                setRoute('ONLINE_LOBBY');
              } else {
                void onlineGameController.tryResumeSession().then((ok) => {
                  setRoute(
                    ok && onlineGameController.getSnapshot().game
                      ? 'GAME_ONLINE'
                      : 'ONLINE_LOBBY'
                  );
                });
              }
            }}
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
              setRoute('GAME_LOCAL');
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
              onClaimHost: () => onlineGameController.claimHostIfOffline(),
            }}
          />
        )}

        {route === 'HOW_TO_PLAY' && (
          <HowToPlayView locale={locale} onNavigate={setRoute} />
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

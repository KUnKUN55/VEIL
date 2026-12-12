import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  t,
  type ActionType,
  type Locale,
  type PlayerProjectedView,
} from '@veil/game-core/public';
import {
  Clock,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Hand,
  Link2,
  LogOut,
  MessageSquare,
  Pin,
  Send,
  Shield,
  Users,
  Volume2,
  VolumeX,
  Vote,
  AlertTriangle,
  ChevronRight,
  Lock,
  CheckCircle2,
  Home,
  Compass,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ArchivalCard } from '../components/ArchivalCard';
import { PrivacyCurtainModal } from '../components/PrivacyCurtainModal';
import type { PinVerificationResult } from '../controllers/LocalGameController';
import { localizeOnlineError } from '../controllers/OnlineGameController';
import { UI_TEXT, pickText } from '../i18n/translations';
import { soundEngine, type AudioSettings } from '../audio/SoundEngine';

const TruthFileView = lazy(() =>
  import('./TruthFileView').then((m) => ({ default: m.TruthFileView }))
);

export interface GameRoomActions {
  advancePhase: () => void;
  sendMessage: (input: {
    playerId: string;
    content: string;
    recipientPlayerId?: string | null;
    isAnonymous?: boolean;
  }) => void;
  pinEvidence: (input: {
    playerId: string;
    cardId: string;
    slotTimestamp: string;
    note: string;
  }) => void;
  linkEvidence: (input: {
    playerId: string;
    cardIdA: string;
    cardIdB: string;
    hypothesis: string;
  }) => { verified: boolean } | void;
  revealCard: (playerId: string, cardId: string) => void;
  revealSecret: (playerId: string) => void;
  submitAction: (input: {
    playerId: string;
    actionType: ActionType;
    targetId?: string;
    secondaryTargetId?: string;
    note?: string;
  }) => void;
  submitVote: (playerId: string, optionId: string) => void;
  playAgain: () => void;
  exitGame: () => void;
  minimizeToHome?: () => void;
}

interface GameRoomViewProps {
  mode: 'LOCAL' | 'ONLINE';
  locale: Locale;
  view: PlayerProjectedView;
  actions: GameRoomActions;
  audio: AudioSettings;
  onToggleAudio: () => void;
  /**
   * Local Pass & Play only: list of players + switcher + salted async PIN verification
   */
  localPlayerSwitcher?: {
    activePlayerId: string;
    allPlayers: { id: string; name: string; hasActed: boolean; hasVoted: boolean }[];
    onSelectPlayer: (playerId: string) => void;
    verifyPin: (playerId: string, pin: string) => Promise<PinVerificationResult>;
    getPinLockoutStatus: (playerId: string) => {
      attemptsRemaining: number;
      lockedUntilMs: number | null;
    };
  };
  onlineStatus?: {
    connectionStatus: string;
    latencyMs: number | null;
    lastError: string | null;
    lastErrorCode?: string | null;
    onClaimHost?: () => void;
  };
}

type WorkspaceTab = 'TABLE' | 'BOARD' | 'DOSSIER' | 'DISCUSSION' | 'ACTION_VOTE';

const PHASE_ORDER = [
  'INCIDENT',
  'REVELATION',
  'INVESTIGATION',
  'ACTION',
  'VOTING',
  'CONSEQUENCE',
] as const;

const ACTION_LABELS: Record<ActionType, { th: string; en: string; descTh: string; descEn: string }> = {
  INVESTIGATE: {
    th: 'สืบค้นเบาะแส (Investigate)',
    en: 'Investigate Lead',
    descTh: 'ตรวจค้นสถานที่หรือเอกสารเพื่อปลดล็อกหลักฐานชิ้นใหม่',
    descEn: 'Search a specific lead to unlock hidden Evidence.',
  },
  FOLLOW_LEAD: {
    th: 'แกะรอยเส้นทาง (Follow Lead)',
    en: 'Follow a Lead',
    descTh: 'ติดตามเบาะแสสำคัญนอกห้องหลักเพื่อเก็บหลักฐานเพิ่ม',
    descEn: 'Pursue an external lead to uncover deeper proof.',
  },
  REVEAL: {
    th: 'เปิดเผยข้อมูลลับ (Reveal)',
    en: 'Reveal Secret or Card',
    descTh: 'วางเอกสารส่วนตัวลงกระดานหรือสารภาพความลับเพื่อเพิ่มความเชื่อใจ',
    descEn: 'Disclose a private card or confess your secret to build trust.',
  },
  CONNECT_EVIDENCE: {
    th: 'เชื่อมโยงหลักฐาน (Connect Evidence)',
    en: 'Connect Evidence',
    descTh: 'จับคู่หลักฐาน 2 ชิ้นเพื่อยืนยันความเชื่อมโยงที่ซ่อนอยู่ในความจริง',
    descEn: 'Link two Evidence cards to verify a hidden Truth connection.',
  },
  QUESTION: {
    th: 'ซักถามผู้เล่น (Question)',
    en: 'Question Player',
    descTh: 'ซักไซ้ผู้เล่นหนึ่งคนเพื่อรับข้อมูลเชิงลึกส่วนตัวเกี่ยวกับบทบาทเขา',
    descEn: 'Press one player to uncover private insight into their angle.',
  },
  OBSERVE: {
    th: 'เฝ้าสังเกตเงียบ ๆ (Observe)',
    en: 'Observe',
    descTh: 'สังเกตความผิดปกติเพื่อรับคำใบ้ส่วนตัวเกี่ยวกับคู่หลักฐานที่เชื่อมกันได้',
    descEn: 'Receive a private hint identifying two linkable Evidence codes.',
  },
  PROTECT: {
    th: 'ปกป้องผู้เล่น (Protect)',
    en: 'Protect',
    descTh: 'คุ้มครองผู้เล่นหนึ่งคนจากผลกระทบหรือการถูกแยกตัวในรอบนี้',
    descEn: 'Shield a player from isolation or crisis effects this round.',
  },
  SEND_ANONYMOUS_NOTE: {
    th: 'ส่งบันทึกนิรนาม (Anonymous Note)',
    en: 'Send Anonymous Note',
    descTh: 'สอดข้อความลงบนโต๊ะกลางโดยไม่เปิดเผยชื่อผู้เขียน',
    descEn: 'Slip an unsigned note onto the shared table.',
  },
};

export const GameRoomView: React.FC<GameRoomViewProps> = ({
  mode,
  locale,
  view,
  actions,
  audio,
  onToggleAudio,
  localPlayerSwitcher,
  onlineStatus,
}) => {
  const caseInfo = view.caseInfo;
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('TABLE');
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Local Pass & Play Privacy Gate state
  const [localPrivacyUnlockedFor, setLocalPrivacyUnlockedFor] = useState<string | null>(
    null
  );
  const [pendingCurtainPlayerId, setPendingCurtainPlayerId] = useState<string | null>(
    null
  );

  // Interactive Board Form states
  const [pinCardId, setPinCardId] = useState('');
  const [pinTime, setPinTime] = useState('22:00');
  const [pinNote, setPinNote] = useState('');
  const [linkCardA, setLinkCardA] = useState('');
  const [linkCardB, setLinkCardB] = useState('');
  const [linkHypothesis, setLinkHypothesis] = useState('');

  // Discussion Form states
  const [msgContent, setMsgContent] = useState('');
  const [msgRecipient, setMsgRecipient] = useState<string>(''); // '' = public
  const [msgAnonymous, setMsgAnonymous] = useState(false);

  // Action Form states
  const [selectedAction, setSelectedAction] = useState<ActionType>('INVESTIGATE');
  const [actionTarget, setActionTarget] = useState('');
  const [actionTargetB, setActionTargetB] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    text: string;
    tone: 'neutral' | 'verified' | 'warn';
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Local Pass & Play secret handoff message shown after auto-locking post-vote / post-action
  const [localHandoffNotice, setLocalHandoffNotice] = useState<string | null>(null);

  // Confirmation dialogs (exit room, early close vote, early skip action)
  const [confirmDialog, setConfirmDialog] = useState<
    null | 'EXIT_GAME' | 'ADVANCE_ACTION' | 'ADVANCE_VOTE'
  >(null);

  // Pause-aware timer tracking (pauses while Privacy Curtain is open!)
  const [pausedAccumMs, setPausedAccumMs] = useState(0);
  const [pauseStartedAt, setPauseStartedAt] = useState<number | null>(null);
  const [timerExpiredNotified, setTimerExpiredNotified] = useState(false);

  // Track pending online evidence link submission to give verified vs hypothesis feedback
  const pendingOnlineLinkCountRef = useRef<number | null>(null);

  // Collapsible in-game Phase Field Guide (expanded by default so new players always know what to do)
  const [showPhaseGuide, setShowPhaseGuide] = useState(true);

  // Sync scenario ambient audio when audio is enabled
  useEffect(() => {
    soundEngine.startAmbient(caseInfo.ambientTrack);
    return () => soundEngine.stopAmbient(false);
  }, [caseInfo.ambientTrack]);

  // Countdown tick (freezes display automatically when pauseStartedAt !== null)
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Reset pause & timer-expired state whenever phase/round changes
  useEffect(() => {
    setPausedAccumMs(0);
    setPauseStartedAt(null);
    setTimerExpiredNotified(false);
    setLocalHandoffNotice(null);
  }, [view.phase, view.currentRound, view.phaseStartedAt]);

  // Pause timer whenever the Local Privacy Curtain is open
  const isTimerPaused = pendingCurtainPlayerId !== null;
  useEffect(() => {
    if (isTimerPaused) {
      setPauseStartedAt((prev) => prev ?? Date.now());
    } else if (pauseStartedAt !== null) {
      const delta = Math.max(0, Date.now() - pauseStartedAt);
      setPausedAccumMs((prev) => prev + delta);
      setPauseStartedAt(null);
    }
  }, [isTimerPaused, pauseStartedAt]);

  // Online evidence-link arrival feedback (detects verified vs unconfirmed hypothesis)
  useEffect(() => {
    if (mode !== 'ONLINE' || pendingOnlineLinkCountRef.current === null) return;
    if (view.evidenceLinks.length > pendingOnlineLinkCountRef.current) {
      pendingOnlineLinkCountRef.current = null;
      const latest = view.evidenceLinks[view.evidenceLinks.length - 1];
      if (latest?.verifiedConnectionId) {
        soundEngine.playPhaseTransition();
        showToast(
          locale === 'th'
            ? '★ ยืนยันความจริงแล้ว! คู่หลักฐานนี้เชื่อมโยงกันจริงในแฟ้มคดี'
            : '★ TRUTH VERIFIED! These two records form a canonical connection.',
          'verified'
        );
      } else {
        showToast(
          locale === 'th'
            ? 'บันทึกเป็นสมมติฐานบนกระดานแล้ว (ยังไม่ตรงคู่หลักฐานที่ยืนยันความจริง — ลองคู่อื่นหรือใช้การกระทำ Observe เพื่อรับคำใบ้)'
            : 'Saved as an unverified hypothesis (not a canonical Truth pair — try another pairing or use Observe for a hint).',
          'neutral'
        );
      }
    }
  }, [view.evidenceLinks, mode, locale]);

  // Auto-switch helpful tab when Phase advances
  useEffect(() => {
    soundEngine.playPhaseTransition();
    if (view.phase === 'INCIDENT' || view.phase === 'CONSEQUENCE') {
      setActiveTab('TABLE');
    } else if (view.phase === 'REVELATION') {
      if (mode === 'ONLINE') {
        setActiveTab('DOSSIER');
      } else {
        // In Local Mode, lock privacy first whenever entering REVELATION/ACTION/VOTING!
        setLocalPrivacyUnlockedFor(null);
      }
    } else if (view.phase === 'INVESTIGATION') {
      setActiveTab('BOARD');
    } else if (view.phase === 'ACTION' || view.phase === 'VOTING') {
      setActiveTab('ACTION_VOTE');
      if (mode === 'LOCAL') {
        setLocalPrivacyUnlockedFor(null);
      }
    }
  }, [view.phase, view.currentRound, mode]);

  const allowedActions: ActionType[] = view.allowedActions;

  useEffect(() => {
    if (allowedActions.length > 0 && !allowedActions.includes(selectedAction)) {
      setSelectedAction(allowedActions[0]!);
    }
  }, [allowedActions, selectedAction]);

  const effectiveNowMs = pauseStartedAt ?? nowMs;
  const elapsedSeconds = Math.max(
    0,
    Math.floor((effectiveNowMs - view.phaseStartedAt - pausedAccumMs) / 1000)
  );
  const remainingSeconds = Math.max(0, view.phaseDurationSeconds - elapsedSeconds);
  const isPhaseTimeUp =
    view.phase !== 'ENDED' && remainingSeconds === 0 && !isTimerPaused;

  // Chime once when suggested phase pace reaches 00:00
  useEffect(() => {
    if (isPhaseTimeUp && !timerExpiredNotified) {
      setTimerExpiredNotified(true);
      soundEngine.playMessageChime();
    }
  }, [isPhaseTimeUp, timerExpiredNotified]);

  // If ENDED -> lazy-load & render THE TRUTH FILE!
  if (view.phase === 'ENDED' && view.truthFile) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#0B0B0D] font-archive text-xs tracking-[0.25em] text-[#C7AB74] uppercase">
            UNSEALING THE TRUTH FILE...
          </div>
        }
      >
        <TruthFileView
          locale={locale}
          truthFile={view.truthFile}
          mode={mode}
          isHost={view.self.isHost}
          onPlayAgain={actions.playAgain}
          onExitToLibrary={actions.exitGame}
        />
      </Suspense>
    );
  }

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;

  const isLocalPrivateUnlocked =
    mode === 'ONLINE' || localPrivacyUnlockedFor === view.self.id;

  const requestLocalUnlock = (playerId: string, switchTab?: WorkspaceTab) => {
    if (localPlayerSwitcher && playerId !== localPlayerSwitcher.activePlayerId) {
      localPlayerSwitcher.onSelectPlayer(playerId);
    }
    if (switchTab) setActiveTab(switchTab);
    setLocalHandoffNotice(null);
    setLocalPrivacyUnlockedFor(null);
    setPendingCurtainPlayerId(playerId);
  };

  const lockLocalPrivacyNow = () => {
    soundEngine.playCardClose();
    setLocalPrivacyUnlockedFor(null);
    setActiveTab('TABLE');
  };

  const showToast = (
    text: string,
    tone: 'neutral' | 'verified' | 'warn' = 'neutral'
  ) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setFeedbackBanner({ text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setFeedbackBanner(null);
      toastTimerRef.current = null;
    }, 5200);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenCard = pinCardId || view.publicCards[0]?.id;
    if (!chosenCard) return;
    try {
      actions.pinEvidence({
        playerId: view.self.id,
        cardId: chosenCard,
        slotTimestamp: pinTime || '??:??',
        note: pinNote,
      });
      setPinNote('');
      soundEngine.playDocumentTurn();
      showToast(locale === 'th' ? 'ปักหมุดลงกระดานเวลาแล้ว' : 'Pinned to Shared Timeline');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to pin',
        'warn'
      );
    }
  };

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkCardA || !linkCardB || linkCardA === linkCardB) {
      showToast(
        locale === 'th'
          ? 'เลือกหลักฐานที่แตกต่างกัน 2 ชิ้นเพื่อเชื่อมโยง'
          : 'Select two different public cards to link',
        'warn'
      );
      return;
    }
    try {
      if (mode === 'ONLINE') {
        pendingOnlineLinkCountRef.current = view.evidenceLinks.length;
      }
      const res = actions.linkEvidence({
        playerId: view.self.id,
        cardIdA: linkCardA,
        cardIdB: linkCardB,
        hypothesis: linkHypothesis.trim() || (locale === 'th' ? 'ตั้งสมมติฐานบนกระดานสืบสวน' : 'Linked on Investigation Board'),
      });
      setLinkHypothesis('');
      if (res && typeof res === 'object') {
        if (res.verified) {
          soundEngine.playPhaseTransition();
          showToast(
            locale === 'th'
              ? '★ ยืนยันความจริงแล้ว! คู่หลักฐานนี้เชื่อมโยงกันจริงในแฟ้มคดี'
              : '★ TRUTH VERIFIED! These two records form a canonical connection.',
            'verified'
          );
        } else {
          soundEngine.playCardOpen();
          showToast(
            locale === 'th'
              ? 'บันทึกเป็นสมมติฐานบนกระดานแล้ว (ยังไม่ตรงคู่หลักฐานที่ยืนยันความจริง — ลองคู่อื่นหรือใช้การกระทำ Observe เพื่อรับคำใบ้)'
              : 'Saved as an unverified hypothesis (not a canonical Truth pair — try another pairing or use Observe for a hint).',
            'neutral'
          );
        }
      } else {
        soundEngine.playCardOpen();
      }
    } catch (err) {
      pendingOnlineLinkCountRef.current = null;
      showToast(
        err instanceof Error ? err.message : 'Unable to link',
        'warn'
      );
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgContent.trim()) return;
    try {
      actions.sendMessage({
        playerId: view.self.id,
        content: msgContent,
        recipientPlayerId: msgRecipient || null,
        isAnonymous: msgAnonymous,
      });
      setMsgContent('');
      soundEngine.playMessageChime();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Message blocked',
        'warn'
      );
    }
  };

  const handleSubmitAction = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      actions.submitAction({
        playerId: view.self.id,
        actionType: selectedAction,
        targetId: actionTarget || undefined,
        secondaryTargetId: actionTargetB || undefined,
        note: actionNote || undefined,
      });
      setActionNote('');
      setActionTarget('');
      setActionTargetB('');
      soundEngine.playVoteStamp();
      if (mode === 'LOCAL') {
        // Auto-lock immediately after submitting so the next player never sees the chosen action!
        setLocalPrivacyUnlockedFor(null);
        setLocalHandoffNotice(
          locale === 'th'
            ? `บันทึกการกระทำลับของ ${view.self.name} เรียบร้อยแล้ว และซ่อนหน้าจออัตโนมัติ — ส่งเครื่องให้ผู้เล่นคนถัดไปได้เลย`
            : `${view.self.name}'s private action is sealed and hidden — pass the device to the next player.`
        );
      } else {
        showToast(
          locale === 'th'
            ? 'บันทึกการกระทำรอบนี้เรียบร้อยแล้ว'
            : 'Action committed for this round',
          'verified'
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Action rejected',
        'warn'
      );
    }
  };

  const handleCastVote = (optionId: string) => {
    try {
      actions.submitVote(view.self.id, optionId);
      soundEngine.playVoteStamp();
      if (mode === 'LOCAL') {
        // Immediately lock & clear any vote highlight so the next player cannot peek!
        setLocalPrivacyUnlockedFor(null);
        setLocalHandoffNotice(
          locale === 'th'
            ? `ลงคะแนนลับของ ${view.self.name} เรียบร้อยแล้ว และล้างหน้าจอทันที — ส่งเครื่องให้ผู้เล่นคนถัดไปได้เลย`
            : `${view.self.name}'s secret ballot is sealed and cleared — pass the device to the next player.`
        );
      } else {
        showToast(
          locale === 'th' ? 'ส่งคะแนนโหวตลับเรียบร้อยแล้ว' : 'Secret ballot cast',
          'verified'
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Vote failed',
        'warn'
      );
    }
  };

  const actedCount = view.players.filter((p) => p.hasActedThisRound).length;
  const votedCount = view.currentVote?.totalVotesCast ?? 0;

  const handleRequestAdvancePhase = () => {
    if (view.phase === 'ACTION' && actedCount < view.players.length) {
      setConfirmDialog('ADVANCE_ACTION');
      return;
    }
    if (view.phase === 'VOTING' && votedCount < view.players.length) {
      setConfirmDialog('ADVANCE_VOTE');
      return;
    }
    actions.advancePhase();
  };

  const localizedOnlineError =
    onlineStatus?.lastError || onlineStatus?.lastErrorCode
      ? localizeOnlineError(
          onlineStatus.lastErrorCode,
          onlineStatus.lastError,
          locale
        )
      : null;
  const verifiedLinksCount = view.evidenceLinks.filter(
    (l) => l.verifiedConnectionId
  ).length;
  const isFinalRound = view.currentRound >= view.totalRounds;
  const isFacilitator = mode === 'LOCAL' || view.self.isHost;

  const openWorkspaceTab = (tabId: WorkspaceTab) => {
    if (
      mode === 'LOCAL' &&
      (tabId === 'DOSSIER' ||
        (tabId === 'ACTION_VOTE' &&
          (view.phase === 'ACTION' || view.phase === 'VOTING'))) &&
      !isLocalPrivateUnlocked
    ) {
      requestLocalUnlock(view.self.id, tabId);
      return;
    }
    setActiveTab(tabId);
  };

  type PhaseGuideData = {
    headline: string;
    tips: string[];
    quickLinks: { tab: WorkspaceTab; label: string }[];
  };

  const phaseGuide: PhaseGuideData = (() => {
    const isTh = locale === 'th';
    const r = view.currentRound;
    switch (view.phase) {
      case 'INCIDENT':
        return {
          headline: isTh
            ? r === 1
              ? 'เฟส 1: อ่านเหตุการณ์เปิดคดีร่วมกันทั้งวง'
              : `เฟส 1: อ่านเหตุการณ์ใหม่ประจำรอบที่ ${r}`
            : r === 1
              ? 'Phase 1: Read the Opening Incident Together'
              : `Phase 1: Read Round ${r}’s New Incident`,
          tips: isTh
            ? [
                'อ่านกล่องเรื่องราวและดูการ์ดเหตุการณ์/หลักฐานใหม่บน "โต๊ะเหตุการณ์" ด้านล่างนี้พร้อมกัน (ลองสังเกตเวลาและวัตถุสำคัญ)',
                r === 1
                  ? 'ยังไม่ต้องรีบสรุปว่าใครผิด — เฟสถัดไปทุกคนจะได้เปิดอ่านบทบาท ความลับ และความทรงจำส่วนตัว'
                  : 'ลองสังเกตว่าเบาะแสใหม่รอบนี้ขัดแย้งหรือสนับสนุนสิ่งที่คุยกันไว้ในรอบก่อนหรือไม่',
                isFacilitator
                  ? 'เมื่อทุกคนอ่านเข้าใจแล้ว กดปุ่ม "เข้าสู่เฟสถัดไป" เพื่อแจกข้อมูลส่วนตัว'
                  : 'เมื่ออ่านครบแล้ว แจ้งเพื่อนหรือรอ Host กดเข้าสู่เฟสถัดไป',
              ]
            : [
                'Read the round intro and newly revealed public cards on the Table together.',
                r === 1
                  ? 'No rush to judge yet — everyone unlocks their private character & memories in the next phase.'
                  : 'Check whether this new incident confirms or contradicts earlier testimonies.',
                isFacilitator
                  ? 'When everyone is ready, click "Next Phase" to deal private revelations.'
                  : 'Once caught up, wait for the Host to advance to Phase 2.',
              ],
          quickLinks:
            activeTab !== 'TABLE'
              ? [{ tab: 'TABLE', label: isTh ? 'ไปโต๊ะเหตุการณ์' : 'Open Table' }]
              : [],
        };

      case 'REVELATION':
        return {
          headline: isTh
            ? r === 1
              ? 'เฟส 2: ทำความรู้จักตัวละคร ความลับ และความทรงจำส่วนตัว'
              : `เฟส 2: ตรวจดูความทรงจำและข้อความลับใหม่รอบที่ ${r}`
            : r === 1
              ? 'Phase 2: Meet Your Character, Secret & Memories'
              : `Phase 2: Inspect Round ${r} Private Memories`,
          tips: isTh
            ? [
                r === 1
                  ? 'เปิดแท็บ "แฟ้มส่วนตัว" เพื่อทำความรู้จักตัวละครของคุณ อ่านความลับ เป้าหมายส่วนตัว และการ์ดความทรงจำลับ'
                  : 'เปิดแท็บ "แฟ้มส่วนตัว" เพื่ออ่านการ์ดความทรงจำหรือข้อความลับใบใหม่ที่ได้รับในรอบนี้',
                mode === 'LOCAL'
                  ? 'โหมดเครื่องเดียว: ผลัดกันกดชื่อตัวเองที่แถบ "ส่งเครื่อง" ด้านบน → อ่านจบกด "ซ่อนข้อมูลลับ" แล้วส่งเครื่องให้เพื่อนคนถัดไป'
                  : 'ข้อมูลในแฟ้มนี้เห็นแค่คุณคนเดียว — จำไว้ว่า "ความลับส่วนตัวไม่ได้แปลว่าคุณเป็นคนร้ายเสมอไป"',
                isFacilitator
                  ? 'เมื่อทุกคนอ่านแฟ้มส่วนตัวครบแล้ว กด "เข้าสู่เฟสถัดไป" เพื่อเริ่มพูดคุยสืบสวน'
                  : 'อ่านจบแล้วเตรียมแนะนำตัวและแลกเปลี่ยนเบาะแสกับเพื่อนในเฟส 3',
              ]
            : [
                r === 1
                  ? 'Open "Dossier" to learn who you play, your personal secret, your objective, and your private memories.'
                  : 'Open "Dossier" to read new private Memory or Message cards delivered this round.',
                mode === 'LOCAL'
                  ? 'Local Pass & Play: take turns tapping your name in the Seat bar above, then tap "Hide & Pass" before handing off.'
                  : 'Only you can see your Dossier — remember that holding a secret does not mean you are guilty.',
                isFacilitator
                  ? 'Once everyone has read their dossier, click "Next Phase" to open Investigation.'
                  : 'Get ready to introduce yourself and compare notes in Phase 3.',
              ],
          quickLinks:
            activeTab !== 'DOSSIER' || !isLocalPrivateUnlocked
              ? [{ tab: 'DOSSIER', label: isTh ? 'เปิดแฟ้มส่วนตัว' : 'Open Dossier' }]
              : [],
        };

      case 'INVESTIGATION':
        return {
          headline: isTh
            ? r === 1
              ? 'เฟส 3: ทำความรู้จักเพื่อนในวง พูดคุยเทียบความทรงจำ และลองเชื่อมหลักฐาน'
              : 'เฟส 3: สนทนาซักถาม จับพิรุธเวลา และจับคู่หลักฐานบนกระดาน'
            : r === 1
              ? 'Phase 3: Introduce Yourselves, Talk & Compare Memories'
              : 'Phase 3: Cross-Examine, Pin Timestamps & Link Clues',
          tips: isTh
            ? [
                r === 1
                  ? 'เริ่มจากทำความรู้จักกันตามบทบาท: คุณเป็นใคร อยู่ตรงไหนตอนเกิดเหตุ และเห็นหรือได้ยินอะไรบ้าง? (คุยกันตรงหน้า คุยไมค์ หรือพิมพ์ในแท็บ "สนทนา" ก็ได้)'
                  : 'นำเบาะแสใหม่มาซักถามเทียบกัน — ฟังให้ดีว่าเวลาหรือรายละเอียดของใครขัดกันตรงไหน',
                `ลองเข้าแท็บ "กระดาน" เพื่อปักหมุดเวลาและจับคู่หลักฐาน 2 ชิ้น ถ้าตรงความจริงจะขึ้น "ยืนยันความจริงแล้ว ★" (ยืนยันแล้ว ${verifiedLinksCount} คู่)`,
                'ถ้าการ์ดใน "แฟ้มส่วนตัว" ช่วยให้เพื่อนเข้าใจภาพรวมมากขึ้น สามารถกดเปิดเผยลงโต๊ะกลางเพื่อเพิ่มความเชื่อใจได้',
              ]
            : [
                r === 1
                  ? 'Start by introducing your character: who you are, where you were, and what you saw or heard (talk aloud or use the Chat tab).'
                  : 'Cross-check new clues against earlier stories — contradictions in time or detail always have a cause.',
                `Use "Board" to pin events on the Timeline and link 2 cards to verify canonical connections (${verifiedLinksCount} verified so far).`,
                'You may disclose a private card or secret from your Dossier anytime to build Trust.',
              ],
          quickLinks: [
            ...(activeTab !== 'BOARD'
              ? [{ tab: 'BOARD' as WorkspaceTab, label: isTh ? 'ไปกระดานสืบสวน' : 'Board' }]
              : []),
            ...(activeTab !== 'DISCUSSION'
              ? [{ tab: 'DISCUSSION' as WorkspaceTab, label: isTh ? 'ไปห้องสนทนา' : 'Chat' }]
              : []),
            ...(activeTab !== 'DOSSIER'
              ? [{ tab: 'DOSSIER' as WorkspaceTab, label: isTh ? 'ดูแฟ้มส่วนตัว' : 'Dossier' }]
              : []),
          ],
        };

      case 'ACTION':
        return {
          headline: isTh
            ? 'เฟส 4: ทุกคนเลือกการกระทำสืบสวนคนละ 1 อย่าง'
            : 'Phase 4: Each Player Commits 1 Investigation Action',
          tips: isTh
            ? [
                'เลือกการกระทำที่ช่วยไขปริศนาได้จริง เช่น "สืบค้นเบาะแส" เพื่อปลดหลักฐานชิ้นใหม่ หรือ "เฝ้าสังเกต (Observe)" เพื่อรับคำใบ้ลับว่าหลักฐานคู่ไหนเชื่อมกันได้',
                mode === 'LOCAL'
                  ? 'โหมดเครื่องเดียว: แตะชื่อตัวเองด้านบน → เลือกการกระทำแล้วกดยืนยัน (หน้าจอจะซ่อนอัตโนมัติเพื่อให้ส่งเครื่องต่อ)'
                  : view.self.hasActedThisRound
                    ? 'คุณส่งการกระทำในรอบนี้เรียบร้อยแล้ว ✓ รอผู้เล่นคนอื่นส่งให้ครบ'
                    : 'เลือกการกระทำและเป้าหมายด้านล่าง แล้วกดปุ่ม "ยืนยันการกระทำรอบนี้"',
              ]
            : [
                'Pick 1 meaningful action: e.g., Investigate (unlocks hidden Evidence), Observe (private hint of a linkable Evidence pair), Question, or Protect.',
                mode === 'LOCAL'
                  ? 'Local Pass & Play: tap your name above, commit your action, and the screen will auto-hide for the next player.'
                  : view.self.hasActedThisRound
                    ? 'Your action is locked in ✓ Waiting for remaining players.'
                    : 'Choose an action and target below, then click "COMMIT ACTION".',
              ],
          quickLinks:
            activeTab !== 'ACTION_VOTE'
              ? [{ tab: 'ACTION_VOTE', label: isTh ? 'ไปเลือกการกระทำ' : 'Choose Action' }]
              : [],
        };

      case 'VOTING':
        return {
          headline: isTh
            ? 'เฟส 5: ปรึกษากันแล้วลงคะแนนตัดสินประจำรอบ'
            : 'Phase 5: Discuss & Cast Your Round Ballot',
          tips: isTh
            ? [
                'อ่านคำถามโหวตให้ดี — บางรอบคือการตัดสินใจร่วมกันหรือเลือกสมมติฐานความจริง ไม่จำเป็นต้องเป็นการชี้ตัวฆาตกรทุกครั้ง',
                mode === 'LOCAL'
                  ? 'โหมดเครื่องเดียว: ผลัดกันแตะชื่อตัวเองเพื่อโหวตทีละคน ระบบจะล้างตัวเลือกและล็อกหน้าจอทันทีหลังโหวต'
                  : view.self.hasVotedThisRound
                    ? 'ส่งคะแนนโหวตลับของคุณแล้ว ✓ รอทุกคนโหวตครบแล้ว Host จะปิดหีบสรุปผล'
                    : 'กดเลือกตัวเลือกที่ต้องการ (หรือเลือก "งดออกเสียง" หากยังไม่แน่ใจ)',
              ]
            : [
                'Read the vote prompt carefully — ballots cover group decisions, trust, or truth hypotheses, not only accusations.',
                mode === 'LOCAL'
                  ? 'Local Pass & Play: take turns tapping your name to vote — selections clear and hide immediately after each ballot.'
                  : view.self.hasVotedThisRound
                    ? 'Your secret ballot is recorded ✓ Waiting for everyone to finish.'
                    : 'Select your choice below (or Abstain if undecided).',
              ],
          quickLinks:
            activeTab !== 'ACTION_VOTE'
              ? [{ tab: 'ACTION_VOTE', label: isTh ? 'ไปคูหาลงคะแนน' : 'Open Ballot' }]
              : [],
        };

      case 'CONSEQUENCE':
      default:
        return {
          headline: isTh
            ? isFinalRound
              ? 'เฟส 6 (รอบสุดท้าย): อ่านผลสรุปแล้วเตรียมเปิดผนึก THE TRUTH FILE!'
              : `เฟส 6: อ่านผลลัพธ์ของรอบที่ ${r} ก่อนเข้าสู่รอบถัดไป`
            : isFinalRound
              ? 'Phase 6 (Final Round): Read Outcomes & Unseal THE TRUTH FILE!'
              : `Phase 6: Review Round ${r} Outcomes`,
          tips: isTh
            ? [
                'อ่านกล่อง "ผลลัพธ์ของรอบที่ผ่านมา" บนแท็บโต๊ะเหตุการณ์ ดูว่าผลการโหวตและการกระทำของทุกคนปลดล็อกเบาะแสอะไรบ้าง',
                isFinalRound
                  ? 'นี่คือบทสรุปของรอบสุดท้ายแล้ว — เมื่ออ่านครบ กดปุ่ม "เปิดผนึก THE TRUTH FILE" เพื่อเฉลยความจริงทั้งหมดและเทียบกับสิ่งที่ทุกคนเชื่อ!'
                  : 'สังเกตค่า "ตึงเครียด" และ "เชื่อใจ" ที่เปลี่ยนไป แล้วกดปุ่มเข้าสู่รอบถัดไปเมื่อทุกคนพร้อม',
              ]
            : [
                'Read the "Round Consequences Log" on the Table tab to see how votes and actions changed the case.',
                isFinalRound
                  ? 'Final round complete — click "UNSEAL THE TRUTH FILE" when ready to reveal the full canonical truth!'
                  : 'Check how Tension and Trust shifted, then advance to the next round.',
              ],
          quickLinks:
            activeTab !== 'TABLE'
              ? [{ tab: 'TABLE', label: isTh ? 'ไปโต๊ะเหตุการณ์' : 'Open Table' }]
              : [],
        };
    }
  })();

  const crisisBlocksPrivate = view.activeCrisis?.rule === 'BLOCK_PRIVATE_MESSAGES';
  const evidenceCardsPublic = view.publicCards.filter((c) => c.type === 'EVIDENCE');
  const pendingPlayerObj = localPlayerSwitcher?.allPlayers.find(
    (p) => p.id === pendingCurtainPlayerId
  );

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#E5DEC9] pb-16">
      {/* Privacy Curtain Overlay for Local Pass & Play */}
      {mode === 'LOCAL' && pendingCurtainPlayerId && pendingPlayerObj && localPlayerSwitcher && (
        <PrivacyCurtainModal
          locale={locale}
          targetPlayerName={pendingPlayerObj.name}
          requirePin={view.settings.requireLocalPin}
          darkScreen={view.settings.darkPrivacyScreen}
          countdownSeconds={view.settings.privacyCountdownSeconds}
          initialLockStatus={localPlayerSwitcher.getPinLockoutStatus(
            pendingCurtainPlayerId
          )}
          onVerifyPin={(pin) =>
            localPlayerSwitcher.verifyPin(pendingCurtainPlayerId, pin)
          }
          onUnlocked={() => {
            setLocalPrivacyUnlockedFor(pendingCurtainPlayerId);
            setPendingCurtainPlayerId(null);
          }}
          onCancel={() => {
            setPendingCurtainPlayerId(null);
            setLocalPrivacyUnlockedFor(null);
            setActiveTab('TABLE');
          }}
        />
      )}

      {/* CONFIRMATION DIALOGS (Exit / Early Action Skip / Early Vote Closure) */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="dossier-sheet w-full max-w-md border-[#942A36] p-6">
            <div className="flex items-center gap-2 font-archive text-xs tracking-widest text-[#E58A94] uppercase">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {confirmDialog === 'EXIT_GAME'
                  ? locale === 'th'
                    ? 'ยืนยันการออกจากหน้าเกม'
                    : 'CONFIRM EXIT'
                  : confirmDialog === 'ADVANCE_VOTE'
                    ? locale === 'th'
                      ? 'ยืนยันปิดหีบโหวตก่อนครบทุกคน'
                      : 'CLOSE BALLOT EARLY?'
                    : locale === 'th'
                      ? 'ยืนยันข้ามเฟสการกระทำก่อนครบทุกคน'
                      : 'ADVANCE BEFORE ALL ACTED?'}
              </span>
            </div>

            {confirmDialog === 'ADVANCE_ACTION' && (
              <>
                <h2 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
                  {locale === 'th'
                    ? `ส่งการกระทำแล้ว ${actedCount}/${view.players.length} คน`
                    : `${actedCount}/${view.players.length} Actions Committed`}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
                  {locale === 'th'
                    ? 'ยังมีผู้เล่นที่ยังไม่ได้เลือกการกระทำในรอบนี้ หากเลื่อนเข้าสู่เฟสโหวตตอนนี้ ผู้เล่นที่ยังไม่ส่งจะเสียสิทธิ์การกระทำของรอบนี้ทันที'
                    : 'Some players have not committed an action yet. Proceeding to Voting now forfeits their action for this round.'}
                </p>
                <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmDialog(null)}
                    className="veil-btn-secondary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                  >
                    {locale === 'th' ? 'รอผู้เล่นก่อน' : 'Wait for Players'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDialog(null);
                      actions.advancePhase();
                    }}
                    className="veil-btn-primary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                  >
                    {locale === 'th' ? 'ยืนยันเข้าสู่เฟสโหวต' : 'Proceed to Voting'}
                  </button>
                </div>
              </>
            )}

            {confirmDialog === 'ADVANCE_VOTE' && (
              <>
                <h2 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
                  {locale === 'th'
                    ? `ลงคะแนนแล้ว ${votedCount}/${view.players.length} คน`
                    : `${votedCount}/${view.players.length} Ballots Cast`}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
                  {locale === 'th'
                    ? 'ยังมีผู้เล่นที่ยังไม่ได้ลงคะแนน หากปิดหีบโหวตตอนนี้ระบบจะนับเฉพาะเสียงที่ส่งเข้ามาแล้ว (ผู้ที่ยังไม่โหวตถือว่างดออกเสียง)'
                    : 'Not everyone has voted yet. Resolving now counts only submitted ballots and treats remaining players as abstaining.'}
                </p>
                <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmDialog(null)}
                    className="veil-btn-secondary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                  >
                    {locale === 'th' ? 'รอให้โหวตครบก่อน' : 'Keep Ballot Open'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDialog(null);
                      actions.advancePhase();
                    }}
                    className="veil-btn-primary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                  >
                    {locale === 'th' ? 'ยืนยันปิดหีบและสรุปผล' : 'Close & Resolve Vote'}
                  </button>
                </div>
              </>
            )}

            {confirmDialog === 'EXIT_GAME' && mode === 'ONLINE' && (
              <>
                <h2 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
                  {locale === 'th'
                    ? 'คุณต้องการพักหน้าจอหรือออกจากห้องถาวร?'
                    : 'Leave Room or Return Home Safely?'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
                  {locale === 'th'
                    ? 'หากกด "ออกจากห้องถาวร" กลางเกม ข้อมูลเซสชันจะถูกล้างและคุณจะไม่สามารถกลับเข้าห้องเดิมได้ (ตัวละครจะค้างสถานะ OFFLINE) หากต้องการแค่พักหน้าจอ เลือก "กลับหน้าแรกโดยยังอยู่ในห้อง"'
                    : 'Leaving permanently mid-game clears your session token so you cannot rejoin and leaves your seat offline. To step away safely, return home while keeping your seat active.'}
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  {actions.minimizeToHome && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDialog(null);
                        actions.minimizeToHome?.();
                      }}
                      className="veil-btn-secondary w-full cursor-pointer inline-flex items-center justify-center gap-2 py-2.5 font-archive text-xs uppercase"
                    >
                      <Home className="h-3.5 w-3.5 text-[#C7AB74]" />
                      <span>
                        {locale === 'th'
                          ? 'กลับหน้าแรก (ยังคงอยู่ในห้อง — กลับมาเล่นต่อได้)'
                          : 'Go Home (Keep Seat & Rejoin Anytime)'}
                      </span>
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmDialog(null)}
                      className="veil-btn-primary cursor-pointer py-2.5 font-archive text-xs uppercase"
                    >
                      {locale === 'th' ? 'อยู่ในห้องต่อ' : 'Stay in Room'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDialog(null);
                        actions.exitGame();
                      }}
                      className="cursor-pointer border border-[#942A36] bg-[#261013] py-2.5 font-archive text-xs text-[#F4C4C9] uppercase hover:bg-[#6E1F28]"
                    >
                      {locale === 'th' ? 'ออกจากห้องถาวร' : 'Leave Permanently'}
                    </button>
                  </div>
                </div>
              </>
            )}

            {confirmDialog === 'EXIT_GAME' && mode === 'LOCAL' && (
              <>
                <h2 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
                  {locale === 'th'
                    ? 'กลับสู่หน้าแรกของ VEIL?'
                    : 'Return to Home Screen?'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
                  {locale === 'th'
                    ? 'ความคืบหน้าเกมบนเครื่องเดียวถูกบันทึกไว้อัตโนมัติแล้ว คุณสามารถกด "เล่นต่อจากเดิม" ได้จากหน้าเมนูหลักหรือหน้าตั้งค่า'
                    : 'Your Local Pass & Play progress is automatically saved in this browser. You can resume anytime from the Main Menu.'}
                </p>
                <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmDialog(null)}
                    className="veil-btn-secondary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                  >
                    {locale === 'th' ? 'เล่นต่อ' : 'Keep Playing'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDialog(null);
                      actions.exitGame();
                    }}
                    className="veil-btn-primary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                  >
                    {locale === 'th' ? 'กลับหน้าแรก' : 'Return Home'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TOP HUD BAR */}
      <header className="sticky top-0 z-30 border-b border-[#A98C57]/25 bg-[#0E0D11]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className="shrink-0 whitespace-nowrap border border-[#A98C57]/45 bg-[#141417] px-2 py-1 font-archive text-[10px] tracking-wider text-[#C7AB74] sm:px-2.5 sm:text-[11px] sm:tracking-widest">
                {caseInfo.code}
              </span>
              <div className="min-w-0">
                <h1 className="truncate font-editorial text-base leading-tight text-[#E5DEC9] sm:text-xl">
                  {t(caseInfo.title, locale)}
                </h1>
                <p className="truncate font-archive text-[10px] text-[#8A857C] sm:text-[11px]">
                  {locale === 'th' ? `รอบ ${view.currentRound}/${view.totalRounds}` : `R${view.currentRound}/${view.totalRounds}`} ·{' '}
                  <span className="text-[#C7AB74]">
                    {pickText(UI_TEXT.phases[view.phase], locale)}
                  </span>
                  {mode === 'ONLINE' && view.roomCode && (
                    <span> · {view.roomCode}</span>
                  )}
                  {mode === 'LOCAL' && (
                    <span className="hidden sm:inline"> · {locale === 'th' ? 'ออฟไลน์เครื่องเดียว' : 'LOCAL OFFLINE'}</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* Tension & Trust compact archival indicators (Desktop) */}
              <div className="hidden items-center gap-3 border border-[#A98C57]/20 bg-[#141417] px-3 py-1.5 font-archive text-[11px] md:flex">
                <span className="inline-flex items-center gap-1.5 text-[#E39AA2]">
                  <Flame className="h-3.5 w-3.5" />
                  {locale === 'th' ? 'ตึงเครียด' : 'TENSION'} {view.tension}%
                </span>
                <span className="text-[#A98C57]/30">|</span>
                <span className="inline-flex items-center gap-1.5 text-[#C7AB74]">
                  <Shield className="h-3.5 w-3.5" />
                  {locale === 'th' ? 'เชื่อใจ' : 'TRUST'} {view.trust}%
                </span>
              </div>

              {/* Phase Suggested Pace Timer */}
              <div
                className={`inline-flex items-center gap-1.5 border px-2 py-1.5 font-archive text-[11px] sm:px-3 sm:text-xs ${
                  isTimerPaused
                    ? 'border-[#A98C57]/35 bg-[#141417] text-[#8A857C]'
                    : isPhaseTimeUp
                      ? 'border-amber-400/80 bg-amber-950/60 text-amber-200'
                      : 'border-[#A98C57]/35 bg-[#141417] text-[#E5DEC9]'
                }`}
                title={
                  locale === 'th'
                    ? 'เวลาแนะนำของเฟส (หยุดอัตโนมัติระหว่างม่านบังตา — Host เป็นผู้เลื่อนเฟส)'
                    : 'Suggested phase pace (auto-pauses behind Privacy Curtain — Host advances)'
                }
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#C7AB74]" />
                <span>
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
                <span className="hidden text-[10px] text-[#8A857C] lg:inline">
                  {isTimerPaused
                    ? locale === 'th'
                      ? 'พัก'
                      : 'PAUSED'
                    : isPhaseTimeUp
                      ? locale === 'th'
                        ? 'ครบเวลา'
                        : 'TIME'
                      : locale === 'th'
                        ? 'แนะนำ'
                        : 'PACE'}
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleAudio}
                className="cursor-pointer border border-[#A98C57]/30 bg-[#141417] p-1.5 text-[#CFC5AB] hover:border-[#C7AB74] sm:p-2"
                aria-label={locale === 'th' ? 'เปิดหรือปิดเสียงบรรยากาศ' : 'Toggle Sound'}
              >
                {audio.enabled && !audio.muted ? (
                  <Volume2 className="h-4 w-4 text-[#C7AB74]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#8A857C]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setConfirmDialog('EXIT_GAME')}
                aria-label={locale === 'th' ? 'ออกจากห้องเกม' : 'Exit Game'}
                className="cursor-pointer inline-flex items-center gap-1.5 border border-[#8C2733]/60 px-2 py-1.5 font-archive text-[11px] text-[#E5B8BE] hover:bg-[#6E1F28]/40 sm:px-2.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{locale === 'th' ? 'ออก' : 'EXIT'}</span>
              </button>
            </div>
          </div>

          {/* Compact Tension & Trust bar on Mobile (< md) so it never disappears on 375px */}
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#A98C57]/15 pt-1.5 font-archive text-[10px] md:hidden">
            <span className="inline-flex items-center gap-1 text-[#E39AA2]">
              <Flame className="h-3 w-3" />
              {locale === 'th' ? 'ตึงเครียด' : 'TENSION'} {view.tension}%
            </span>
            <span className="inline-flex items-center gap-1 text-[#C7AB74]">
              <Shield className="h-3 w-3" />
              {locale === 'th' ? 'เชื่อใจ' : 'TRUST'} {view.trust}%
            </span>
            <span className="text-[#8A857C]">
              {isTimerPaused
                ? locale === 'th'
                  ? 'พักเวลา'
                  : 'PAUSED'
                : locale === 'th'
                  ? 'เวลาแนะนำ'
                  : 'PACE'}
            </span>
          </div>

          {/* 6-Phase Progress Bar */}
          <div className="mt-2 grid grid-cols-6 gap-1 sm:mt-3">
            {PHASE_ORDER.map((ph, i) => {
              const currentIdx = PHASE_ORDER.indexOf(
                view.phase as (typeof PHASE_ORDER)[number]
              );
              const isActive = ph === view.phase;
              const isPast = i < currentIdx;
              return (
                <div
                  key={ph}
                  className={`h-1 transition-colors ${
                    isActive
                      ? 'bg-[#C7AB74]'
                      : isPast
                        ? 'bg-[#6E1F28]'
                        : 'bg-[#26252B]'
                  }`}
                  title={pickText(UI_TEXT.phases[ph], locale)}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* ACTIVE CRISIS BANNER */}
      {view.activeCrisis && (
        <div className="border-b border-[#942A36] bg-[#241013] px-4 py-2.5 text-center text-xs text-[#F5CCD1]">
          <span className="inline-flex items-center gap-2 font-archive uppercase tracking-wider">
            <AlertTriangle className="h-3.5 w-3.5 text-[#E58A94]" />
            {locale === 'th' ? 'วิกฤตการณ์ในรอบนี้:' : 'ACTIVE CRISIS:'}{' '}
            {t(view.activeCrisis.title, locale)} ({view.activeCrisis.rule})
          </span>
        </div>
      )}

      {/* SUGGESTED PACE TIME-UP REMINDER BANNER */}
      {isPhaseTimeUp && (
        <div className="border-b border-amber-500/50 bg-amber-950/45 px-4 py-2 text-center text-xs text-amber-100">
          <span className="inline-flex items-center gap-2 font-archive">
            <Clock className="h-3.5 w-3.5 text-amber-300" />
            {mode === 'LOCAL' || view.self.isHost
              ? locale === 'th'
                ? 'ครบเวลาแนะนำของเฟสนี้แล้ว — กดปุ่มเข้าสู่เฟสถัดไปเมื่อวงสืบสวนพร้อม'
                : 'Suggested phase pace elapsed — advance to the next phase when ready.'
              : locale === 'th'
                ? 'ครบเวลาแนะนำของเฟสนี้แล้ว — รอ Host นำเข้าสู่เฟสถัดไป'
                : 'Suggested phase pace elapsed — awaiting Host to advance.'}
          </span>
        </div>
      )}

      {/* ONLINE ERROR / TOAST */}
      {(feedbackBanner || localizedOnlineError) && (
        <div className="mx-auto mt-3 max-w-7xl px-3 sm:px-6">
          <div
            className={`border px-3.5 py-2.5 text-xs ${
              feedbackBanner?.tone === 'verified'
                ? 'border-[#C7AB74] bg-[#1F1C10] text-[#F4E7C1]'
                : feedbackBanner?.tone === 'warn' || (!feedbackBanner && localizedOnlineError)
                  ? 'border-[#942A36] bg-[#211013] text-[#F4C4C9]'
                  : 'border-[#A98C57]/60 bg-[#1A1812] text-[#E5DEC9]'
            }`}
          >
            {feedbackBanner?.text || localizedOnlineError}
          </div>
        </div>
      )}

      {/* LOCAL PASS & PLAY PRIVACY SWITCHER BAR (Compact single-row scrollable on 375px) */}
      {mode === 'LOCAL' && localPlayerSwitcher && (
        <div className="mx-auto mt-3 max-w-7xl px-3 sm:mt-4 sm:px-6">
          <div className="dossier-sheet flex flex-col justify-between gap-2.5 border-[#8C2733]/55 p-2.5 sm:flex-row sm:items-center sm:p-3.5">
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <span className="inline-flex shrink-0 items-center gap-1 font-archive text-[10px] tracking-wider text-[#C7AB74] uppercase sm:text-[11px]">
                <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {locale === 'th' ? 'ส่งเครื่อง:' : 'SEAT:'}
              </span>
              {localPlayerSwitcher.allPlayers.map((p) => {
                const isSelected = p.id === view.self.id;
                const isUnlocked = localPrivacyUnlockedFor === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => requestLocalUnlock(p.id)}
                    className={`shrink-0 whitespace-nowrap cursor-pointer border px-2.5 py-1 font-archive text-xs transition-colors ${
                      isUnlocked
                        ? 'border-[#C7AB74] bg-[#6E1F28] text-[#E5DEC9]'
                        : isSelected
                          ? 'border-[#A98C57]/60 bg-[#1A191F] text-[#E5DEC9]'
                          : 'border-[#A98C57]/20 bg-[#0E0D11] text-[#8A857C] hover:border-[#A98C57]'
                    }`}
                  >
                    {p.name}
                    {view.phase === 'ACTION' && p.hasActed ? ' ✓' : ''}
                    {view.phase === 'VOTING' && p.hasVoted ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>

            {isLocalPrivateUnlocked ? (
              <button
                type="button"
                onClick={lockLocalPrivacyNow}
                className="veil-btn-primary shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-archive text-[11px] uppercase"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>{locale === 'th' ? 'ซ่อนข้อมูลลับ / ส่งเครื่อง' : 'Hide & Pass Device'}</span>
              </button>
            ) : (
              <span className="hidden font-archive text-[11px] text-[#8A857C] sm:inline">
                {locale === 'th'
                  ? 'กดชื่อผู้เล่นเพื่อเปิดแฟ้มส่วนตัวหลังม่านบังตา'
                  : 'Select a player to unlock their private dossier'}
              </span>
            )}
          </div>
        </div>
      )}

      {/* MAIN WORKSPACE TABS & FACILITATOR ADVANCE BAR */}
      <div className="mx-auto mt-3 max-w-7xl px-3 sm:mt-5 sm:px-6">
        <div className="flex flex-col justify-between gap-2.5 border-b border-[#A98C57]/25 pb-2.5 lg:flex-row lg:items-center lg:pb-3">
          <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 lg:overflow-visible lg:pb-0">
            {(
              [
                {
                  id: 'TABLE',
                  icon: <FileText className="h-3.5 w-3.5 shrink-0" />,
                  th: 'โต๊ะเหตุการณ์',
                  en: 'Table',
                },
                {
                  id: 'BOARD',
                  icon: <Link2 className="h-3.5 w-3.5 shrink-0" />,
                  th: `กระดาน (${view.publicCards.length})`,
                  en: `Board (${view.publicCards.length})`,
                },
                {
                  id: 'DOSSIER',
                  icon: <Eye className="h-3.5 w-3.5 shrink-0" />,
                  th: `แฟ้มส่วนตัว (${view.self.privateCards.length})`,
                  en: `Dossier (${view.self.privateCards.length})`,
                },
                {
                  id: 'DISCUSSION',
                  icon: <MessageSquare className="h-3.5 w-3.5 shrink-0" />,
                  th: `สนทนา (${view.messages.length})`,
                  en: `Chat (${view.messages.length})`,
                },
                {
                  id: 'ACTION_VOTE',
                  icon: view.phase === 'VOTING' ? <Vote className="h-3.5 w-3.5 shrink-0" /> : <Hand className="h-3.5 w-3.5 shrink-0" />,
                  th: view.phase === 'VOTING' ? 'ลงคะแนน' : 'การกระทำ & โหวต',
                  en: view.phase === 'VOTING' ? 'Voting' : 'Action & Vote',
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (
                    mode === 'LOCAL' &&
                    (tab.id === 'DOSSIER' ||
                      (tab.id === 'ACTION_VOTE' &&
                        (view.phase === 'ACTION' || view.phase === 'VOTING'))) &&
                    !isLocalPrivateUnlocked
                  ) {
                    requestLocalUnlock(view.self.id, tab.id);
                    return;
                  }
                  setActiveTab(tab.id);
                }}
                className={`shrink-0 whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 border px-3 py-1.5 font-archive text-xs transition-colors sm:px-3.5 sm:py-2 ${
                  activeTab === tab.id
                    ? 'border-[#C7AB74] bg-[#6E1F28]/70 text-[#E5DEC9]'
                    : 'border-[#A98C57]/20 bg-[#141417] text-[#CFC5AB] hover:border-[#A98C57]'
                }`}
              >
                {tab.icon}
                <span>{locale === 'th' ? tab.th : tab.en}</span>
              </button>
            ))}
          </div>

          {/* Phase Advancement Control (Host in Online, Facilitator in Local) */}
          {(mode === 'LOCAL' || view.self.isHost) && (
            <button
              type="button"
              onClick={handleRequestAdvancePhase}
              className={`veil-btn-primary w-full shrink-0 cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 font-archive text-xs tracking-wider uppercase lg:w-auto ${
                isPhaseTimeUp ? 'ring-2 ring-amber-400/80' : ''
              }`}
            >
              <span>
                {view.phase === 'CONSEQUENCE' && view.currentRound >= view.totalRounds
                  ? locale === 'th'
                    ? 'เปิดผนึก THE TRUTH FILE'
                    : 'UNSEAL THE TRUTH FILE'
                  : view.phase === 'ACTION'
                    ? locale === 'th'
                      ? `เข้าสู่การโหวต (${actedCount}/${view.players.length} ทำแล้ว)`
                      : `Proceed to Vote (${actedCount}/${view.players.length})`
                    : view.phase === 'VOTING'
                      ? locale === 'th'
                        ? `สรุปผลโหวต (${votedCount}/${view.players.length})`
                        : `Resolve Vote (${votedCount}/${view.players.length})`
                      : locale === 'th'
                        ? 'เข้าสู่เฟสถัดไป'
                        : 'Next Phase'}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* MAIN CONTENT GRID */}
        <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-6 lg:grid-cols-12">
          {/* Primary Panel (8 cols) */}
          <div className="space-y-5 lg:col-span-8">
            {/* COLLAPSIBLE CONTEXTUAL PHASE FIELD GUIDE */}
            <section
              aria-label={locale === 'th' ? 'คำแนะนำประจำเฟส' : 'Phase Field Guide'}
              className="border border-[#A98C57]/35 bg-[#131217]/95"
            >
              <button
                type="button"
                onClick={() => setShowPhaseGuide((v) => !v)}
                aria-expanded={showPhaseGuide}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-[#19171E] sm:px-4"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Compass className="h-4 w-4 shrink-0 text-[#C7AB74]" />
                  <span className="truncate font-archive text-xs font-medium text-[#E5DEC9]">
                    <span className="mr-1.5 text-[#C7AB74]">
                      {locale === 'th' ? 'ไกด์เฟสนี้:' : 'GUIDE:'}
                    </span>
                    {phaseGuide.headline}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-archive text-[10px] tracking-wider text-[#A98C57] uppercase">
                  <span>
                    {showPhaseGuide
                      ? locale === 'th'
                        ? 'ซ่อน'
                        : 'Hide'
                      : locale === 'th'
                        ? 'ดูวิธีเล่นเฟสนี้'
                        : 'Show'}
                  </span>
                  {showPhaseGuide ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {showPhaseGuide && (
                <div className="border-t border-[#A98C57]/20 px-3.5 py-3 sm:px-4">
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#CFC5AB] list-disc pl-4">
                    {phaseGuide.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                  {phaseGuide.quickLinks.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {phaseGuide.quickLinks.map((ql) => (
                        <button
                          key={ql.tab}
                          type="button"
                          onClick={() => openWorkspaceTab(ql.tab)}
                          className="cursor-pointer border border-[#C7AB74]/50 bg-[#1B1914] px-2.5 py-1 font-archive text-[11px] text-[#E5DEC9] transition-colors hover:border-[#C7AB74] hover:bg-[#6E1F28]/60"
                        >
                          → {ql.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* TAB 1: TABLE & INCIDENT */}
            {activeTab === 'TABLE' && (
              <>
                <div className="dossier-sheet border-l-2 border-l-[#C7AB74] p-6">
                  <span className="font-archive text-[11px] tracking-[0.22em] text-[#C7AB74] uppercase">
                    {t(view.currentRoundTitle, locale)}
                  </span>
                  <p className="mt-2 font-editorial text-xl leading-relaxed text-[#E5DEC9]">
                    {t(view.currentRoundIntro, locale)}
                  </p>
                </div>

                {/* Latest Round Consequences */}
                {view.consequenceHistory.length > 0 && (
                  <div className="dossier-sheet p-5">
                    <h2 className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                      {locale === 'th' ? 'ผลลัพธ์ของรอบที่ผ่านมา' : 'ROUND CONSEQUENCES LOG'}
                    </h2>
                    <div className="mt-3 space-y-3">
                      {[...view.consequenceHistory].reverse().map((log) => (
                        <div
                          key={log.roundNumber}
                          className="border border-[#A98C57]/20 bg-[#0E0D11] p-3.5 text-xs"
                        >
                          <p className="font-semibold text-[#E5DEC9]">
                            {t(log.voteSummary, locale)}
                          </p>
                          {log.triggeredEffects.map((eff, idx) => (
                            <p key={idx} className="mt-1 text-[#E5B8BE]">
                              • {t(eff, locale)}
                            </p>
                          ))}
                          {log.actionOutcomes.length > 0 && (
                            <ul className="mt-2 space-y-1 text-[#CFC5AB]/85">
                              {log.actionOutcomes.map((act, idx) => (
                                <li key={idx}>— {t(act, locale)}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Public Cards Revealed So Far */}
                <div>
                  <h2 className="mb-3 font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                    {locale === 'th'
                      ? 'เหตุการณ์และหลักฐานสาธารณะบนโต๊ะ'
                      : 'PUBLIC EVENTS & TABLE EVIDENCE'}
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {view.publicCards.map((card) => (
                      <ArchivalCard key={card.id} card={card} locale={locale} />
                    ))}
                  </div>
                </div>

                {/* NPC Case Files (for 2–7 player games) */}
                {view.npcCaseFiles.length > 0 && (
                  <div className="dossier-sheet p-5">
                    <h2 className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                      {locale === 'th'
                        ? `แฟ้มพยาน NPC (${view.npcCaseFiles.length} บทบาทที่ไม่ถูกเลือกเป็นผู้เล่น)`
                        : `NPC CASE FILES (${view.npcCaseFiles.length} SCALED ROLES)`}
                    </h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {view.npcCaseFiles.map((npc) => (
                        <div
                          key={npc.characterId}
                          className="border border-[#A98C57]/20 bg-[#0E0D11] p-3.5 text-xs"
                        >
                          <p className="font-editorial text-base text-[#E5DEC9]">
                            {t(npc.name, locale)}
                          </p>
                          <p className="font-archive text-[10px] text-[#A98C57]">
                            {t(npc.archetype, locale)}
                          </p>
                          <p className="mt-1.5 leading-relaxed text-[#CFC5AB]">
                            {t(npc.summary, locale)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: INVESTIGATION BOARD (Timeline + Evidence Connections) */}
            {activeTab === 'BOARD' && (
              <div className="space-y-6">
                {/* Evidence Linker */}
                <form onSubmit={handleLinkSubmit} className="dossier-sheet p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                      <Link2 className="h-4 w-4" />
                      {locale === 'th'
                        ? 'เชื่อมโยงคู่หลักฐาน (ทดสอบความจริง)'
                        : 'LINK TWO EVIDENCE CARDS'}
                    </h2>
                    <span className="font-archive text-[11px] text-[#C7AB74]">
                      {view.evidenceLinks.filter((l) => l.verifiedConnectionId).length}{' '}
                      {locale === 'th' ? 'เชื่อมโยงที่ยืนยันแล้ว' : 'Verified'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#8A857C]">
                    {locale === 'th'
                      ? 'เลือกหลักฐานหรือความทรงจำ 2 ชิ้นที่เกี่ยวข้องกัน — หากจับคู่ตรงกับความเชื่อมโยงจริงในแฟ้มคดี ระบบจะประทับตรา "ยืนยันความจริงแล้ว ★" ทันที (มิฉะนั้นจะบันทึกเป็นสมมติฐานบนกระดาน — ใช้การกระทำ Observe ในเฟส 4 เพื่อรับคำใบ้คู่หลักฐานได้)'
                      : 'Pair two public records — matching a canonical Truth link stamps "TRUTH VERIFIED ★" immediately; otherwise it logs as an unverified hypothesis (use Observe in Phase 4 for pairing hints).'}
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <select
                      value={linkCardA}
                      onChange={(e) => setLinkCardA(e.target.value)}
                      className="border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2 text-xs text-[#E5DEC9]"
                    >
                      <option value="">
                        {locale === 'th' ? '-- เลือกหลักฐานชิ้นที่ 1 --' : '-- Select Card A --'}
                      </option>
                      {view.publicCards.map((c) => (
                        <option key={c.id} value={c.id}>
                          [{c.archiveCode}] {t(c.title, locale)}
                        </option>
                      ))}
                    </select>

                    <select
                      value={linkCardB}
                      onChange={(e) => setLinkCardB(e.target.value)}
                      className="border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2 text-xs text-[#E5DEC9]"
                    >
                      <option value="">
                        {locale === 'th' ? '-- เลือกหลักฐานชิ้นที่ 2 --' : '-- Select Card B --'}
                      </option>
                      {view.publicCards.map((c) => (
                        <option key={c.id} value={c.id}>
                          [{c.archiveCode}] {t(c.title, locale)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={200}
                      value={linkHypothesis}
                      onChange={(e) => setLinkHypothesis(e.target.value)}
                      placeholder={
                        locale === 'th'
                          ? 'สมมติฐานของคุณ (เช่น นาฬิกาโถงเดินเร็ว 30 นาที)...'
                          : 'Your hypothesis linking these two records...'
                      }
                      className="flex-1 border border-[#A98C57]/30 bg-[#0B0B0D] px-3 py-2 text-xs text-[#E5DEC9]"
                    />
                    <button
                      type="submit"
                      className="veil-btn-primary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
                    >
                      {locale === 'th' ? 'ทดสอบเชื่อมโยง' : 'Link'}
                    </button>
                  </div>

                  {view.evidenceLinks.length > 0 && (
                    <div className="space-y-2 border-t border-[#A98C57]/20 pt-3">
                      {view.evidenceLinks.map((lnk) => {
                        const cA = view.publicCards.find((c) => c.id === lnk.cardIdA);
                        const cB = view.publicCards.find((c) => c.id === lnk.cardIdB);
                        return (
                          <div
                            key={lnk.id}
                            className={`border p-3 text-xs ${
                              lnk.verifiedConnectionId
                                ? 'border-[#C7AB74] bg-[#1A1811]'
                                : 'border-[#A98C57]/20 bg-[#0E0D11]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-archive text-[#C7AB74]">
                                [{cA?.archiveCode ?? lnk.cardIdA}] ↔ [{cB?.archiveCode ?? lnk.cardIdB}]
                              </span>
                              <span
                                className={`font-archive text-[10px] uppercase ${
                                  lnk.verifiedConnectionId
                                    ? 'text-[#C7AB74]'
                                    : 'text-[#8A857C]'
                                }`}
                              >
                                {lnk.verifiedConnectionId
                                  ? locale === 'th'
                                    ? 'ยืนยันความจริงแล้ว ★'
                                    : 'TRUTH VERIFIED ★'
                                  : locale === 'th'
                                    ? `สมมติฐาน · ${lnk.createdByName}`
                                    : `HYPOTHESIS · ${lnk.createdByName}`}
                              </span>
                            </div>
                            {lnk.verifiedInsight ? (
                              <p className="mt-1.5 font-medium text-[#E5DEC9]">
                                {t(lnk.verifiedInsight, locale)}
                              </p>
                            ) : (
                              <p className="mt-1 text-[#CFC5AB]/80">{lnk.hypothesis}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </form>

                {/* Shared Timeline Pinboard */}
                <form onSubmit={handlePinSubmit} className="dossier-sheet p-5 space-y-4">
                  <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                    <Pin className="h-4 w-4" />
                    {locale === 'th'
                      ? 'กระดานลำดับเวลา (Shared Timeline)'
                      : 'SHARED TIMELINE PINBOARD'}
                  </h2>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <select
                      value={pinCardId}
                      onChange={(e) => setPinCardId(e.target.value)}
                      className="border border-[#A98C57]/35 bg-[#0B0B0D] px-2.5 py-2 text-xs text-[#E5DEC9] sm:col-span-5"
                    >
                      {view.publicCards.map((c) => (
                        <option key={c.id} value={c.id}>
                          [{c.archiveCode}] {t(c.title, locale)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={pinTime}
                      onChange={(e) => setPinTime(e.target.value)}
                      placeholder="22:08"
                      className="border border-[#A98C57]/35 bg-[#0B0B0D] px-2.5 py-2 font-archive text-xs text-[#E5DEC9] sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={pinNote}
                      onChange={(e) => setPinNote(e.target.value)}
                      placeholder={locale === 'th' ? 'บันทึกย่อ...' : 'Timeline note...'}
                      className="border border-[#A98C57]/35 bg-[#0B0B0D] px-2.5 py-2 text-xs text-[#E5DEC9] sm:col-span-3"
                    />
                    <button
                      type="submit"
                      className="veil-btn-secondary cursor-pointer py-2 font-archive text-xs uppercase sm:col-span-2"
                    >
                      {locale === 'th' ? 'ปักหมุด' : 'Pin'}
                    </button>
                  </div>

                  {view.timelinePins.length > 0 ? (
                    <div className="space-y-2 border-l border-[#A98C57]/40 pl-4">
                      {[...view.timelinePins]
                        .sort((a, b) => a.slotTimestamp.localeCompare(b.slotTimestamp))
                        .map((pin) => {
                          const c = view.publicCards.find((x) => x.id === pin.cardId);
                          return (
                            <div
                              key={pin.id}
                              className="border border-[#A98C57]/15 bg-[#0E0D11] p-3 text-xs"
                            >
                              <span className="font-archive font-semibold text-[#C7AB74]">
                                {pin.slotTimestamp}
                              </span>{' '}
                              —{' '}
                              <span className="text-[#E5DEC9]">
                                {c ? t(c.title, locale) : pin.cardId}
                              </span>
                              {pin.note && (
                                <p className="mt-1 text-[#CFC5AB]/85">{pin.note}</p>
                              )}
                              <span className="mt-1 block font-archive text-[10px] text-[#8A857C]">
                                {pin.pinnedByName} · R{pin.roundNumber}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="text-xs text-[#8A857C]">
                      {locale === 'th'
                        ? 'ยังไม่มีหมุดเวลา — เลือกหลักฐานสาธารณะแล้วปักลงช่วงเวลาที่สงสัยเพื่อช่วยกันจับพิรุธ'
                        : 'No timeline pins yet — pin public clues onto timestamps to uncover discrepancies.'}
                    </p>
                  )}
                </form>

                {/* Discovered Evidence Gallery */}
                <div>
                  <h3 className="mb-3 font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                    {locale === 'th'
                      ? `คลังหลักฐานที่ค้นพบ (${evidenceCardsPublic.length})`
                      : `DISCOVERED EVIDENCE GALLERY (${evidenceCardsPublic.length})`}
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {evidenceCardsPublic.map((card) => (
                      <ArchivalCard key={card.id} card={card} locale={locale} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PRIVATE CARD VIEWER / DOSSIER */}
            {activeTab === 'DOSSIER' && (
              <div className="space-y-6">
                {!isLocalPrivateUnlocked ? (
                  <div className="dossier-sheet p-10 text-center">
                    <EyeOff className="mx-auto h-8 w-8 text-[#A98C57]" />
                    <h2 className="mt-4 font-editorial text-2xl text-[#E5DEC9]">
                      {locale === 'th' ? 'แฟ้มส่วนตัวถูกล็อกไว้' : 'Private Dossier Sealed'}
                    </h2>
                    <p className="mt-2 text-sm text-[#CFC5AB]/80">
                      {locale === 'th'
                        ? 'เลือกชื่อผู้เล่นด้านบนเพื่อส่งอุปกรณ์และเปิดดูข้อมูลลับหลังม่านความเป็นส่วนตัว'
                        : 'Select your name above to unlock your private dossier behind the Privacy Curtain.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => requestLocalUnlock(view.self.id, 'DOSSIER')}
                      className="veil-btn-primary mt-5 cursor-pointer px-6 py-2.5 font-archive text-xs uppercase"
                    >
                      {locale === 'th'
                        ? `เปิดแฟ้มของ ${view.self.name}`
                        : `Unlock ${view.self.name}'s Dossier`}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Privacy Shield Notice */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border border-[#8C2733] bg-[#211013] px-4 py-2.5 text-xs text-[#F5CCD1]">
                      <span className="inline-flex items-center gap-2 font-archive uppercase tracking-wider">
                        <Lock className="h-3.5 w-3.5" />
                        {locale === 'th'
                          ? `แฟ้มลับเฉพาะ: ${view.self.name} — ห้ามให้ผู้เล่นอื่นมองหน้าจอ`
                          : `CONFIDENTIAL DOSSIER: ${view.self.name} — EYES ONLY`}
                      </span>
                      {mode === 'LOCAL' && (
                        <button
                          type="button"
                          onClick={lockLocalPrivacyNow}
                          className="cursor-pointer border border-[#E5DEC9]/40 px-2.5 py-1 font-archive text-[10px] uppercase hover:bg-[#6E1F28]"
                        >
                          {locale === 'th' ? 'ซ่อนทันที' : 'HIDE NOW'}
                        </button>
                      )}
                    </div>

                    {/* 4-Layer Character Sheet */}
                    {view.self.character && (
                      <div className="dossier-paper p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#141417]/20 pb-4">
                          <div>
                            <span className="font-archive text-[11px] font-semibold tracking-[0.2em] text-[#6E1F28] uppercase">
                              IDENTITY // {t(view.self.character.archetype, locale)}
                            </span>
                            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#0B0B0D]">
                              {t(view.self.character.name, locale)}
                            </h2>
                            <p className="mt-1 text-xs text-[#141417]/75">
                              {locale === 'th' ? 'อายุ' : 'Age'} {view.self.character.age} ·{' '}
                              {t(view.self.character.personality, locale)}
                            </p>
                          </div>
                          {view.self.status === 'OBSERVING' && (
                            <span className="border border-[#6E1F28] bg-[#6E1F28] px-2.5 py-1 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
                              POST-INCIDENT: {view.self.postIncidentRole}
                            </span>
                          )}
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-[#141417]/90">
                          {t(view.self.character.background, locale)}{' '}
                          {t(view.self.character.characterStory, locale)}
                        </p>

                        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                          {/* Layer 2: Personal Secret */}
                          <div className="border border-[#6E1F28]/35 bg-[#DCD3BA] p-4">
                            <span className="font-archive text-[10px] font-semibold tracking-widest text-[#6E1F28] uppercase">
                              02 // {locale === 'th' ? 'ความลับส่วนตัว' : 'PERSONAL SECRET'}
                            </span>
                            <h3 className="mt-1 font-editorial text-lg font-semibold text-[#0B0B0D]">
                              {t(view.self.character.secret.title, locale)}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#141417]/85">
                              {t(view.self.character.secret.description, locale)}
                            </p>
                            {!view.self.secretRevealed ? (
                              <button
                                type="button"
                                onClick={() => {
                                  actions.revealSecret(view.self.id);
                                  soundEngine.playCardOpen();
                                  showToast(
                                    locale === 'th'
                                      ? 'เปิดเผยความลับส่วนตัวต่อที่ประชุมแล้ว'
                                      : 'Personal secret confessed to the table'
                                  );
                                }}
                                className="mt-3 w-full cursor-pointer border border-[#6E1F28] bg-[#6E1F28] py-1.5 font-archive text-[10px] tracking-wider text-[#E5DEC9] uppercase hover:bg-[#842631]"
                              >
                                {locale === 'th' ? 'เปิดเผยความลับนี้ต่อทุกคน' : 'Confess Secret Publicly'}
                              </button>
                            ) : (
                              <span className="mt-3 block font-archive text-[10px] font-semibold text-[#6E1F28]">
                                ✓ {locale === 'th' ? 'เปิดเผยแล้ว' : 'DISCLOSED PUBLICLY'}
                              </span>
                            )}
                          </div>

                          {/* Layer 3: Diegetic Hidden Condition */}
                          <div className="border border-[#141417]/25 bg-[#DDD5BE] p-4">
                            <span className="font-archive text-[10px] font-semibold tracking-widest text-[#141417]/75 uppercase">
                              03 // {locale === 'th' ? 'เงื่อนไขการรับรู้' : 'PERCEPTUAL CONDITION'}
                            </span>
                            <h3 className="mt-1 font-editorial text-lg font-semibold text-[#0B0B0D]">
                              {t(view.self.character.hiddenCondition.playerVisibleTitle, locale)}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#141417]/85">
                              {t(
                                view.self.character.hiddenCondition.playerVisibleDescription,
                                locale
                              )}
                            </p>
                          </div>

                          {/* Layer 4: Personal Objective */}
                          <div className="border border-[#141417]/25 bg-[#DDD5BE] p-4">
                            <span className="font-archive text-[10px] font-semibold tracking-widest text-[#141417]/75 uppercase">
                              04 // {locale === 'th' ? 'เป้าหมายส่วนตัว' : 'PERSONAL OBJECTIVE'}
                            </span>
                            <h3 className="mt-1 font-editorial text-lg font-semibold text-[#0B0B0D]">
                              {t(view.self.character.objective.title, locale)}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#141417]/85">
                              {t(view.self.character.objective.description, locale)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Private Action Notes */}
                    {view.self.privateActionNotes.length > 0 && (
                      <div className="dossier-sheet p-5">
                        <h3 className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                          {locale === 'th' ? 'บันทึกสังเกตการณ์ส่วนตัว' : 'PRIVATE FIELD NOTES'}
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs text-[#E5DEC9]">
                          {view.self.privateActionNotes.map((note, idx) => (
                            <li
                              key={idx}
                              className="border-l-2 border-[#C7AB74] bg-[#0E0D11] px-3 py-2"
                            >
                              {t(note, locale)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Private Cards (Memories, Private Messages, Private Evidence) */}
                    <div>
                      <h3 className="mb-3 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                        {locale === 'th'
                          ? `การ์ดความทรงจำและเอกสารลับในมือ (${view.self.privateCards.length})`
                          : `PRIVATE MEMORIES & SEALED CARDS (${view.self.privateCards.length})`}
                      </h3>
                      {view.self.privateCards.length === 0 ? (
                        <p className="border border-[#A98C57]/20 bg-[#121115] p-5 text-sm text-[#8A857C]">
                          {locale === 'th'
                            ? 'การ์ดส่วนตัวรอบแรกจะถูกแจกเมื่อเข้าสู่เฟส 2 (Personal Revelation)'
                            : 'Private cards are delivered upon entering Phase 2 (Personal Revelation).'}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {view.self.privateCards.map((card) => {
                            const alreadyPublic = view.self.revealedCardIds.includes(
                              card.id
                            );
                            return (
                              <ArchivalCard
                                key={card.id}
                                card={card}
                                locale={locale}
                                isPrivate
                                actions={
                                  alreadyPublic ? (
                                    <span className="font-archive text-[11px] text-[#C7AB74]">
                                      ✓ {locale === 'th' ? 'วางบนกระดานกลางแล้ว' : 'Disclosed to Board'}
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        actions.revealCard(view.self.id, card.id);
                                        soundEngine.playCardOpen();
                                        showToast(
                                          locale === 'th'
                                            ? 'เปิดเผยการ์ดลงบนกระดานกลางแล้ว'
                                            : 'Card disclosed onto the public board'
                                        );
                                      }}
                                      className="veil-btn-secondary cursor-pointer px-3 py-1.5 font-archive text-[11px] uppercase"
                                    >
                                      {locale === 'th'
                                        ? 'เปิดเผยลงกระดานกลาง'
                                        : 'Disclose to Table'}
                                    </button>
                                  )
                                }
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB 4: DISCUSSION & PRIVATE / ANONYMOUS MESSAGES */}
            {activeTab === 'DISCUSSION' && (
              <div className="dossier-sheet flex flex-col p-5">
                <h2 className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                  {locale === 'th'
                    ? 'บันทึกการอภิปราย ข้อความส่วนตัว และจดหมายนิรนาม'
                    : 'INVESTIGATION DISCUSSION, PRIVATE DMs & ANONYMOUS NOTES'}
                </h2>

                <div className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto border border-[#A98C57]/20 bg-[#0B0B0D] p-4">
                  {view.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`border px-3.5 py-2.5 text-sm ${
                        m.isSystem
                          ? 'border-[#A98C57]/30 bg-[#151410] text-[#E5DEC9]'
                          : m.isAnonymous
                            ? 'border-[#8C2733]/60 bg-[#1C1013] text-[#F2D5D9]'
                            : m.recipientPlayerId
                              ? 'border-[#7E8D9B]/50 bg-[#11151B] text-[#DCE6F0]'
                              : 'border-[#A98C57]/15 bg-[#121115] text-[#CFC5AB]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-archive text-[10px] uppercase tracking-wider">
                        <span className="text-[#C7AB74]">
                          {m.isAnonymous
                            ? locale === 'th'
                              ? 'บันทึกนิรนาม'
                              : 'ANONYMOUS NOTE'
                            : m.senderName}
                          {m.recipientPlayerId && (
                            <span className="ml-1.5 text-[#9BB4CC]">
                              →{' '}
                              {view.players.find((p) => p.id === m.recipientPlayerId)
                                ?.name ?? 'Private'}
                            </span>
                          )}
                        </span>
                        <span className="text-[#8A857C]">R{m.roundNumber}</span>
                      </div>
                      <p className="mt-1 leading-relaxed">
                        {m.localizedContent
                          ? t(m.localizedContent, locale)
                          : m.content}
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <select
                      value={msgRecipient}
                      disabled={crisisBlocksPrivate || msgAnonymous}
                      onChange={(e) => setMsgRecipient(e.target.value)}
                      className="border border-[#A98C57]/30 bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#E5DEC9] disabled:opacity-40"
                    >
                      <option value="">
                        {locale === 'th' ? 'ส่งถึงทุกคน (สาธารณะ)' : 'Public Table'}
                      </option>
                      {view.players
                        .filter((p) => p.id !== view.self.id)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {locale === 'th' ? `กระซิบถึง: ${p.name}` : `Private to: ${p.name}`}
                          </option>
                        ))}
                    </select>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#CFC5AB]">
                      <input
                        type="checkbox"
                        disabled={crisisBlocksPrivate}
                        checked={msgAnonymous}
                        onChange={(e) => {
                          setMsgAnonymous(e.target.checked);
                          if (e.target.checked) setMsgRecipient('');
                        }}
                        className="accent-[#A98C57]"
                      />
                      <span>{locale === 'th' ? 'ส่งแบบนิรนาม' : 'Anonymous Note'}</span>
                    </label>

                    {crisisBlocksPrivate && (
                      <span className="font-archive text-[11px] text-[#E58A94]">
                        {locale === 'th'
                          ? '(วิกฤตการณ์ระงับข้อความลับชั่วคราว)'
                          : '(Private notes blocked by Crisis)'}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={600}
                      value={msgContent}
                      onChange={(e) => setMsgContent(e.target.value)}
                      placeholder={
                        locale === 'th'
                          ? 'ตั้งคำถาม เสนอทฤษฎี หรือเปิดเผยเบาะแส...'
                          : 'Ask a question, propose a theory, or share a clue...'
                      }
                      className="flex-1 border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="veil-btn-primary cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 font-archive text-xs uppercase"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{locale === 'th' ? 'ส่ง' : 'Send'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 5: ACTION & VOTING CHAMBER */}
            {activeTab === 'ACTION_VOTE' && (
              <div className="space-y-6">
                {!isLocalPrivateUnlocked ? (
                  <div className="dossier-sheet p-8 text-center sm:p-10">
                    {localHandoffNotice ? (
                      <>
                        <CheckCircle2 className="mx-auto h-9 w-9 text-[#C7AB74]" />
                        <h2 className="mt-4 font-editorial text-2xl text-[#E5DEC9]">
                          {locale === 'th'
                            ? 'บันทึกข้อมูลลับและซ่อนหน้าจอแล้ว'
                            : 'Sealed & Hidden for Next Player'}
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#CFC5AB]">
                          {localHandoffNotice}
                        </p>
                        <p className="mt-3 font-archive text-[11px] text-[#8A857C]">
                          {locale === 'th'
                            ? 'ให้ผู้เล่นคนถัดไปกดเลือกชื่อของตนเองที่แถบ "ส่งเครื่อง" ด้านบน'
                            : 'Next player: tap your own name in the Pass & Play bar above.'}
                        </p>
                      </>
                    ) : (
                      <>
                        <Lock className="mx-auto h-8 w-8 text-[#A98C57]" />
                        <h2 className="mt-4 font-editorial text-2xl text-[#E5DEC9]">
                          {locale === 'th'
                            ? 'ยืนยันตัวตนก่อนเลือกการกระทำหรือโหวต'
                            : 'Verify Identity Before Acting or Voting'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => requestLocalUnlock(view.self.id, 'ACTION_VOTE')}
                          className="veil-btn-primary mt-5 cursor-pointer px-6 py-2.5 font-archive text-xs uppercase"
                        >
                          {locale === 'th'
                            ? `ปลดล็อกสำหรับ ${view.self.name}`
                            : `Unlock for ${view.self.name}`}
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    {/* PHASE 4: ACTION DECK */}
                    {view.phase === 'ACTION' && (
                      <form onSubmit={handleSubmitAction} className="dossier-sheet p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-[#A98C57]/20 pb-3">
                          <div>
                            <span className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                              PHASE 4 // {locale === 'th' ? 'เลือกการกระทำของคุณ' : 'COMMIT YOUR ACTION'}
                            </span>
                            <p className="mt-1 text-xs text-[#8A857C]">
                              {view.self.status === 'OBSERVING'
                                ? locale === 'th'
                                  ? `บทบาทหลังเหตุการณ์ (${view.self.postIncidentRole}) — คุณยังคงช่วยเหลือทีมได้เต็มที่!`
                                  : `Post-Incident Role (${view.self.postIncidentRole}) — you still shape the investigation!`
                                : locale === 'th'
                                  ? 'ทุกการกระทำส่งผลจริงต่อหลักฐาน ความเชื่อใจ และฉากจบ'
                                  : 'Every action mutates real case state, leads, and ending paths.'}
                            </p>
                          </div>
                          <span className="font-archive text-xs text-[#C7AB74]">
                            {actedCount}/{view.players.length}
                          </span>
                        </div>

                        {view.self.hasActedThisRound ? (
                          <div className="border border-[#A98C57]/40 bg-[#161510] p-5 text-center text-sm text-[#E5DEC9]">
                            ✓{' '}
                            {locale === 'th'
                              ? 'คุณส่งการกระทำในรอบนี้เรียบร้อยแล้ว รอผู้เล่นอื่นหรือให้ Host เข้าสู่เฟสโหวต'
                              : 'Your action is locked in for this round. Awaiting remaining players.'}
                          </div>
                        ) : (
                          <>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {allowedActions.map((act) => {
                                const info = ACTION_LABELS[act];
                                return (
                                  <button
                                    key={act}
                                    type="button"
                                    onClick={() => {
                                      setSelectedAction(act);
                                      setActionTarget('');
                                      setActionTargetB('');
                                    }}
                                    className={`cursor-pointer border p-3.5 text-left transition-colors ${
                                      selectedAction === act
                                        ? 'border-[#C7AB74] bg-[#6E1F28]/55 text-[#E5DEC9]'
                                        : 'border-[#A98C57]/20 bg-[#0E0D11] text-[#CFC5AB] hover:border-[#A98C57]'
                                    }`}
                                  >
                                    <span className="block font-archive text-xs font-medium text-[#E5DEC9]">
                                      {locale === 'th' ? info.th : info.en}
                                    </span>
                                    <span className="mt-1 block text-xs text-[#CFC5AB]/80">
                                      {locale === 'th' ? info.descTh : info.descEn}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Contextual Target Selectors */}
                            {(selectedAction === 'INVESTIGATE' ||
                              selectedAction === 'FOLLOW_LEAD') && (
                              <div>
                                <label className="block font-archive text-xs text-[#C7AB74] uppercase">
                                  {locale === 'th' ? 'เลือกเบาะแสที่ต้องการตรวจสอบ' : 'Choose Lead to Investigate'}
                                </label>
                                {view.availableLeads.length > 0 ? (
                                  <select
                                    value={actionTarget}
                                    onChange={(e) => setActionTarget(e.target.value)}
                                    className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2.5 text-sm text-[#E5DEC9]"
                                  >
                                    <option value="">
                                      {locale === 'th'
                                        ? '-- เลือกเบาะแสอัตโนมัติที่ใกล้ที่สุด --'
                                        : '-- Auto-pick next available lead --'}
                                    </option>
                                    {view.availableLeads.map((lead) => (
                                      <option key={lead.id} value={lead.id}>
                                        {t(lead.title, locale)} — {t(lead.description, locale)}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <p className="mt-1 text-xs text-[#8A857C]">
                                    {locale === 'th'
                                      ? 'ตรวจสอบเบาะแสในพื้นที่ครบแล้ว (การกดยืนยันจะตรวจทานบันทึกและเพิ่มความเชื่อใจ)'
                                      : 'All area leads uncovered (confirming audits the board and boosts trust).'}
                                  </p>
                                )}
                              </div>
                            )}

                            {selectedAction === 'REVEAL' && (
                              <div>
                                <label className="block font-archive text-xs text-[#C7AB74] uppercase">
                                  {locale === 'th' ? 'เลือกสิ่งที่ต้องการเปิดเผย' : 'Select What to Reveal'}
                                </label>
                                <select
                                  value={actionTarget}
                                  onChange={(e) => setActionTarget(e.target.value)}
                                  className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2.5 text-sm text-[#E5DEC9]"
                                >
                                  {!view.self.secretRevealed && (
                                    <option value="PERSONAL_SECRET">
                                      {locale === 'th'
                                        ? '★ เปิดเผยความลับส่วนตัวของตัวละคร (+Trust)'
                                        : '★ Confess Personal Character Secret (+Trust)'}
                                    </option>
                                  )}
                                  {view.self.privateCards
                                    .filter((c) => !view.self.revealedCardIds.includes(c.id))
                                    .map((c) => (
                                      <option key={c.id} value={c.id}>
                                        [{c.archiveCode}] {t(c.title, locale)}
                                      </option>
                                    ))}
                                </select>
                              </div>
                            )}

                            {(selectedAction === 'QUESTION' ||
                              selectedAction === 'PROTECT') && (
                              <div>
                                <label className="block font-archive text-xs text-[#C7AB74] uppercase">
                                  {locale === 'th' ? 'เลือกผู้เล่นเป้าหมาย' : 'Select Target Player'}
                                </label>
                                <select
                                  value={actionTarget}
                                  onChange={(e) => setActionTarget(e.target.value)}
                                  className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2.5 text-sm text-[#E5DEC9]"
                                >
                                  <option value="">
                                    {locale === 'th' ? '-- เลือกผู้เล่น --' : '-- Choose player --'}
                                  </option>
                                  {view.players
                                    .filter(
                                      (p) =>
                                        selectedAction === 'PROTECT' ||
                                        p.id !== view.self.id
                                    )
                                    .map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.name}{' '}
                                        {p.characterName
                                          ? `(${t(p.characterName, locale)})`
                                          : ''}
                                      </option>
                                    ))}
                                </select>
                              </div>
                            )}

                            {selectedAction === 'CONNECT_EVIDENCE' && (
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <select
                                  value={actionTarget}
                                  onChange={(e) => setActionTarget(e.target.value)}
                                  className="border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2 text-xs text-[#E5DEC9]"
                                >
                                  <option value="">Card A</option>
                                  {view.publicCards.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      [{c.archiveCode}] {t(c.title, locale)}
                                    </option>
                                  ))}
                                </select>
                                <select
                                  value={actionTargetB}
                                  onChange={(e) => setActionTargetB(e.target.value)}
                                  className="border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2 text-xs text-[#E5DEC9]"
                                >
                                  <option value="">Card B</option>
                                  {view.publicCards.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      [{c.archiveCode}] {t(c.title, locale)}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            {selectedAction === 'SEND_ANONYMOUS_NOTE' && (
                              <input
                                type="text"
                                maxLength={240}
                                value={actionNote}
                                onChange={(e) => setActionNote(e.target.value)}
                                placeholder={
                                  locale === 'th'
                                    ? 'เขียนข้อความนิรนามที่จะวางไว้บนโต๊ะ...'
                                    : 'Write an anonymous note to leave on the table...'
                                }
                                className="w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#E5DEC9]"
                              />
                            )}

                            <button
                              type="submit"
                              className="veil-btn-primary w-full cursor-pointer py-3 font-archive text-xs tracking-[0.22em] uppercase"
                            >
                              {locale === 'th' ? 'ยืนยันการกระทำรอบนี้' : 'COMMIT ACTION'}
                            </button>
                          </>
                        )}
                      </form>
                    )}

                    {/* PHASE 5: VOTING CHAMBER */}
                    {view.phase === 'VOTING' && view.currentVote && (
                      <div className="dossier-sheet p-6 space-y-5">
                        <div className="border-b border-[#A98C57]/20 pb-3">
                          <div className="flex items-center justify-between">
                            <span className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                              PHASE 5 // {view.currentVote.type} VOTE (
                              {view.currentVote.revealMode})
                            </span>
                            <span className="font-archive text-xs text-[#E5DEC9]">
                              {view.currentVote.totalVotesCast} /{' '}
                              {view.currentVote.eligibleVoters}
                            </span>
                          </div>
                          <h2 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
                            {t(view.currentVote.title, locale)}
                          </h2>
                          <p className="mt-1 text-sm text-[#CFC5AB]">
                            {t(view.currentVote.question, locale)}
                          </p>
                        </div>

                        <div className="space-y-2.5">
                          {view.currentVote.options.map((opt) => {
                            // Never highlight previous pick in Local Pass & Play so next player cannot peek!
                            const showMyPick =
                              mode === 'ONLINE' &&
                              view.self.myVoteOptionId === opt.id;
                            const count = view.currentVote?.tally?.[opt.id];
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={view.self.hasVotedThisRound}
                                onClick={() => handleCastVote(opt.id)}
                                className={`w-full cursor-pointer border p-4 text-left transition-colors disabled:cursor-default ${
                                  showMyPick
                                    ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                                    : view.self.hasVotedThisRound
                                      ? 'border-[#A98C57]/15 bg-[#0C0B0E] text-[#8A857C] opacity-75'
                                      : 'border-[#A98C57]/25 bg-[#0E0D11] text-[#CFC5AB] hover:border-[#C7AB74]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-medium text-[#E5DEC9]">
                                    {t(opt.label, locale)}
                                  </span>
                                  {count !== undefined && (
                                    <span className="font-archive text-xs text-[#C7AB74]">
                                      {count} {locale === 'th' ? 'เสียง' : 'votes'}
                                    </span>
                                  )}
                                </div>
                                {opt.description && (
                                  <span className="mt-1 block text-xs text-[#8A857C]">
                                    {t(opt.description, locale)}
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          {view.currentVote.allowAbstain && (
                            <button
                              type="button"
                              disabled={view.self.hasVotedThisRound}
                              onClick={() => handleCastVote('ABSTAIN')}
                              className={`w-full cursor-pointer border p-3 text-left font-archive text-xs uppercase disabled:cursor-default ${
                                mode === 'ONLINE' && view.self.myVoteOptionId === 'ABSTAIN'
                                  ? 'border-[#C7AB74] bg-[#24232A] text-[#E5DEC9]'
                                  : view.self.hasVotedThisRound
                                    ? 'border-[#A98C57]/15 bg-[#0B0B0D] text-[#8A857C] opacity-75'
                                    : 'border-[#A98C57]/20 bg-[#0B0B0D] text-[#8A857C] hover:border-[#A98C57]'
                              }`}
                            >
                              {locale === 'th' ? 'งดออกเสียง (Abstain)' : 'Abstain'}
                            </button>
                          )}
                        </div>

                        {view.self.hasVotedThisRound && (
                          <p className="border border-[#A98C57]/35 bg-[#151410] p-3 text-center font-archive text-xs text-[#C7AB74]">
                            ✓{' '}
                            {view.currentVote.tally === null
                              ? locale === 'th'
                                ? 'บันทึกคะแนนลับแล้ว — ผลโหวตจะเปิดเผยพร้อมกันเมื่อปิดหีบ'
                                : 'Secret ballot recorded — tallies unlock simultaneously upon resolution.'
                              : locale === 'th'
                                ? 'บันทึกคะแนนโหวตของคุณแล้ว'
                                : 'Your ballot has been recorded.'}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Helpful guidance when on Action/Vote tab during other phases */}
                    {view.phase !== 'ACTION' && view.phase !== 'VOTING' && (
                      <div className="dossier-sheet p-8 text-center">
                        <p className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                          {pickText(UI_TEXT.phases[view.phase], locale)}
                        </p>
                        <p className="mt-2 text-sm text-[#CFC5AB]">
                          {locale === 'th'
                            ? 'การเลือกการกระทำจะเปิดในเฟส 4 (Action) และการลงคะแนนจะเปิดในเฟส 5 (Voting)'
                            : 'Player Actions unlock in Phase 4 and Voting opens in Phase 5.'}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR (4 cols): Investigators Roster + Recent Public Action Outcomes */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="dossier-sheet p-5">
              <div className="flex items-center justify-between border-b border-[#A98C57]/20 pb-3">
                <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                  <Users className="h-4 w-4" />
                  {locale === 'th' ? 'ผู้ร่วมสืบสวน' : 'INVESTIGATORS'} ({view.players.length})
                </h2>
              </div>

              <ul className="mt-3 space-y-2.5">
                {view.players.map((p) => (
                  <li
                    key={p.id}
                    className={`border p-3 text-xs ${
                      p.id === view.self.id
                        ? 'border-[#C7AB74]/60 bg-[#191713]'
                        : 'border-[#A98C57]/15 bg-[#0E0D11]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#E5DEC9]">
                        {p.name}
                        {p.id === view.self.id && (
                          <span className="ml-1.5 font-archive text-[10px] text-[#C7AB74]">
                            ({locale === 'th' ? 'คุณ' : 'YOU'})
                          </span>
                        )}
                      </span>
                      <span
                        className={`font-archive text-[10px] ${
                          mode === 'ONLINE' && !p.isConnected
                            ? 'text-amber-400'
                            : (view.phase === 'ACTION' && p.hasActedThisRound) ||
                                (view.phase === 'VOTING' && p.hasVotedThisRound)
                              ? 'text-[#C7AB74]'
                              : 'text-[#8A857C]'
                        }`}
                      >
                        {p.status === 'OBSERVING'
                          ? p.postIncidentRole
                          : view.phase === 'ACTION' && p.hasActedThisRound
                            ? locale === 'th'
                              ? 'ทำแล้ว ✓'
                              : 'ACTED ✓'
                            : view.phase === 'VOTING' && p.hasVotedThisRound
                              ? locale === 'th'
                                ? 'โหวตแล้ว ✓'
                                : 'VOTED ✓'
                              : mode === 'LOCAL'
                                ? localPrivacyUnlockedFor === p.id
                                  ? locale === 'th'
                                    ? 'กำลังถือเครื่อง'
                                    : 'ACTIVE'
                                  : locale === 'th'
                                    ? 'ประจำที่นั่ง'
                                    : 'SEATED'
                                : p.isConnected
                                  ? 'ONLINE'
                                  : 'OFFLINE'}
                      </span>
                    </div>
                    {p.characterName && (
                      <p className="mt-1 font-editorial text-sm text-[#C7AB74]">
                        {t(p.characterName, locale)} ·{' '}
                        <span className="text-xs text-[#8A857C]">
                          {p.characterArchetype ? t(p.characterArchetype, locale) : ''}
                        </span>
                      </p>
                    )}
                    {p.knownInformation && (
                      <p className="mt-1 text-[11px] leading-relaxed text-[#CFC5AB]/75">
                        {t(p.knownInformation, locale)}
                      </p>
                    )}
                    {p.revealedSecret && (
                      <div className="mt-2 border-t border-[#8C2733]/40 pt-1.5 text-[11px] text-[#E5B8BE]">
                        <span className="font-archive uppercase">
                          {locale === 'th' ? 'ความลับที่เปิดเผย: ' : 'Confessed: '}
                        </span>
                        {t(p.revealedSecret.title, locale)}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Public Action Feed */}
            <div className="dossier-sheet p-5">
              <h2 className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                {locale === 'th' ? 'บันทึกการเคลื่อนไหวสาธารณะ' : 'RECENT TABLE ACTIVITY'}
              </h2>
              {view.publicActionOutcomes.length === 0 ? (
                <p className="mt-3 text-xs text-[#8A857C]">
                  {locale === 'th'
                    ? 'ยังไม่มีการกระทำในรอบนี้'
                    : 'No actions recorded yet.'}
                </p>
              ) : (
                <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs text-[#CFC5AB]">
                  {[...view.publicActionOutcomes].reverse().map((act, idx) => (
                    <li
                      key={idx}
                      className="border-l border-[#A98C57]/40 bg-[#0E0D11] px-3 py-2"
                    >
                      <span className="font-archive text-[10px] text-[#C7AB74]">
                        R{act.roundNumber} · {act.actionType}
                      </span>
                      <p className="mt-0.5 leading-relaxed">{t(act.outcome, locale)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

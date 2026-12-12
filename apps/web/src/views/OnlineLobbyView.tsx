import React, { useEffect, useState } from 'react';
import {
  PUBLIC_CASE_CATALOG,
  t,
  type Locale,
  type PublicCaseSummary,
} from '@veil/game-core/public';
import {
  Copy,
  Check,
  Crown,
  Wifi,
  WifiOff,
  Play,
  LogOut,
  ShieldAlert,
  Users,
  Lock,
  Shuffle,
  FolderOpen,
} from 'lucide-react';
import {
  onlineGameController,
  localizeOnlineError,
  OnlineRequestError,
  type CaseSelectionMode,
  type OnlineControllerSnapshot,
} from '../controllers/OnlineGameController';
import { UI_TEXT, pickText } from '../i18n/translations';
import { soundEngine } from '../audio/SoundEngine';

interface OnlineLobbyViewProps {
  locale: Locale;
  initialScenarioId: string | 'RANDOM';
  initialRoomCode?: string;
  onlineSnap: OnlineControllerSnapshot;
}

export const OnlineLobbyView: React.FC<OnlineLobbyViewProps> = ({
  locale,
  initialScenarioId,
  initialRoomCode,
  onlineSnap,
}) => {
  const [cases, setCases] = useState<PublicCaseSummary[]>(PUBLIC_CASE_CATALOG);
  const [hostName, setHostName] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinCode, setJoinCode] = useState(initialRoomCode ?? '');
  const [createMode, setCreateMode] = useState<CaseSelectionMode>(
    initialScenarioId === 'RANDOM' ? 'RANDOM' : 'MANUAL'
  );
  const [createCaseId, setCreateCaseId] = useState(
    initialScenarioId === 'RANDOM' ? 'case-001' : initialScenarioId
  );
  const [submitting, setSubmitting] = useState(false);
  const [localErr, setLocalErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void onlineGameController.fetchPublicCases().then((fetched) => {
      if (fetched.length > 0) setCases(fetched);
    });
  }, []);

  useEffect(() => {
    if (initialRoomCode) setJoinCode(initialRoomCode);
  }, [initialRoomCode]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHostName = hostName.trim();
    if (!cleanHostName) {
      setLocalErr(localizeOnlineError('INVALID_NAME', null, locale));
      return;
    }
    setLocalErr(null);
    setSubmitting(true);
    try {
      soundEngine.playDocumentTurn();
      await onlineGameController.createRoom({
        hostName: cleanHostName,
        selectionMode: createMode,
        scenarioId: createMode === 'RANDOM' ? null : createCaseId,
        locale,
      });
    } catch (err) {
      if (err instanceof OnlineRequestError) {
        setLocalErr(localizeOnlineError(err.code, err.message, locale));
      } else {
        setLocalErr(
          localizeOnlineError(
            null,
            err instanceof Error ? err.message : 'Failed to create room',
            locale
          )
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const cleanJoinName = joinName.trim();
    if (cleanCode.length < 4 || cleanCode.length > 8) {
      setLocalErr(localizeOnlineError('INVALID_CODE', null, locale));
      return;
    }
    if (!cleanJoinName) {
      setLocalErr(localizeOnlineError('INVALID_NAME', null, locale));
      return;
    }
    setLocalErr(null);
    setSubmitting(true);
    try {
      soundEngine.playDocumentTurn();
      await onlineGameController.joinRoom({
        roomCode: cleanCode,
        playerName: cleanJoinName,
      });
    } catch (err) {
      if (err instanceof OnlineRequestError) {
        setLocalErr(localizeOnlineError(err.code, err.message, locale));
      } else {
        setLocalErr(
          localizeOnlineError(
            null,
            err instanceof Error ? err.message : 'Failed to join room',
            locale
          )
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const displayError =
    localErr ||
    (onlineSnap.lastError || onlineSnap.lastErrorCode
      ? localizeOnlineError(onlineSnap.lastErrorCode, onlineSnap.lastError, locale)
      : null);

  const lobby = onlineSnap.lobby;
  const selfPlayer = lobby?.players.find((p) => p.id === onlineSnap.selfPlayerId);
  const isHost = Boolean(selfPlayer?.isHost);
  const selectedCase =
    lobby?.selectedCase ??
    (lobby?.scenarioId ? cases.find((c) => c.id === lobby.scenarioId) ?? null : null);

  const inviteUrl =
    lobby && typeof window !== 'undefined'
      ? `${window.location.origin}/online?room=${lobby.roomCode}`
      : '';

  const copyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  // IN-LOBBY VIEW
  if (lobby) {
    const minP = selectedCase?.minPlayers ?? 2;
    const maxP = selectedCase?.maxPlayers ?? 8;
    const canStart =
      isHost &&
      lobby.players.length >= minP &&
      lobby.players.length <= maxP &&
      lobby.players.every((p) => p.isHost || p.isReady);

    const hostOffline = lobby.players.some((p) => p.isHost && !p.isConnected);

    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#A98C57]/25 pb-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-3 font-archive text-xs text-[#C7AB74]">
              <span className="inline-flex items-center gap-1.5">
                {onlineSnap.connectionStatus === 'CONNECTED' ? (
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                )}
                {onlineSnap.connectionStatus}
              </span>
              {onlineSnap.latencyMs !== null && (
                <span className="text-[#8A857C]">{onlineSnap.latencyMs}ms</span>
              )}
              <span className="border border-[#942A36] bg-[#6E1F28]/80 px-2 py-0.5 text-[10px] tracking-widest text-[#E5DEC9]">
                BLIND ARCHIVE
              </span>
            </div>
            <h1 className="mt-2 font-editorial text-3xl text-[#E5DEC9]">
              {locale === 'th' ? 'ห้องเตรียมการสืบสวนออนไลน์' : 'Online Investigation Lobby'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="border border-[#C7AB74]/50 bg-[#141417] px-4 py-2 text-center">
              <span className="block font-archive text-[10px] tracking-[0.2em] text-[#8A857C]">
                ROOM CODE
              </span>
              <span className="font-archive text-xl font-semibold tracking-[0.28em] text-[#E5DEC9]">
                {lobby.roomCode}
              </span>
            </div>

            <button
              type="button"
              onClick={copyInvite}
              className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-3 font-archive text-xs uppercase"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4 text-[#C7AB74]" />
              )}
              <span>
                {copied
                  ? locale === 'th'
                    ? 'คัดลอกลิงก์แล้ว'
                    : 'Copied Link'
                  : locale === 'th'
                    ? 'คัดลอกลิงก์เชิญ'
                    : 'Copy Invite Link'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onlineGameController.leaveRoom()}
              className="cursor-pointer inline-flex items-center gap-1.5 border border-[#8C2733]/60 px-3 py-3 font-archive text-xs text-[#E5B8BE] hover:bg-[#6E1F28]/40"
            >
              <LogOut className="h-4 w-4" />
              <span>{locale === 'th' ? 'ออก' : 'Leave'}</span>
            </button>
          </div>
        </div>

        {displayError && (
          <div className="mb-6 flex items-center gap-2 border border-[#942A36] bg-[#211013] px-4 py-3 text-sm text-[#F4C4C9]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Player Roster */}
          <div className="dossier-sheet p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#A98C57]/20 pb-3">
              <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                <Users className="h-4 w-4" />
                {locale === 'th' ? 'ผู้ร่วมสืบสวน' : 'INVESTIGATORS'} ({lobby.players.length}/8)
              </h2>
              <span className="font-archive text-[11px] text-[#8A857C]">
                {locale === 'th' ? `รองรับ ${minP}–${maxP} คน` : `${minP}–${maxP} Players`}
              </span>
            </div>

            <ul className="mt-4 space-y-2.5">
              {lobby.players.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between border border-[#A98C57]/15 bg-[#0F0E12] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        p.isConnected ? 'bg-emerald-400' : 'bg-[#8A857C]'
                      }`}
                    />
                    <span className="text-sm font-medium text-[#E5DEC9]">
                      {p.name}
                      {p.id === onlineSnap.selfPlayerId && (
                        <span className="ml-1.5 font-archive text-[10px] text-[#A98C57]">
                          ({locale === 'th' ? 'คุณ' : 'YOU'})
                        </span>
                      )}
                    </span>
                    {p.isHost && (
                      <Crown className="h-3.5 w-3.5 text-[#C7AB74]" aria-label="Host" />
                    )}
                  </div>

                  <span
                    className={`font-archive text-[11px] uppercase ${
                      p.isHost || p.isReady ? 'text-[#C7AB74]' : 'text-[#8A857C]'
                    }`}
                  >
                    {p.isHost
                      ? 'HOST'
                      : p.isReady
                        ? locale === 'th'
                          ? 'พร้อมแล้ว'
                          : 'READY'
                        : locale === 'th'
                          ? 'รอเตรียมตัว'
                          : 'WAITING'}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-4 border border-[#A98C57]/15 bg-[#0E0D11] p-3 text-[11px] leading-relaxed text-[#8A857C]">
              {locale === 'th'
                ? 'สิทธิ์ของ Host ใช้เพื่อจัดการห้องเท่านั้น — Host ไม่มีสิทธิ์ดูความจริงเบื้องหลัง บทบาทลับ หรือเฉลยล่วงหน้า'
                : 'Host controls room flow only — Host has zero access to Hidden Truth, other roles, or endings.'}
            </p>

            <div className="mt-5 space-y-3 border-t border-[#A98C57]/20 pt-4">
              {!isHost && selfPlayer && (
                <button
                  type="button"
                  onClick={() => onlineGameController.setReady(!selfPlayer.isReady)}
                  className={`w-full cursor-pointer py-3 font-archive text-xs tracking-[0.2em] uppercase ${
                    selfPlayer.isReady ? 'veil-btn-secondary' : 'veil-btn-primary'
                  }`}
                >
                  {selfPlayer.isReady
                    ? locale === 'th'
                      ? 'ยกเลิกสถานะพร้อม'
                      : 'Cancel Ready'
                    : locale === 'th'
                      ? 'ยืนยันพร้อมเริ่มเกม'
                      : 'Mark Ready'}
                </button>
              )}

              {hostOffline && !isHost && (
                <button
                  type="button"
                  onClick={() => onlineGameController.claimHostIfOffline()}
                  className="veil-btn-secondary w-full cursor-pointer py-2 font-archive text-xs uppercase"
                >
                  {locale === 'th'
                    ? 'ขอรับสิทธิ์ Host (Host เดิมหลุดการเชื่อมต่อ)'
                    : 'Claim Host (Host Offline)'}
                </button>
              )}

              {isHost && (
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={() => onlineGameController.startGame()}
                  className="veil-btn-primary w-full cursor-pointer inline-flex items-center justify-center gap-2 py-3.5 font-archive text-xs tracking-[0.22em] uppercase disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {lobby.players.length < minP
                      ? locale === 'th'
                        ? `รอผู้เล่นอย่างน้อย ${minP} คน`
                        : `Waiting for ${minP}+ Players`
                      : !canStart
                        ? locale === 'th'
                          ? 'รอทุกคนกดพร้อม'
                          : 'Waiting for Everyone Ready'
                        : locale === 'th'
                          ? 'เริ่มเปิดแฟ้มปริศนา'
                          : 'UNSEAL FILE & START'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Blind Case Selection & Settings */}
          <div className="dossier-sheet p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                {locale === 'th' ? 'แฟ้มปริศนาที่เลือก' : 'SELECTED CLASSIFIED FILE'}
              </h2>
              <span className="inline-flex items-center gap-1 border border-[#942A36] bg-[#6E1F28]/80 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
                <Lock className="h-2.5 w-2.5" />
                CLASSIFIED
              </span>
            </div>

            {lobby.selectionMode === 'RANDOM' || !selectedCase ? (
              <div className="mt-4 border border-[#8C2733]/60 bg-[#150F12] p-6 text-center">
                <Shuffle className="mx-auto h-9 w-9 text-[#C7AB74]" />
                <p className="mt-3 font-archive text-xs tracking-[0.25em] text-[#C7AB74] uppercase">
                  CASE-??? // BLIND RANDOM DRAW
                </p>
                <h3 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
                  {locale === 'th'
                    ? 'แฟ้มลับถูกปิดผนึกแบบสุ่ม'
                    : 'Sealed Random Classified File'}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#CFC5AB]/85">
                  {locale === 'th'
                    ? 'เซิร์ฟเวอร์จะสุ่มเลือกแฟ้มที่รองรับจำนวนผู้เล่นในห้องเมื่อกดเริ่มเกม ไม่มีใคร (รวมถึง Host) ทราบว่าเป็นเรื่องใดหรือแนวใดล่วงหน้า'
                    : 'The server will cryptographically draw an eligible case only upon starting. Nobody — not even the Host — knows which file opens beforehand.'}
                </p>
              </div>
            ) : (
              <div className="mt-4 overflow-hidden border border-[#A98C57]/25 bg-[#0E0D11]">
                <div className="relative h-44">
                  <img
                    src={selectedCase.coverArtwork}
                    alt={t(selectedCase.title, locale)}
                    className="h-full w-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D11] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="font-archive text-[11px] text-[#C7AB74]">
                      {selectedCase.code} ·{' '}
                      {pickText(UI_TEXT.difficulties[selectedCase.difficulty], locale)} ·{' '}
                      ~{selectedCase.estimatedMinutes}m
                    </span>
                    <h3 className="font-editorial text-2xl text-[#E5DEC9]">
                      {t(selectedCase.title, locale)}
                    </h3>
                  </div>
                </div>
                <p className="p-4 text-sm leading-relaxed text-[#CFC5AB]">
                  {t(selectedCase.atmosphericTeaser, locale)}
                </p>
              </div>
            )}

            {isHost && (
              <div className="mt-5 space-y-4">
                <div>
                  <label className="block font-archive text-xs text-[#8A857C] uppercase">
                    {locale === 'th' ? 'รูปแบบการเลือกแฟ้ม (เฉพาะ Host)' : 'Case Selection Mode (Host)'}
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playDocumentTurn();
                        onlineGameController.selectScenario(
                          'MANUAL',
                          selectedCase?.id ?? 'case-001'
                        );
                      }}
                      className={`cursor-pointer inline-flex items-center justify-center gap-2 border py-2.5 font-archive text-xs uppercase ${
                        lobby.selectionMode === 'MANUAL'
                          ? 'border-[#C7AB74] bg-[#6E1F28]/60 text-[#E5DEC9]'
                          : 'border-[#A98C57]/25 bg-[#111014] text-[#8A857C]'
                      }`}
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>{locale === 'th' ? 'เลือกแฟ้มเอง (Manual)' : 'Manual Selection'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playDocumentTurn();
                        onlineGameController.selectScenario('RANDOM', null);
                      }}
                      className={`cursor-pointer inline-flex items-center justify-center gap-2 border py-2.5 font-archive text-xs uppercase ${
                        lobby.selectionMode === 'RANDOM'
                          ? 'border-[#C7AB74] bg-[#6E1F28]/60 text-[#E5DEC9]'
                          : 'border-[#A98C57]/25 bg-[#111014] text-[#8A857C]'
                      }`}
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>{locale === 'th' ? 'สุ่มแฟ้มลับ (Random)' : 'Blind Random'}</span>
                    </button>
                  </div>
                </div>

                {lobby.selectionMode === 'MANUAL' && (
                  <div>
                    <label className="block font-archive text-xs text-[#8A857C] uppercase">
                      {locale === 'th' ? 'เลือกแฟ้มจากคลัง (ปกปิดแนวเรื่อง)' : 'Choose Blind Case File'}
                    </label>
                    <select
                      value={lobby.scenarioId ?? 'case-001'}
                      onChange={(e) => {
                        soundEngine.playDocumentTurn();
                        onlineGameController.selectScenario('MANUAL', e.target.value);
                      }}
                      className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-2.5 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
                    >
                      {cases.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.code} — {t(item.title, locale)} ({item.minPlayers}–{item.maxPlayers}{' '}
                          {locale === 'th' ? 'คน' : 'P'} · ~{item.estimatedMinutes}m · CLASSIFIED)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-archive text-xs text-[#8A857C] uppercase">
                    {locale === 'th' ? 'จังหวะเวลาอภิปราย' : 'Discussion Pace'}
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {[
                      { mult: 0.75, th: 'กระชับ (0.75x)', en: 'Brisk (0.75x)' },
                      { mult: 1, th: 'มาตรฐาน (1x)', en: 'Standard (1x)' },
                      { mult: 1.5, th: 'เจาะลึก (1.5x)', en: 'Deep (1.5x)' },
                    ].map((opt) => (
                      <button
                        key={opt.mult}
                        type="button"
                        onClick={() =>
                          onlineGameController.updateSettings({
                            discussionTimeMultiplier: opt.mult,
                          })
                        }
                        className={`cursor-pointer border py-2 font-archive text-xs ${
                          lobby.settings.discussionTimeMultiplier === opt.mult
                            ? 'border-[#C7AB74] bg-[#6E1F28]/60 text-[#E5DEC9]'
                            : 'border-[#A98C57]/25 bg-[#111014] text-[#8A857C]'
                        }`}
                      >
                        {locale === 'th' ? opt.th : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // CREATE / JOIN ENTRY VIEW
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-[#A98C57]/25 pb-6">
        <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
          MODE A · ONLINE MULTIPLAYER (ZERO-SPOILER SERVER)
        </p>
        <h1 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
          {locale === 'th' ? 'ห้องสืบสวนออนไลน์แบบ Real-time' : 'Real-Time Online Rooms'}
        </h1>
        <p className="mt-2 text-sm text-[#CFC5AB]/80">
          {locale === 'th'
            ? 'สร้างห้องชั่วคราวบน Cloudflare Durable Objects — ข้อมูลความจริงถูกปิดผนึกบนเซิร์ฟเวอร์ ไม่ส่งมายังเบราว์เซอร์ก่อนจบเกมแม้เปิด Developer Tools'
            : 'Ephemeral Cloudflare Durable Object rooms — Hidden Truth stays strictly server-side and never reaches the browser until THE TRUTH FILE.'}
        </p>
      </div>

      {displayError && (
        <div className="mb-6 flex items-center gap-2 border border-[#942A36] bg-[#211013] px-4 py-3 text-sm text-[#F4C4C9]">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Create Room */}
        <form onSubmit={handleCreate} className="dossier-sheet flex flex-col justify-between p-6 sm:p-7">
          <div className="space-y-4">
            <span className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              01 // {locale === 'th' ? 'สร้างห้องใหม่' : 'CREATE ROOM'}
            </span>
            <h2 className="font-editorial text-2xl text-[#E5DEC9]">
              {locale === 'th' ? 'เปิดห้องสืบสวนในฐานะ Host' : 'Host a New Case Room'}
            </h2>

            <div>
              <label className="block font-archive text-xs text-[#8A857C] uppercase">
                {locale === 'th' ? 'ชื่อของคุณ' : 'Your Display Name'}
              </label>
              <input
                type="text"
                required
                maxLength={28}
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder={locale === 'th' ? 'เช่น สารวัตรกานต์' : 'e.g. Detective Karn'}
                className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-archive text-xs text-[#8A857C] uppercase">
                {locale === 'th' ? 'วิธีเลือกแฟ้มคดี' : 'Case Selection Mode'}
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCreateMode('RANDOM')}
                  className={`cursor-pointer inline-flex items-center justify-center gap-1.5 border py-2 font-archive text-xs uppercase ${
                    createMode === 'RANDOM'
                      ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                      : 'border-[#A98C57]/25 bg-[#0B0B0D] text-[#8A857C]'
                  }`}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>{locale === 'th' ? 'สุ่มแฟ้มลับ' : 'Blind Random'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreateMode('MANUAL')}
                  className={`cursor-pointer inline-flex items-center justify-center gap-1.5 border py-2 font-archive text-xs uppercase ${
                    createMode === 'MANUAL'
                      ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                      : 'border-[#A98C57]/25 bg-[#0B0B0D] text-[#8A857C]'
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>{locale === 'th' ? 'เลือกแฟ้มเอง' : 'Manual Pick'}</span>
                </button>
              </div>
            </div>

            {createMode === 'MANUAL' && (
              <div>
                <label className="block font-archive text-xs text-[#8A857C] uppercase">
                  {locale === 'th' ? 'เลือกแฟ้มคดี (ปกปิดแนวเรื่อง)' : 'Select Classified File'}
                </label>
                <select
                  value={createCaseId}
                  onChange={(e) => setCreateCaseId(e.target.value)}
                  className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
                >
                  {cases.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} — {t(item.title, locale)} (CLASSIFIED)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="veil-btn-primary mt-6 w-full cursor-pointer py-3 font-archive text-xs tracking-[0.22em] uppercase disabled:opacity-50"
          >
            {submitting
              ? locale === 'th'
                ? 'กำลังสร้างห้อง...'
                : 'Creating Room...'
              : locale === 'th'
                ? 'สร้างห้องและรับรหัสเชิญ'
                : 'CREATE ROOM'}
          </button>
        </form>

        {/* Join Room */}
        <form onSubmit={handleJoin} className="dossier-sheet flex flex-col justify-between p-6 sm:p-7">
          <div className="space-y-4">
            <span className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              02 // {locale === 'th' ? 'เข้าร่วมห้องด้วยรหัส' : 'JOIN ROOM'}
            </span>
            <h2 className="font-editorial text-2xl text-[#E5DEC9]">
              {locale === 'th'
                ? 'กรอกรหัสห้อง 6 ตัวอักษรจากเพื่อน'
                : 'Enter 6-Character Room Code'}
            </h2>

            <div>
              <label className="block font-archive text-xs text-[#8A857C] uppercase">
                {locale === 'th'
                  ? 'รหัสห้อง 6 ตัวอักษร (ตัวอักษรและตัวเลข)'
                  : 'Room Code (Letters & Numbers)'}
              </label>
              <input
                type="text"
                required
                maxLength={8}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="VEIL42"
                className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 font-archive text-base tracking-[0.28em] text-[#E5DEC9] uppercase focus:border-[#C7AB74] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-archive text-xs text-[#8A857C] uppercase">
                {locale === 'th' ? 'ชื่อของคุณ' : 'Your Display Name'}
              </label>
              <input
                type="text"
                required
                maxLength={28}
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                placeholder={locale === 'th' ? 'เช่น นลินี' : 'e.g. Nalinee'}
                className="mt-1.5 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="veil-btn-secondary mt-6 w-full cursor-pointer py-3 font-archive text-xs tracking-[0.22em] uppercase disabled:opacity-50"
          >
            {submitting
              ? locale === 'th'
                ? 'กำลังเชื่อมต่อ...'
                : 'Joining...'
              : locale === 'th'
                ? 'เข้าร่วมห้อง'
                : 'JOIN ROOM'}
          </button>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  PUBLIC_CASE_CATALOG,
  t,
  type Locale,
} from '@veil/game-core/public';
import {
  Shield,
  Lock,
  Play,
  RotateCcw,
  Users,
  Shuffle,
  FolderOpen,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { localGameController } from '../controllers/LocalGameController';
import { UI_TEXT, pickText } from '../i18n/translations';
import { soundEngine } from '../audio/SoundEngine';

interface LocalSetupViewProps {
  locale: Locale;
  initialScenarioId: string | 'RANDOM';
  hasLocalSave: boolean;
  onStartLocalGame: () => void;
  onResumeLocalGame: () => void;
}

export const LocalSetupView: React.FC<LocalSetupViewProps> = ({
  locale,
  initialScenarioId,
  hasLocalSave,
  onStartLocalGame,
  onResumeLocalGame,
}) => {
  const [selectionMode, setSelectionMode] = useState<'MANUAL' | 'RANDOM'>(
    initialScenarioId === 'RANDOM' ? 'RANDOM' : 'MANUAL'
  );
  const [caseId, setCaseId] = useState(
    initialScenarioId === 'RANDOM' ? 'case-001' : initialScenarioId
  );
  const [playerCount, setPlayerCount] = useState(4);
  // Start empty with crisp placeholders so typing a name never concatenates onto "ผู้เล่น 1"!
  const [playerNames, setPlayerNames] = useState<string[]>(Array(8).fill(''));
  const [playerPins, setPlayerPins] = useState<string[]>(Array(8).fill(''));
  const [requirePin, setRequirePin] = useState(false);
  const [darkPrivacyScreen, setDarkPrivacyScreen] = useState(true);
  const [privacyCountdown, setPrivacyCountdown] = useState(2);
  const [paceMultiplier, setPaceMultiplier] = useState(1);
  const [starting, setStarting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showOverwriteConfirm, setShowOverwriteConfirm] = useState(false);

  const selectedCase =
    PUBLIC_CASE_CATALOG.find((c) => c.id === caseId) ?? PUBLIC_CASE_CATALOG[0]!;

  const validateBeforeStart = (): {
    valid: boolean;
    error?: string;
    players?: { name: string; pin?: string }[];
  } => {
    const activeNames: string[] = [];
    const seen = new Set<string>();
    const players: { name: string; pin?: string }[] = [];

    for (let idx = 0; idx < playerCount; idx++) {
      const raw = playerNames[idx] ?? '';
      const trimmed = raw.trim();
      if (!trimmed) {
        return {
          valid: false,
          error:
            locale === 'th'
              ? `กรุณากรอกชื่อผู้เล่นคนที่ ${idx + 1} (ห้ามเว้นว่างหรือใส่ช่องว่างล้วน)`
              : `Please enter a name for Player ${idx + 1} (cannot be blank).`,
        };
      }
      const lower = trimmed.toLowerCase();
      if (seen.has(lower)) {
        return {
          valid: false,
          error:
            locale === 'th'
              ? `ชื่อผู้เล่น "${trimmed}" ซ้ำกัน — กรุณาตั้งชื่อให้แตกต่างกันเพื่อไม่ให้สับสนตอนโหวต`
              : `Duplicate player name "${trimmed}" — each player needs a unique name.`,
        };
      }
      seen.add(lower);
      activeNames.push(trimmed);

      let pin: string | undefined;
      if (requirePin) {
        const cleanPin = (playerPins[idx] ?? '').trim();
        if (!/^\d{4}$/.test(cleanPin)) {
          return {
            valid: false,
            error:
              locale === 'th'
                ? `เปิดใช้ระบบ PIN แล้ว — กรุณาตั้งรหัสตัวเลข 4 หลักให้ครบสำหรับ "${trimmed}"`
                : `PIN Lock is enabled — please enter a 4-digit PIN for "${trimmed}".`,
          };
        }
        pin = cleanPin;
      }

      players.push({ name: trimmed, pin });
    }

    return { valid: true, players };
  };

  const executeStart = async (players: { name: string; pin?: string }[]) => {
    setStarting(true);
    setFormError(null);
    try {
      soundEngine.playCardOpen();
      await localGameController.startNewLocalGame({
        selectionMode,
        scenarioId: selectionMode === 'RANDOM' ? null : selectedCase.id,
        players,
        settings: {
          locale,
          discussionTimeMultiplier: paceMultiplier,
          privacyCountdownSeconds: privacyCountdown,
          requireLocalPin: requirePin,
          darkPrivacyScreen,
        },
      });
      onStartLocalGame();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to start local game');
    } finally {
      setStarting(false);
      setShowOverwriteConfirm(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateBeforeStart();
    if (!check.valid || !check.players) {
      setFormError(check.error ?? 'Invalid setup');
      return;
    }
    setFormError(null);

    if (hasLocalSave) {
      setShowOverwriteConfirm(true);
      return;
    }
    void executeStart(check.players);
  };

  const handleFillDefaultNames = () => {
    const next = [...playerNames];
    for (let i = 0; i < playerCount; i++) {
      if (!next[i]?.trim()) {
        next[i] = locale === 'th' ? `นักสืบ ${i + 1}` : `Investigator ${i + 1}`;
      }
    }
    setPlayerNames(next);
    setFormError(null);
  };

  const missingPinCount = requirePin
    ? Array.from({ length: playerCount }, (_, idx) =>
        /^\d{4}$/.test((playerPins[idx] ?? '').trim()) ? 0 : 1
      ).reduce<number>((a, b) => a + b, 0)
    : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#A98C57]/25 pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
            MODE B · LOCAL PASS & PLAY (100% OFFLINE · BLIND ARCHIVE)
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
            {locale === 'th' ? 'ตั้งค่าเกมบนอุปกรณ์เดียว' : 'Local Pass & Play Setup'}
          </h1>
          <p className="mt-2 text-sm text-[#CFC5AB]/80">
            {locale === 'th'
              ? 'ทำงานอิสระแบบออฟไลน์ เลือกแฟ้มลับเองหรือสุ่มแฟ้มปริศนาได้ โดยไม่เปิดเผยแนวเรื่องหรือความจริงก่อนเริ่มเกม'
              : 'Runs 100% offline. Choose a Blind Case File or Random Draw — zero spoilers or hidden truth exposed before play.'}
          </p>
        </div>

        {hasLocalSave && (
          <button
            type="button"
            onClick={onResumeLocalGame}
            className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 font-archive text-xs tracking-wider uppercase"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#C7AB74]" />
            <span>{locale === 'th' ? 'เล่นเกมเดิมที่บันทึกไว้ต่อ' : 'Resume Saved Local Game'}</span>
          </button>
        )}
      </div>

      {formError && (
        <div className="mb-6 flex items-center gap-2 border border-[#942A36] bg-[#211013] px-4 py-3 text-sm text-[#F4C4C9]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Blind Case Selection, Game Pace, Privacy Controls */}
        <div className="space-y-6 lg:col-span-6">
          <div className="dossier-sheet p-6">
            <h2 className="font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              01 // {locale === 'th' ? 'เลือกแฟ้มคดีลับ' : 'BLIND CASE SELECTION'}
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playDocumentTurn();
                  setSelectionMode('RANDOM');
                }}
                className={`cursor-pointer inline-flex items-center justify-center gap-2 border py-2.5 font-archive text-xs uppercase ${
                  selectionMode === 'RANDOM'
                    ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                    : 'border-[#A98C57]/25 bg-[#0F0E12] text-[#8A857C]'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>{locale === 'th' ? 'สุ่มแฟ้มปริศนา' : 'Blind Random'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playDocumentTurn();
                  setSelectionMode('MANUAL');
                }}
                className={`cursor-pointer inline-flex items-center justify-center gap-2 border py-2.5 font-archive text-xs uppercase ${
                  selectionMode === 'MANUAL'
                    ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                    : 'border-[#A98C57]/25 bg-[#0F0E12] text-[#8A857C]'
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>{locale === 'th' ? 'เลือกแฟ้มเอง' : 'Manual Pick'}</span>
              </button>
            </div>

            {selectionMode === 'RANDOM' ? (
              <div className="mt-4 border border-[#8C2733]/60 bg-[#150F12] p-5 text-center">
                <Shuffle className="mx-auto h-8 w-8 text-[#C7AB74]" />
                <p className="mt-2 font-archive text-[11px] tracking-[0.22em] text-[#C7AB74] uppercase">
                  CASE-??? · CLASSIFIED RANDOM DRAW
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]/85">
                  {locale === 'th'
                    ? `ระบบจะสุ่มแฟ้มที่รองรับ ${playerCount} ผู้เล่นเมื่อกดเริ่มเกม โดยไม่มีใครทราบแนวเรื่องหรือสาเหตุล่วงหน้า`
                    : `Automatically draws an eligible case for ${playerCount} players upon start without disclosing classification or truth.`}
                </p>
              </div>
            ) : (
              <>
                <select
                  value={caseId}
                  onChange={(e) => {
                    soundEngine.playDocumentTurn();
                    setCaseId(e.target.value);
                  }}
                  aria-label={locale === 'th' ? 'เลือกแฟ้มคดี' : 'Select Case File'}
                  className="mt-3 w-full border border-[#A98C57]/35 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
                >
                  {PUBLIC_CASE_CATALOG.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} — {t(item.title, locale)} (CLASSIFIED · ~{item.estimatedMinutes}m)
                    </option>
                  ))}
                </select>

                <div className="mt-4 overflow-hidden border border-[#A98C57]/20 bg-[#0E0D11]">
                  <img
                    src={selectedCase.coverArtwork}
                    alt={t(selectedCase.title, locale)}
                    className="h-40 w-full object-cover opacity-80"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-editorial text-xl text-[#E5DEC9]">
                        {t(selectedCase.title, locale)}
                      </p>
                      <span className="border border-[#942A36] bg-[#6E1F28]/80 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
                        CLASSIFIED
                      </span>
                    </div>
                    <p className="mt-1 font-archive text-[11px] text-[#A98C57]">
                      {selectedCase.code} ·{' '}
                      {pickText(UI_TEXT.difficulties[selectedCase.difficulty], locale)} ·{' '}
                      {selectedCase.totalRounds} {locale === 'th' ? 'รอบ' : 'Rounds'} · ~
                      {selectedCase.estimatedMinutes}m
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]/85">
                      {t(selectedCase.atmosphericTeaser, locale)}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Dedicated Section 02: Game Pace (moved cleanly out of Privacy Settings!) */}
          <div className="dossier-sheet space-y-3 p-6">
            <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              <Clock className="h-4 w-4" />
              02 // {locale === 'th' ? 'จังหวะเวลาอภิปรายแนะนำ' : 'RECOMMENDED DISCUSSION PACE'}
            </h2>
            <p className="text-xs text-[#8A857C]">
              {locale === 'th'
                ? 'ใช้กำหนดเวลาแนะนำต่อรอบ (จะหยุดพักอัตโนมัติระหว่างเปิดม่านบังตาส่งเครื่อง)'
                : 'Sets the suggested discussion pace per round (auto-pauses while passing behind the Privacy Curtain).'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { mult: 0.75, th: 'เร็ว (0.75x)', en: 'Brisk (0.75x)' },
                { mult: 1, th: 'มาตรฐาน (1x)', en: 'Standard (1x)' },
                { mult: 1.5, th: 'ยาว (1.5x)', en: 'Extended (1.5x)' },
              ].map((opt) => (
                <button
                  key={opt.mult}
                  type="button"
                  onClick={() => setPaceMultiplier(opt.mult)}
                  className={`cursor-pointer border py-2 font-archive text-xs ${
                    paceMultiplier === opt.mult
                      ? 'border-[#C7AB74] bg-[#6E1F28]/60 text-[#E5DEC9]'
                      : 'border-[#A98C57]/25 bg-[#0F0E12] text-[#8A857C]'
                  }`}
                >
                  {locale === 'th' ? opt.th : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Section 03: Privacy Settings */}
          <div className="dossier-sheet space-y-4 p-6">
            <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              <Shield className="h-4 w-4" />
              03 // {locale === 'th' ? 'ตั้งค่าความเป็นส่วนตัว' : 'PRIVACY & PASS SETTINGS'}
            </h2>

            <div>
              <label className="block font-archive text-xs text-[#8A857C]">
                {locale === 'th'
                  ? `เวลานับถอยหลังก่อนเปิดแฟ้มส่วนตัว (${privacyCountdown} วินาที)`
                  : `Privacy Reveal Countdown (${privacyCountdown}s)`}
              </label>
              <input
                type="range"
                min={0}
                max={5}
                value={privacyCountdown}
                onChange={(e) => setPrivacyCountdown(Number(e.target.value))}
                className="mt-2 w-full accent-[#A98C57]"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between border border-[#A98C57]/20 bg-[#0E0D11] px-3.5 py-2.5 text-sm">
              <span>{locale === 'th' ? 'ม่านความเป็นส่วนตัวสีดำสนิท' : 'Dark Privacy Curtain Screen'}</span>
              <input
                type="checkbox"
                checked={darkPrivacyScreen}
                onChange={(e) => setDarkPrivacyScreen(e.target.checked)}
                className="accent-[#A98C57]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between border border-[#A98C57]/20 bg-[#0E0D11] px-3.5 py-2.5 text-sm">
              <span className="inline-flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-[#A98C57]" />
                {locale === 'th'
                  ? 'บังคับรหัส PIN 4 หลักต่อผู้เล่น (เข้ารหัส SHA-256)'
                  : 'Require 4-Digit Player PIN (SHA-256 Hashed)'}
              </span>
              <input
                type="checkbox"
                checked={requirePin}
                onChange={(e) => {
                  setRequirePin(e.target.checked);
                  setFormError(null);
                }}
                className="accent-[#A98C57]"
              />
            </label>
          </div>
        </div>

        {/* Right: Players 2-8 */}
        <div className="dossier-sheet flex flex-col justify-between p-6 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between border-b border-[#A98C57]/20 pb-3">
              <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
                <Users className="h-4 w-4" />
                04 // {locale === 'th' ? 'จำนวนและชื่อผู้เล่น (2–8 คน)' : 'PLAYERS (2–8)'}
              </h2>
              <button
                type="button"
                onClick={handleFillDefaultNames}
                className="cursor-pointer font-archive text-[11px] text-[#A98C57] underline-offset-4 hover:text-[#E5DEC9] hover:underline"
              >
                {locale === 'th' ? 'เติมชื่ออัตโนมัติ' : 'Auto-fill names'}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setPlayerCount(n);
                    setFormError(null);
                  }}
                  className={`cursor-pointer border py-2 font-archive text-sm transition-colors ${
                    playerCount === n
                      ? 'border-[#C7AB74] bg-[#6E1F28] text-[#E5DEC9]'
                      : 'border-[#A98C57]/25 bg-[#0F0E12] text-[#CFC5AB] hover:border-[#A98C57]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            {playerCount < 8 && (
              <p className="mt-3 text-xs text-[#8A857C]">
                {locale === 'th'
                  ? `ตัวละครที่ไม่ได้รับเลือก (${8 - playerCount} ตัว) จะถูกแปลงเป็นแฟ้มพยาน NPC อัตโนมัติเพื่อให้ทุกเบาะแสครบถ้วน`
                  : `${8 - playerCount} unassigned roles will become NPC Case Files so every critical clue remains solvable.`}
              </p>
            )}

            <div className="mt-5 space-y-2.5">
              {Array.from({ length: playerCount }, (_, idx) => {
                const pinVal = playerPins[idx] ?? '';
                const pinInvalid = requirePin && !/^\d{4}$/.test(pinVal);
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-7 font-archive text-xs text-[#8A857C]">
                      0{idx + 1}
                    </span>
                    <input
                      type="text"
                      maxLength={24}
                      value={playerNames[idx] ?? ''}
                      onChange={(e) => {
                        const next = [...playerNames];
                        next[idx] = e.target.value;
                        setPlayerNames(next);
                        setFormError(null);
                      }}
                      placeholder={
                        locale === 'th'
                          ? `ชื่อผู้เล่นคนที่ ${idx + 1}`
                          : `Player ${idx + 1} Name`
                      }
                      aria-label={
                        locale === 'th'
                          ? `ชื่อผู้เล่นคนที่ ${idx + 1}`
                          : `Player ${idx + 1} Name`
                      }
                      className="flex-1 border border-[#A98C57]/30 bg-[#0B0B0D] px-3 py-2 text-sm text-[#E5DEC9] placeholder:text-[#8A857C]/60 focus:border-[#C7AB74] focus:outline-none"
                    />
                    {requirePin && (
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={pinVal}
                        onChange={(e) => {
                          const next = [...playerPins];
                          next[idx] = e.target.value.replace(/\D/g, '').slice(0, 4);
                          setPlayerPins(next);
                          setFormError(null);
                        }}
                        placeholder="4 หลัก"
                        aria-label={`PIN Player ${idx + 1}`}
                        className={`w-24 border bg-[#0B0B0D] px-2.5 py-2 text-center font-archive text-xs text-[#E5DEC9] focus:outline-none ${
                          pinInvalid
                            ? 'border-[#942A36] focus:border-[#D96B77]'
                            : 'border-[#A98C57]/40 focus:border-[#C7AB74]'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {requirePin && missingPinCount > 0 && (
              <p className="mt-3 text-xs text-[#E58A94]">
                {locale === 'th'
                  ? `ยังเหลือรหัส PIN 4 หลักที่ต้องกรอกอีก ${missingPinCount} คน (ระบบจะไม่เก็บรหัสเป็นข้อความธรรมดา)`
                  : `${missingPinCount} player(s) still need a 4-digit PIN (stored strictly as salted SHA-256 hashes).`}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={starting || (requirePin && missingPinCount > 0)}
            className="veil-btn-primary mt-8 w-full cursor-pointer inline-flex items-center justify-center gap-2.5 py-3.5 font-archive text-xs tracking-[0.22em] uppercase disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Play className="h-4 w-4" />
            <span>
              {starting
                ? locale === 'th'
                  ? 'กำลังเปิดผนึกแฟ้ม...'
                  : 'UNSEALING CASE...'
                : locale === 'th'
                  ? 'เริ่มเกมบนอุปกรณ์นี้'
                  : 'BEGIN PASS & PLAY CASE'}
            </span>
          </button>
        </div>
      </form>

      {/* Overwrite Saved Local Game Confirmation Modal */}
      {showOverwriteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="dossier-sheet w-full max-w-md border-[#8C2733]/75 p-6">
            <div className="flex items-center gap-2 font-archive text-xs tracking-wider text-[#E58A94] uppercase">
              <AlertTriangle className="h-4 w-4" />
              {locale === 'th' ? 'พบเกมที่บันทึกค้างไว้' : 'EXISTING SAVED SESSION'}
            </div>
            <h3 className="mt-3 font-editorial text-2xl text-[#E5DEC9]">
              {locale === 'th'
                ? 'เริ่มเกมใหม่ทับเซฟเดิมหรือไม่?'
                : 'Overwrite Saved Local Game?'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
              {locale === 'th'
                ? 'คุณมีเกม Pass & Play ที่ยังเล่นไม่จบอยู่ในเครื่อง การเริ่มเกมใหม่จะลบความคืบหน้าของเกมเดิมทั้งหมด'
                : 'You have an unfinished Pass & Play session saved on this device. Starting a new game will erase that progress.'}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowOverwriteConfirm(false)}
                className="veil-btn-secondary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
              >
                {locale === 'th' ? 'ยกเลิก' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={onResumeLocalGame}
                className="veil-btn-secondary cursor-pointer px-4 py-2 font-archive text-xs text-[#C7AB74] uppercase"
              >
                {locale === 'th' ? 'เล่นเกมเดิมต่อ' : 'Resume Existing'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const check = validateBeforeStart();
                  if (check.valid && check.players) {
                    void executeStart(check.players);
                  }
                }}
                className="veil-btn-primary cursor-pointer px-4 py-2 font-archive text-xs uppercase"
              >
                {locale === 'th' ? 'ยืนยันทับเซฟเดิม' : 'Overwrite & Start'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

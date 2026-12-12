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
  const [playerNames, setPlayerNames] = useState<string[]>([
    locale === 'th' ? 'ผู้เล่น 1' : 'Player 1',
    locale === 'th' ? 'ผู้เล่น 2' : 'Player 2',
    locale === 'th' ? 'ผู้เล่น 3' : 'Player 3',
    locale === 'th' ? 'ผู้เล่น 4' : 'Player 4',
    locale === 'th' ? 'ผู้เล่น 5' : 'Player 5',
    locale === 'th' ? 'ผู้เล่น 6' : 'Player 6',
    locale === 'th' ? 'ผู้เล่น 7' : 'Player 7',
    locale === 'th' ? 'ผู้เล่น 8' : 'Player 8',
  ]);
  const [playerPins, setPlayerPins] = useState<string[]>(Array(8).fill(''));
  const [requirePin, setRequirePin] = useState(false);
  const [darkPrivacyScreen, setDarkPrivacyScreen] = useState(true);
  const [privacyCountdown, setPrivacyCountdown] = useState(2);
  const [paceMultiplier, setPaceMultiplier] = useState(1);
  const [starting, setStarting] = useState(false);

  const selectedCase =
    PUBLIC_CASE_CATALOG.find((c) => c.id === caseId) ?? PUBLIC_CASE_CATALOG[0]!;

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setStarting(true);
    try {
      soundEngine.playCardOpen();
      const players = Array.from({ length: playerCount }, (_, idx) => ({
        name:
          playerNames[idx]?.trim() ||
          (locale === 'th' ? `ผู้เล่น ${idx + 1}` : `Player ${idx + 1}`),
        pin: requirePin ? playerPins[idx]?.trim() : undefined,
      }));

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
    } finally {
      setStarting(false);
    }
  };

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

      <form onSubmit={handleStart} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Blind Case Selection & Privacy Controls */}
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

          <div className="dossier-sheet space-y-4 p-6">
            <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              <Shield className="h-4 w-4" />
              02 // {locale === 'th' ? 'ตั้งค่าโหมดความเป็นส่วนตัว' : 'PRIVACY & PASS SETTINGS'}
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {[
                { mult: 0.75, th: 'เร็ว (0.75x)', en: 'Brisk' },
                { mult: 1, th: 'มาตรฐาน (1x)', en: 'Standard' },
                { mult: 1.5, th: 'ยาว (1.5x)', en: 'Extended' },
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
                {locale === 'th' ? 'เปิดใช้รหัส PIN ส่วนตัวต่อผู้เล่น (เสริม)' : 'Optional Per-Player 4-Digit PIN'}
              </span>
              <input
                type="checkbox"
                checked={requirePin}
                onChange={(e) => setRequirePin(e.target.checked)}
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
                03 // {locale === 'th' ? 'จำนวนและชื่อผู้เล่น (2–8 คน)' : 'PLAYERS (2–8)'}
              </h2>
              <span className="font-archive text-sm text-[#E5DEC9]">
                {playerCount} {locale === 'th' ? 'คน' : 'Players'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPlayerCount(n)}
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
              {Array.from({ length: playerCount }, (_, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-7 font-archive text-xs text-[#8A857C]">
                    0{idx + 1}
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={playerNames[idx] ?? ''}
                    onChange={(e) => {
                      const next = [...playerNames];
                      next[idx] = e.target.value;
                      setPlayerNames(next);
                    }}
                    placeholder={locale === 'th' ? `ชื่อผู้เล่น ${idx + 1}` : `Player ${idx + 1} Name`}
                    className="flex-1 border border-[#A98C57]/30 bg-[#0B0B0D] px-3 py-2 text-sm text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
                  />
                  {requirePin && (
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={playerPins[idx] ?? ''}
                      onChange={(e) => {
                        const next = [...playerPins];
                        next[idx] = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setPlayerPins(next);
                      }}
                      placeholder="PIN"
                      className="w-20 border border-[#A98C57]/30 bg-[#0B0B0D] px-2.5 py-2 text-center font-archive text-xs text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={starting}
            className="veil-btn-primary mt-8 w-full cursor-pointer inline-flex items-center justify-center gap-2.5 py-3.5 font-archive text-xs tracking-[0.22em] uppercase disabled:opacity-50"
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
    </div>
  );
};

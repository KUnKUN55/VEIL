import React, { useEffect, useState } from 'react';
import type { Locale } from '@veil/game-core/public';
import { Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';
import type { PinVerificationResult } from '../controllers/LocalGameController';

interface PrivacyCurtainModalProps {
  locale: Locale;
  targetPlayerName: string;
  requirePin: boolean;
  darkScreen: boolean;
  countdownSeconds: number;
  initialLockStatus: { attemptsRemaining: number; lockedUntilMs: number | null };
  onVerifyPin: (pin: string) => Promise<PinVerificationResult>;
  onUnlocked: () => void;
  onCancel: () => void;
}

/**
 * Mode B (Local Pass & Play) Privacy Shield:
 * - Verifies salted SHA-256 PIN asynchronously when enabled.
 * - Enforces 3-strike rate-limit with 15-second cooldown timer.
 * - Pauses game discussion timer while open.
 */
export const PrivacyCurtainModal: React.FC<PrivacyCurtainModalProps> = ({
  locale,
  targetPlayerName,
  requirePin,
  darkScreen,
  countdownSeconds,
  initialLockStatus,
  onVerifyPin,
  onUnlocked,
  onCancel,
}) => {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [lockedUntilMs, setLockedUntilMs] = useState<number | null>(
    initialLockStatus.lockedUntilMs
  );
  const [lockSecondsLeft, setLockSecondsLeft] = useState<number>(() =>
    initialLockStatus.lockedUntilMs
      ? Math.max(0, Math.ceil((initialLockStatus.lockedUntilMs - Date.now()) / 1000))
      : 0
  );
  const [remaining, setRemaining] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!lockedUntilMs) {
      setLockSecondsLeft(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockedUntilMs - Date.now()) / 1000));
      setLockSecondsLeft(left);
      if (left <= 0) {
        setLockedUntilMs(null);
        setPinError(null);
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [lockedUntilMs]);

  useEffect(() => {
    if (remaining === null) return;
    if (remaining <= 0) {
      soundEngine.playCardOpen();
      onUnlocked();
      return;
    }
    const timer = window.setTimeout(
      () => setRemaining((r) => (r !== null ? r - 1 : null)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [remaining, onUnlocked]);

  const handleBeginUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSecondsLeft > 0 || checking) return;

    if (requirePin) {
      if (pin.length < 4) {
        setPinError(
          locale === 'th' ? 'กรุณากรอกรหัส PIN 4 หลักให้ครบ' : 'Enter your 4-digit PIN'
        );
        return;
      }
      setChecking(true);
      const res = await onVerifyPin(pin);
      setChecking(false);
      if (!res.ok) {
        setPin('');
        if (res.lockedUntilMs) {
          setLockedUntilMs(res.lockedUntilMs);
          setPinError(
            locale === 'th'
              ? 'กรอกรหัสผิดเกิน 3 ครั้ง กรุณารอสักครู่ก่อนลองใหม่'
              : 'Too many failed attempts. Please wait before retrying.'
          );
        } else {
          setPinError(
            locale === 'th'
              ? `รหัส PIN ไม่ถูกต้อง (ลองได้อีก ${res.attemptsRemaining} ครั้ง)`
              : `Incorrect PIN (${res.attemptsRemaining} attempts remaining)`
          );
        }
        return;
      }
    }

    setPinError(null);
    if (countdownSeconds <= 0) {
      soundEngine.playCardOpen();
      onUnlocked();
    } else {
      setRemaining(countdownSeconds);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-6 ${
        darkScreen ? 'bg-[#050507]' : 'bg-[#0B0B0D]/95 backdrop-blur-md'
      }`}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleBeginUnlock}
        className="dossier-sheet w-full max-w-md border-[#8C2733]/70 p-7 text-center sm:p-8"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-[#A98C57]/40 bg-[#141417]">
          <EyeOff className="h-6 w-6 text-[#C7AB74]" />
        </div>

        <p className="font-archive text-[11px] tracking-[0.26em] text-[#C7AB74] uppercase">
          PRIVACY CURTAIN // PASS DEVICE
        </p>

        <h2 className="mt-3 font-editorial text-3xl text-[#E5DEC9]">
          {locale === 'th'
            ? `ส่งอุปกรณ์ให้ ${targetPlayerName}`
            : `Pass Device to ${targetPlayerName}`}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#CFC5AB]/85">
          {locale === 'th'
            ? 'ข้อมูลส่วนตัวและคะแนนโหวตของผู้เล่นก่อนหน้าถูกซ่อนไว้ทั้งหมดแล้ว โปรดยืนยันว่าไม่มีผู้อื่นมองหน้าจอก่อนเปิดแฟ้มลับ (ตัวจับเวลาหยุดพักชั่วคราว)'
            : 'All previous private data and votes are cleared. Confirm nobody else can see the screen before unsealing (timer paused).'}
        </p>

        {requirePin && remaining === null && (
          <div className="mt-6 text-left">
            <label className="inline-flex items-center gap-1.5 font-archive text-xs text-[#A98C57] uppercase">
              <Lock className="h-3.5 w-3.5" />
              {locale === 'th' ? 'กรอกรหัส PIN ส่วนตัว 4 หลัก' : 'Enter Personal 4-Digit PIN'}
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              disabled={lockSecondsLeft > 0}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError(null);
              }}
              placeholder="••••"
              autoFocus
              className="mt-2 w-full border border-[#A98C57]/40 bg-[#0B0B0D] px-4 py-2.5 text-center font-archive text-lg tracking-[0.5em] text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none disabled:opacity-40"
            />
            {lockSecondsLeft > 0 ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#E58A94]">
                <ShieldAlert className="h-3.5 w-3.5" />
                {locale === 'th'
                  ? `ล็อกชั่วคราวเนื่องจากใส่ผิดเกินกำหนด — ลองใหม่ได้ใน ${lockSecondsLeft} วินาที`
                  : `Temporarily locked — retry in ${lockSecondsLeft}s`}
              </p>
            ) : (
              pinError && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#E58A94]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {pinError}
                </p>
              )
            )}
          </div>
        )}

        {remaining !== null ? (
          <div className="mt-7 border border-[#C7AB74]/40 bg-[#141417] py-5">
            <p className="font-archive text-xs tracking-widest text-[#8A857C] uppercase">
              {locale === 'th' ? 'กำลังเปิดผนึกแฟ้มลับใน' : 'UNSEALING DOSSIER IN'}
            </p>
            <p className="mt-2 font-editorial text-5xl text-[#C7AB74]">{remaining}</p>
          </div>
        ) : (
          <div className="mt-7 flex flex-col gap-3">
            <button
              type="submit"
              disabled={lockSecondsLeft > 0 || checking}
              className="veil-btn-primary w-full cursor-pointer inline-flex items-center justify-center gap-2 py-3.5 font-archive text-xs tracking-[0.22em] uppercase disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Eye className="h-4 w-4" />
              <span>
                {locale === 'th'
                  ? `ฉันคือ ${targetPlayerName} — เปิดแฟ้มลับ`
                  : `I AM ${targetPlayerName} — VIEW PRIVATE DOSSIER`}
              </span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="veil-btn-secondary w-full cursor-pointer py-2.5 font-archive text-xs tracking-wider uppercase"
            >
              {locale === 'th' ? 'กลับสู่หน้าจอสาธารณะ' : 'Return to Public Table'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

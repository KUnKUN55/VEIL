import React, { useEffect, useState } from 'react';
import type { Locale } from '@veil/game-core/public';
import { Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';

interface PrivacyCurtainModalProps {
  locale: Locale;
  targetPlayerName: string;
  requirePin: boolean;
  darkScreen: boolean;
  countdownSeconds: number;
  onVerifyPin: (pin: string) => boolean;
  onUnlocked: () => void;
  onCancel: () => void;
}

/**
 * Mode B (Local Pass & Play) Privacy Shield:
 * Strictly blocks all private player data until the receiving player confirms ownership,
 * passes optional PIN verification, and completes the anti-peek countdown.
 */
export const PrivacyCurtainModal: React.FC<PrivacyCurtainModalProps> = ({
  locale,
  targetPlayerName,
  requirePin,
  darkScreen,
  countdownSeconds,
  onVerifyPin,
  onUnlocked,
  onCancel,
}) => {
  const [pin, setPin] = useState('');
  const [pinErr, setPinErr] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (remaining === null) return;
    if (remaining <= 0) {
      soundEngine.playCardOpen();
      onUnlocked();
      return;
    }
    const timer = window.setTimeout(() => setRemaining((r) => (r !== null ? r - 1 : null)), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, onUnlocked]);

  const handleBeginUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (requirePin && !onVerifyPin(pin)) {
      setPinErr(true);
      return;
    }
    setPinErr(false);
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
        className="dossier-sheet w-full max-w-md border-[#8C2733]/70 p-8 text-center"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-[#A98C57]/40 bg-[#141417]">
          <EyeOff className="h-6 w-6 text-[#C7AB74]" />
        </div>

        <p className="font-archive text-[11px] tracking-[0.26em] text-[#C7AB74] uppercase">
          PRIVACY CURTAIN // PASS DEVICE
        </p>

        <h2 className="mt-3 font-editorial text-3xl text-[#E5DEC9]">
          {locale === 'th' ? `ส่งอุปกรณ์ให้ ${targetPlayerName}` : `Pass Device to ${targetPlayerName}`}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#CFC5AB]/85">
          {locale === 'th'
            ? 'ข้อมูลส่วนตัวของผู้เล่นก่อนหน้าถูกซ่อนไว้ทั้งหมดแล้ว โปรดยืนยันว่าไม่มีผู้อื่นมองหน้าจอก่อนเปิดแฟ้มลับ'
            : 'All previous private data has been cleared. Confirm nobody else can see the screen before unsealing your dossier.'}
        </p>

        {requirePin && remaining === null && (
          <div className="mt-6 text-left">
            <label className="inline-flex items-center gap-1.5 font-archive text-xs text-[#A98C57] uppercase">
              <Lock className="h-3.5 w-3.5" />
              {locale === 'th' ? 'กรอกรหัส PIN ส่วนตัว' : 'Enter Personal PIN'}
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinErr(false);
              }}
              placeholder="••••"
              autoFocus
              className="mt-2 w-full border border-[#A98C57]/40 bg-[#0B0B0D] px-4 py-2.5 text-center font-archive text-lg tracking-[0.5em] text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
            />
            {pinErr && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#E58A94]">
                <ShieldAlert className="h-3.5 w-3.5" />
                {locale === 'th' ? 'รหัส PIN ไม่ถูกต้อง' : 'Incorrect PIN'}
              </p>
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
              className="veil-btn-primary w-full cursor-pointer inline-flex items-center justify-center gap-2 py-3.5 font-archive text-xs tracking-[0.22em] uppercase"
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

import React from 'react';
import type { Locale } from '@veil/game-core/public';
import { Volume2, Globe, Sparkles, Trash2 } from 'lucide-react';
import type { AudioSettings } from '../audio/SoundEngine';

interface SettingsViewProps {
  locale: Locale;
  onChangeLocale: (l: Locale) => void;
  audio: AudioSettings;
  onUpdateAudio: (patch: Partial<AudioSettings>) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onClearLocalData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  locale,
  onChangeLocale,
  audio,
  onUpdateAudio,
  reducedMotion,
  onToggleReducedMotion,
  onClearLocalData,
}) => {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 border-b border-[#A98C57]/25 pb-6">
        <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
          PREFERENCES // AUDIO, LANGUAGE & ACCESSIBILITY
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[#E5DEC9]">
          {locale === 'th' ? 'ตั้งค่าเกม' : 'Game Settings'}
        </h1>
      </div>

      <div className="space-y-6">
        {/* Audio Section */}
        <section className="dossier-sheet p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
              <Volume2 className="h-4 w-4" />
              {locale === 'th' ? 'ระบบเสียงและบรรยากาศ (Web Audio)' : 'AUDIO & ATMOSPHERE'}
            </h2>
            <button
              type="button"
              onClick={() =>
                onUpdateAudio({
                  enabled: !audio.enabled || audio.muted,
                  muted: audio.enabled ? !audio.muted : false,
                })
              }
              className="veil-btn-secondary cursor-pointer px-3 py-1 font-archive text-xs uppercase"
            >
              {audio.enabled && !audio.muted
                ? locale === 'th'
                  ? 'ปิดเสียง'
                  : 'Mute'
                : locale === 'th'
                  ? 'เปิดเสียงบรรยากาศ'
                  : 'Enable Sound'}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between font-archive text-xs text-[#CFC5AB]">
                <span>{locale === 'th' ? 'ระดับเสียงหลัก (Master)' : 'Master Volume'}</span>
                <span>{Math.round(audio.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audio.masterVolume * 100)}
                onChange={(e) =>
                  onUpdateAudio({ masterVolume: Number(e.target.value) / 100 })
                }
                className="mt-1.5 w-full accent-[#A98C57]"
              />
            </div>

            <div>
              <div className="flex justify-between font-archive text-xs text-[#CFC5AB]">
                <span>{locale === 'th' ? 'เสียงดนตรีและบรรยากาศ (Ambient & Music)' : 'Ambient & Music'}</span>
                <span>{Math.round(audio.ambientVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audio.ambientVolume * 100)}
                onChange={(e) =>
                  onUpdateAudio({ ambientVolume: Number(e.target.value) / 100 })
                }
                className="mt-1.5 w-full accent-[#A98C57]"
              />
            </div>

            <div>
              <div className="flex justify-between font-archive text-xs text-[#CFC5AB]">
                <span>{locale === 'th' ? 'เสียงเอฟเฟกต์การ์ดและเอกสาร (UI SFX)' : 'UI Sound Effects'}</span>
                <span>{Math.round(audio.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audio.sfxVolume * 100)}
                onChange={(e) =>
                  onUpdateAudio({ sfxVolume: Number(e.target.value) / 100 })
                }
                className="mt-1.5 w-full accent-[#A98C57]"
              />
            </div>
          </div>
        </section>

        {/* Language Section */}
        <section className="dossier-sheet p-6">
          <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
            <Globe className="h-4 w-4" />
            {locale === 'th' ? 'ภาษาหลักของเกม (Localization)' : 'LANGUAGE'}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeLocale('th')}
              className={`cursor-pointer border py-3 text-sm ${
                locale === 'th'
                  ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                  : 'border-[#A98C57]/25 bg-[#0E0D11] text-[#8A857C]'
              }`}
            >
              ภาษาไทย (Primary)
            </button>
            <button
              type="button"
              onClick={() => onChangeLocale('en')}
              className={`cursor-pointer border py-3 text-sm ${
                locale === 'en'
                  ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                  : 'border-[#A98C57]/25 bg-[#0E0D11] text-[#8A857C]'
              }`}
            >
              English (Secondary)
            </button>
          </div>
        </section>

        {/* Accessibility & Local Storage */}
        <section className="dossier-sheet p-6 space-y-4">
          <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74] uppercase">
            <Sparkles className="h-4 w-4" />
            {locale === 'th' ? 'การเข้าถึงและข้อมูลบนเครื่อง' : 'ACCESSIBILITY & LOCAL DATA'}
          </h2>

          <label className="flex cursor-pointer items-center justify-between border border-[#A98C57]/20 bg-[#0E0D11] p-4 text-sm">
            <div>
              <span className="block text-[#E5DEC9]">
                {locale === 'th' ? 'โหมดลดการเคลื่อนไหว (Reduced Motion)' : 'Reduced Motion Mode'}
              </span>
              <span className="text-xs text-[#8A857C]">
                {locale === 'th'
                  ? 'ปิดแอนิเมชันเคลื่อนไหวทั้งหมดเพื่อความสบายตา'
                  : 'Disables cinema background drift and UI transitions.'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={onToggleReducedMotion}
              className="accent-[#A98C57]"
            />
          </label>

          <div className="flex items-center justify-between border border-[#8C2733]/40 bg-[#1B1012] p-4">
            <div className="text-xs text-[#CFC5AB]">
              <span className="block font-medium text-[#E5DEC9]">
                {locale === 'th' ? 'ล้างข้อมูลเซสชัน Local Pass & Play' : 'Clear Local Pass & Play Session'}
              </span>
              <span className="text-[#8A857C]">
                {locale === 'th'
                  ? 'ลบความคืบหน้าเกมบนเครื่องเดียวที่บันทึกใน IndexedDB / localStorage'
                  : 'Removes saved local offline session progress from this browser.'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearLocalData}
              className="cursor-pointer inline-flex items-center gap-1.5 border border-[#942A36] px-3 py-2 font-archive text-xs text-[#F4C4C9] hover:bg-[#6E1F28]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{locale === 'th' ? 'ล้างข้อมูล' : 'Clear'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

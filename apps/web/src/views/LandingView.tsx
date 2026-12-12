import React from 'react';
import {
  BUILTIN_SCENARIOS,
  t,
  type Locale,
} from '@veil/game-core';
import {
  ArrowRight,
  Users,
  Wifi,
  Smartphone,
  ShieldCheck,
  Clock,
  EyeOff,
} from 'lucide-react';
import { VeilLogo } from '../components/VeilLogo';
import { UI_TEXT, pickText } from '../i18n/translations';
import type { AppRoute } from '../components/TopNav';

interface LandingViewProps {
  locale: Locale;
  onNavigate: (r: AppRoute) => void;
  onSelectScenario: (scenarioId: string, mode: 'ONLINE' | 'LOCAL') => void;
}

const PILLARS = [
  {
    code: '01',
    th: 'ความจริงไม่เคยชัดเจนตั้งแต่แรกเห็น',
    en: 'Truth is never obvious at first glance.',
  },
  {
    code: '02',
    th: 'ความทรงจำอาจบิดเบือน — และทุกความขัดแย้งมีคำอธิบาย',
    en: 'Memory is unreliable — and every discrepancy has a cause.',
  },
  {
    code: '03',
    th: 'ความลับไม่เท่ากับความผิด',
    en: 'A secret does not always mean guilt.',
  },
  {
    code: '04',
    th: 'ไม่ใช่ทุกเรื่องราวที่ต้องมีฆาตกร',
    en: 'Not every mystery needs a killer.',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  locale,
  onNavigate,
  onSelectScenario,
}) => {
  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#E5DEC9]">
      {/* HERO SECTION */}
      <section className="relative flex min-h-[88vh] items-center overflow-hidden border-b border-[#A98C57]/25">
        <div className="absolute inset-0">
          <img
            src="/artwork/hero-hallway.jpg"
            alt="Dim antique heritage hallway with warm light behind a half-open door"
            className="animate-cinema-drift h-full w-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D] via-[#0B0B0D]/80 to-[#0B0B0D]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-[#0B0B0D]/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 border border-[#A98C57]/35 bg-[#0B0B0D]/75 px-3 py-1 font-archive text-[11px] tracking-[0.22em] text-[#C7AB74] uppercase">
              <span>ARCHIVE EDITION</span>
              <span className="text-[#8A857C]">·</span>
              <span>{pickText(UI_TEXT.hero.playersBadge, locale)}</span>
            </p>

            <VeilLogo variant="full" className="mb-8" />

            <h1 className="font-editorial text-3xl font-medium leading-tight tracking-wide text-[#E5DEC9] sm:text-5xl">
              {pickText(UI_TEXT.hero.line1, locale)}
              <span className="mt-1 block text-[#C7AB74] italic">
                {pickText(UI_TEXT.hero.line2, locale)}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#CFC5AB] sm:text-lg">
              {pickText(UI_TEXT.brand.subTagline, locale)}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('MENU')}
                className="veil-btn-primary cursor-pointer inline-flex items-center gap-3 px-7 py-3.5 font-archive text-xs font-medium tracking-[0.24em] uppercase"
              >
                <span>{pickText(UI_TEXT.hero.enterVeil, locale)}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('SCENARIOS')}
                className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2.5 px-6 py-3.5 font-archive text-xs tracking-[0.2em] uppercase"
              >
                <span>{pickText(UI_TEXT.hero.discoverStories, locale)}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CORE PHILOSOPHY STRIP */}
      <section className="border-b border-[#A98C57]/20 bg-[#111014]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#A98C57]/15 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
          {PILLARS.map((item) => (
            <div key={item.code} className="p-6 sm:p-8">
              <span className="font-archive text-xs tracking-[0.25em] text-[#A98C57]">
                AXIOM // {item.code}
              </span>
              <p className="mt-3 font-editorial text-lg leading-snug text-[#E5DEC9]">
                {locale === 'th' ? item.th : item.en}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* DUAL PLAY MODES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#A98C57]/20 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
              {locale === 'th' ? 'ระบบการเล่นสองรูปแบบที่แยกจากกันอย่างชัดเจน' : 'TWO DISTINCT MULTIPLAYER ARCHITECTURES'}
            </p>
            <h2 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
              {locale === 'th' ? 'เลือกวิธีเปิดม่านความจริง' : 'Choose How You Enter the Silence'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="dossier-sheet flex flex-col justify-between p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74]">
                  <Wifi className="h-4 w-4" />
                  MODE A · REAL-TIME
                </span>
                <span className="font-archive text-[11px] text-[#8A857C]">
                  DURABLE OBJECTS
                </span>
              </div>
              <h3 className="mt-4 font-editorial text-2xl text-[#E5DEC9]">
                {pickText(UI_TEXT.modes.onlineTitle, locale)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#CFC5AB]">
                {pickText(UI_TEXT.modes.onlineDesc, locale)}
              </p>
              <ul className="mt-5 space-y-2 text-xs text-[#8A857C]">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#A98C57]" />
                  {locale === 'th'
                    ? 'ไม่มี Database ถาวร — ห้องหมดอายุและลบสถานะชั่วคราวอัตโนมัติ'
                    : 'Zero permanent database — ephemeral room state auto-purges on expiry'}
                </li>
                <li className="flex items-center gap-2">
                  <EyeOff className="h-3.5 w-3.5 text-[#A98C57]" />
                  {locale === 'th'
                    ? 'ข้อมูลลับและความจริงถูกคัดกรองแยกเฉพาะผู้เล่นบนเซิร์ฟเวอร์'
                    : 'Private memories & Truth are strictly isolated per player on the server'}
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ONLINE_LOBBY')}
              className="veil-btn-primary mt-8 cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 font-archive text-xs tracking-[0.2em] uppercase"
            >
              <span>{locale === 'th' ? 'เข้าสู่ห้องออนไลน์' : 'OPEN ONLINE LOBBY'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="dossier-sheet flex flex-col justify-between p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.2em] text-[#C7AB74]">
                  <Smartphone className="h-4 w-4" />
                  MODE B · OFFLINE-READY
                </span>
                <span className="font-archive text-[11px] text-[#8A857C]">
                  PRIVACY SHIELD
                </span>
              </div>
              <h3 className="mt-4 font-editorial text-2xl text-[#E5DEC9]">
                {pickText(UI_TEXT.modes.localTitle, locale)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#CFC5AB]">
                {pickText(UI_TEXT.modes.localDesc, locale)}
              </p>
              <ul className="mt-5 space-y-2 text-xs text-[#8A857C]">
                <li className="flex items-center gap-2">
                  <EyeOff className="h-3.5 w-3.5 text-[#A98C57]" />
                  {locale === 'th'
                    ? 'หน้าจอม่านความเป็นส่วนตัว + นับถอยหลัง + รหัส PIN เสริมต่อผู้เล่น'
                    : 'Dark Privacy Curtain + countdown + optional 4-digit player PIN'}
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#A98C57]" />
                  {locale === 'th'
                    ? 'บันทึกเกมลงเครื่องอัตโนมัติ ไม่เรียกเซิร์ฟเวอร์ เล่นได้แม้ไม่มีอินเทอร์เน็ต'
                    : 'Saves locally via IndexedDB/localStorage — plays completely offline'}
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('LOCAL_SETUP')}
              className="veil-btn-secondary mt-8 cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 font-archive text-xs tracking-[0.2em] uppercase"
            >
              <span>{locale === 'th' ? 'ตั้งค่าเกมบนเครื่องเดียว' : 'START LOCAL PASS & PLAY'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SCENARIO ARCHIVE SHOWCASE */}
      <section className="border-t border-[#A98C57]/20 bg-[#0E0E11] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
                {locale === 'th' ? 'คลังแฟ้มคดีเริ่มต้น 5 เรื่อง' : 'LAUNCH CASE ARCHIVE — 5 COMPLETE SCENARIOS'}
              </p>
              <h2 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
                {locale === 'th' ? 'ห้าความจริง ห้าความเงียบ' : 'Five Cases. Five Kinds of Silence.'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('SCENARIOS')}
              className="cursor-pointer font-archive text-xs tracking-[0.2em] text-[#C7AB74] underline-offset-4 hover:underline uppercase"
            >
              {locale === 'th' ? 'ดูคลังคดีทั้งหมด →' : 'VIEW FULL ARCHIVE →'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {BUILTIN_SCENARIOS.map((sc) => (
              <article
                key={sc.id}
                className="dossier-sheet group flex flex-col overflow-hidden"
              >
                <div className="relative h-48 overflow-hidden border-b border-[#A98C57]/20">
                  <img
                    src={sc.coverArtwork}
                    alt={t(sc.title, locale)}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121115] via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="border border-[#A98C57]/50 bg-[#0B0B0D]/85 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#C7AB74]">
                      {sc.code}
                    </span>
                    <span className="border border-[#E5DEC9]/20 bg-[#0B0B0D]/80 px-2 py-0.5 font-archive text-[10px] text-[#CFC5AB]">
                      {pickText(UI_TEXT.categories[sc.category], locale)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-editorial text-xl font-medium text-[#E5DEC9]">
                    {t(sc.title, locale)}
                  </h3>
                  <p className="mt-1 font-archive text-[11px] text-[#A98C57]">
                    {pickText(UI_TEXT.coopModes[sc.coopMode], locale)} · {sc.totalRounds}{' '}
                    {locale === 'th' ? 'รอบ' : 'Rounds'} · {sc.cards.length}{' '}
                    {locale === 'th' ? 'การ์ด' : 'Cards'}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#CFC5AB]/85">
                    {t(sc.shortDescription, locale)}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-[#A98C57]/15 pt-4">
                    <span className="inline-flex items-center gap-3 font-archive text-xs text-[#8A857C]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {sc.minPlayers}–{sc.maxPlayers}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {sc.estimatedMinutes}m
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectScenario(sc.id, 'LOCAL')}
                        className="cursor-pointer border border-[#A98C57]/35 px-2.5 py-1 font-archive text-[11px] text-[#CFC5AB] hover:border-[#C7AB74] hover:text-[#E5DEC9]"
                      >
                        {locale === 'th' ? 'เล่นเครื่องเดียว' : 'Local'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectScenario(sc.id, 'ONLINE')}
                        className="cursor-pointer border border-[#8C2733] bg-[#6E1F28]/70 px-2.5 py-1 font-archive text-[11px] text-[#E5DEC9] hover:bg-[#842631]"
                      >
                        {locale === 'th' ? 'ออนไลน์' : 'Online'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#A98C57]/20 bg-[#08080A] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <VeilLogo variant="compact" />
          <p className="font-archive text-xs text-[#8A857C]">
            VEIL — THE TRUTH BEHIND THE SILENCE · "Everyone remembers something. Nobody remembers everything."
          </p>
        </div>
      </footer>
    </div>
  );
};

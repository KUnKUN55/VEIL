import React from 'react';
import type { Locale } from '@veil/game-core/public';
import {
  Wifi,
  Smartphone,
  FolderOpen,
  BookOpen,
  Settings,
  Award,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { VeilLogo } from '../components/VeilLogo';
import type { AppRoute } from '../components/TopNav';
import { routeToPath, onSpaLinkClick } from '../routing';

interface MainMenuViewProps {
  locale: Locale;
  hasLocalSave: boolean;
  hasOnlineSession: boolean;
  onNavigate: (r: AppRoute) => void;
  onResumeLocal: () => void;
  onResumeOnline: () => void;
}

export const MainMenuView: React.FC<MainMenuViewProps> = ({
  locale,
  hasLocalSave,
  hasOnlineSession,
  onNavigate,
  onResumeLocal,
  onResumeOnline,
}) => {
  const items: {
    route: AppRoute;
    code: string;
    icon: React.ReactNode;
    title: { th: string; en: string };
    desc: { th: string; en: string };
    highlight?: boolean;
  }[] = [
    {
      route: 'ONLINE_LOBBY',
      code: '01',
      icon: <Wifi className="h-5 w-5 text-[#C7AB74]" />,
      title: { th: 'เล่นออนไลน์ (Online Multiplayer)', en: 'Play Online Multiplayer' },
      desc: {
        th: 'สร้างห้องด้วยรหัสเชิญ 6 ตัวอักษร หรือเข้าร่วมห้องเพื่อนแบบ Real-time รองรับ 2–8 ผู้เล่น',
        en: 'Create a 6-character room or join via invite link. Real-time 2–8 player play with strict privacy.',
      },
      highlight: true,
    },
    {
      route: 'LOCAL_SETUP',
      code: '02',
      icon: <Smartphone className="h-5 w-5 text-[#C7AB74]" />,
      title: { th: 'เล่นบนเครื่องเดียว (Local Pass & Play)', en: 'Local Pass & Play' },
      desc: {
        th: 'ส่งต่ออุปกรณ์รอบวงพร้อมม่านความเป็นส่วนตัวและรหัส PIN เล่นได้โดยไม่ต้องใช้อินเทอร์เน็ต',
        en: 'Single-device tabletop play with Privacy Curtain, PIN locks, and full offline persistence.',
      },
    },
    {
      route: 'SCENARIOS',
      code: '03',
      icon: <FolderOpen className="h-5 w-5 text-[#A98C57]" />,
      title: { th: 'คลังแฟ้มคดี (Scenario Library)', en: 'Scenario Library' },
      desc: {
        th: 'สำรวจแฟ้มคดีลับทั้ง 5 เรื่อง กรองตามความยาก ระยะเวลา และจำนวนผู้เล่น หรือนำเข้าไฟล์ JSON',
        en: 'Browse all 5 sealed cases, filter by difficulty/duration/player count, or import custom Scenario JSON packs.',
      },
    },
    {
      route: 'HOW_TO_PLAY',
      code: '04',
      icon: <BookOpen className="h-5 w-5 text-[#A98C57]" />,
      title: { th: 'คู่มือกติกาและโครงสร้าง 6 เฟส', en: 'How to Play' },
      desc: {
        th: 'ทำความเข้าใจระบบความทรงจำ หลักฐาน การโหวต ระบบไม่คัดคนออก และ THE TRUTH FILE',
        en: 'Learn the 6-phase loop, Memory Reconciliation, Investigation Board, No-Elimination rules, and Truth File.',
      },
    },
    {
      route: 'SETTINGS',
      code: '05',
      icon: <Settings className="h-5 w-5 text-[#A98C57]" />,
      title: { th: 'ตั้งค่าเสียง ภาษา และการเข้าถึง', en: 'Game Settings' },
      desc: {
        th: 'ปรับระดับเสียงบรรยากาศ เสียงเอฟเฟกต์ ภาษาไทย/อังกฤษ และโหมดลดการเคลื่อนไหว',
        en: 'Adjust Master, Ambient, and SFX audio levels, localization, privacy defaults, and Reduced Motion.',
      },
    },
    {
      route: 'CREDITS',
      code: '06',
      icon: <Award className="h-5 w-5 text-[#A98C57]" />,
      title: { th: 'เครดิตและสถาปัตยกรรม', en: 'Credits & Architecture' },
      desc: {
        th: 'แนวคิดเบื้องหลัง VEIL ระบบ Truth Engine และโครงสร้างซอฟต์แวร์แบบไร้ Database ถาวร',
        en: 'Philosophy behind VEIL, Truth Engine design, and ephemeral Durable Objects architecture.',
      },
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-10 border-b border-[#A98C57]/25 pb-8">
        <VeilLogo variant="full" />
        <p className="mt-4 font-archive text-xs tracking-[0.2em] text-[#8A857C] uppercase">
          {locale === 'th' ? 'สารบัญหลัก · เลือกโหมดเพื่อเริ่มต้นการสืบสวน' : 'ARCHIVE INDEX · SELECT AN ENTRY POINT'}
        </p>

        {(hasLocalSave || hasOnlineSession) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {hasOnlineSession && (
              <button
                type="button"
                onClick={onResumeOnline}
                className="veil-btn-primary cursor-pointer inline-flex items-center gap-2 px-4 py-2 font-archive text-xs tracking-wider uppercase"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {locale === 'th' ? 'กลับเข้าห้องออนไลน์ล่าสุด' : 'Reconnect Last Online Room'}
              </button>
            )}
            {hasLocalSave && (
              <button
                type="button"
                onClick={onResumeLocal}
                className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-2 font-archive text-xs tracking-wider uppercase"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {locale === 'th' ? 'เล่นเกมบนเครื่องเดียวต่อจากเดิม' : 'Resume Saved Local Game'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <a
            key={item.route}
            href={routeToPath(item.route)}
            onClick={(e) => onSpaLinkClick(e, item.route, onNavigate)}
            className={`dossier-sheet group cursor-pointer flex items-start justify-between gap-4 p-6 text-left transition-all hover:border-[#C7AB74]/70 ${
              item.highlight ? 'border-[#8C2733]/70 bg-[#191417]' : ''
            }`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span className="font-archive text-xs tracking-widest text-[#8A857C]">
                  {item.code}
                </span>
                {item.icon}
              </div>
              <h2 className="mt-3 font-editorial text-xl text-[#E5DEC9] group-hover:text-[#C7AB74]">
                {locale === 'th' ? item.title.th : item.title.en}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]/80">
                {locale === 'th' ? item.desc.th : item.desc.en}
              </p>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#8A857C] transition-transform group-hover:translate-x-1 group-hover:text-[#C7AB74]" />
          </a>
        ))}
      </div>
    </div>
  );
};

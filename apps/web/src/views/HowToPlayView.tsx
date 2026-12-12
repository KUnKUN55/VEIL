import React from 'react';
import type { Locale } from '@veil/game-core/public';
import { UI_TEXT, pickText } from '../i18n/translations';
import type { AppRoute } from '../components/TopNav';
import { routeToPath, onSpaLinkClick } from '../routing';

interface HowToPlayViewProps {
  locale: Locale;
  onNavigate: (r: AppRoute) => void;
}

export const HowToPlayView: React.FC<HowToPlayViewProps> = ({
  locale,
  onNavigate,
}) => {
  const phases = [
    {
      num: '01',
      title: pickText(UI_TEXT.phases.INCIDENT, locale),
      th: 'ระบบเปิดเผยเหตุการณ์สาธารณะ วิกฤตการณ์ หรือสิ่งผิดปกติประจำรอบให้ทุกคนอ่านร่วมกัน',
      en: 'Public Event, Anomaly, or Crisis cards are placed on the table for everyone to read.',
    },
    {
      num: '02',
      title: pickText(UI_TEXT.phases.REVELATION, locale),
      th: 'ผู้เล่นแต่ละคนได้รับข้อมูลความทรงจำหรือข้อความส่วนตัวของตนเองเท่านั้น (โหมดออนไลน์แยกผ่าน WebSocket โหมดเครื่องเดียวผ่านม่านความเป็นส่วนตัว)',
      en: 'Private Memory, Message, and Secret Leads are delivered strictly to their owners (isolated over WebSocket online, or via the Privacy Curtain locally).',
    },
    {
      num: '03',
      title: pickText(UI_TEXT.phases.INVESTIGATION, locale),
      th: 'พูดคุย ตั้งคำถาม โต้แย้ง ส่งข้อความลับหรือข้อความนิรนาม ปักหมุดหลักฐานบนกระดานเวลา และเชื่อมโยงหลักฐาน 2 ชิ้นเพื่อยืนยันความจริง',
      en: 'Discuss freely, send private or anonymous notes, pin clues onto the Shared Timeline, and test Evidence connections on the Board.',
    },
    {
      num: '04',
      title: pickText(UI_TEXT.phases.ACTION, locale),
      th: 'ผู้เล่นแต่ละคนเลือกการกระทำที่มีผลจริงต่อคดี เช่น สืบค้นเบาะแส เปิดเผยความลับ เชื่อมโยงหลักฐาน ซักถาม สังเกตการณ์ หรือปกป้องเพื่อน',
      en: 'Commit a real mechanical action: Investigate Leads, Follow Leads, Reveal Secrets, Connect Evidence, Question, Observe, or Protect.',
    },
    {
      num: '05',
      title: pickText(UI_TEXT.phases.VOTING, locale),
      th: 'ลงคะแนนตัดสินตามบริบทของเรื่อง (ไม่จำเป็นต้องโหวตหาฆาตกรทุกครั้ง — อาจเป็นการโหวตความจริง การตัดสินใจ ความร่วมมือ หรือความมั่นใจ)',
      en: 'Vote on Accusation, Truth, Decision, Cooperation, Confidence, or Scenario-Specific resolutions (with Abstain & tie handling).',
    },
    {
      num: '06',
      title: pickText(UI_TEXT.phases.CONSEQUENCE, locale),
      th: 'ประมวลผลโหวตและการกระทำทั้งหมด บันทึกผลลัพธ์ลงแฟ้มคดี และก้าวสู่รอบถัดไปจนกว่าจะเปิดผนึก THE TRUTH FILE',
      en: 'Actions and ballots resolve into narrative consequences before entering the next round or unsealing THE TRUTH FILE.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10 border-b border-[#A98C57]/25 pb-6">
        <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
          FIELD MANUAL // CORE RULES
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[#E5DEC9]">
          {locale === 'th' ? 'คู่มือการสืบสวน VEIL' : 'How to Play VEIL'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#CFC5AB]">
          {locale === 'th'
            ? 'VEIL ไม่ใช่เกมชี้ตัวหมาป่าทั่วไป — ทุกคดีมี "ความจริงเบื้องหลัง" (THE TRUTH) ที่ชัดเจน แต่ผู้เล่นแต่ละคนได้รับความทรงจำที่ไม่ครบหรือคลาดเคลื่อน และไม่ใช่ทุกเรื่องที่จะมีฆาตกร'
            : 'VEIL is not a reskinned Werewolf game — every case rests on an objective Truth Engine while players hold incomplete or distorted memories, and not every mystery has a killer.'}
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
          {locale === 'th' ? 'โครงสร้าง 6 เฟสในแต่ละรอบ (3–5 รอบต่อคดี)' : 'THE 6-PHASE ROUND STRUCTURE'}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {phases.map((p) => (
            <div key={p.num} className="dossier-sheet p-5">
              <span className="font-archive text-xs tracking-widest text-[#A98C57]">
                PHASE {p.num}
              </span>
              <h3 className="mt-1 font-editorial text-xl text-[#E5DEC9]">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]/85">
                {locale === 'th' ? p.th : p.en}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="dossier-sheet p-5">
          <h3 className="font-editorial text-xl text-[#C7AB74]">
            {locale === 'th' ? 'ไม่มีการคัดผู้เล่นออก' : 'No Player Elimination'}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
            {locale === 'th'
              ? 'หากตัวละครถูกแยกตัวหรือได้รับผลกระทบจากวิกฤตการณ์ ผู้เล่นจะเปลี่ยนเป็นบทบาทหลังเหตุการณ์ (Witness / Observer / Memory Contributor / Message Sender) และร่วมเล่นต่อได้จนจบเกม'
              : 'Sidelined characters transition into active Post-Incident Roles (Witness, Observer, Memory Contributor, Message Sender) so nobody sits out.'}
          </p>
        </div>

        <div className="dossier-sheet p-5">
          <h3 className="font-editorial text-xl text-[#C7AB74]">
            {locale === 'th' ? 'ระบบฆาตกรที่ไม่รู้ตัว' : 'Unconscious Killer'}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
            {locale === 'th'
              ? 'ในบางแฟ้มคดี ผู้ก่อเหตุตัวจริงอาจไม่ทราบว่าตนเองลงมือเนื่องจากภาวะขาดหายของความทรงจำ จงสืบสวนอย่างเป็นธรรมชาติและค้นหากลไกเบื้องหลังแทนการเดาสุ่ม'
              : 'In select cases, the real perpetrator genuinely has no memory of the act. Investigate honestly and prove the underlying mechanism.'}
          </p>
        </div>

        <div className="dossier-sheet p-5">
          <h3 className="font-editorial text-xl text-[#C7AB74]">
            {locale === 'th' ? 'ปรับสมดุลอัตโนมัติ 2–8 คน' : 'Dynamic 2–8 Scaling'}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
            {locale === 'th'
              ? 'เมื่อเล่นน้อยกว่า 8 คน บทบาทที่เหลือจะถูกแปลงเป็นแฟ้มพยาน NPC พร้อมเบาะแสสำคัญบนโต๊ะ ทำให้ทุกคดีสามารถไขความจริงได้ครบ 100% ตั้งแต่ 2 คนขึ้นไป'
              : 'With fewer than 8 players, remaining roles convert cleanly into NPC Case Files so critical evidence is never orphaned.'}
          </p>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href={routeToPath('LOCAL_SETUP')}
          onClick={(e) => onSpaLinkClick(e, 'LOCAL_SETUP', onNavigate)}
          className="veil-btn-secondary cursor-pointer px-6 py-3 font-archive text-xs tracking-[0.2em] uppercase"
        >
          {locale === 'th' ? 'ลองเล่นบนเครื่องเดียวทันที' : 'Try Local Pass & Play'}
        </a>
        <a
          href={routeToPath('ONLINE_LOBBY')}
          onClick={(e) => onSpaLinkClick(e, 'ONLINE_LOBBY', onNavigate)}
          className="veil-btn-primary cursor-pointer px-6 py-3 font-archive text-xs tracking-[0.2em] uppercase"
        >
          {locale === 'th' ? 'สร้างห้องออนไลน์' : 'Host Online Room'}
        </a>
      </div>
    </div>
  );
};

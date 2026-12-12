import React from 'react';
import type { Locale } from '@veil/game-core/public';
import {
  BookOpen,
  Clock,
  Compass,
  Eye,
  FileText,
  Flame,
  Hand,
  HelpCircle,
  Link2,
  Lock,
  MessageSquare,
  Play,
  Shield,
  Smartphone,
  Sparkles,
  Users,
  Vote,
  Wifi,
} from 'lucide-react';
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
  const isTh = locale === 'th';

  const tabsGuide = [
    {
      icon: <FileText className="h-4 w-4 text-[#C7AB74]" />,
      name: isTh ? '1. โต๊ะเหตุการณ์ (Table)' : '1. Table & Incident',
      when: isTh ? 'ใช้หลักในเฟส 1 และเฟส 6' : 'Mainly Phase 1 & Phase 6',
      what: isTh
        ? 'ใช้อ่านเหตุการณ์ใหม่ประจำรอบ ดูหลักฐานที่ทุกคนเห็นร่วมกัน แฟ้มพยาน NPC (เมื่อเล่นไม่ครบ 8 คน) และสรุปผลลัพธ์ของรอบที่ผ่านมา'
        : 'Read each round’s opening incident, inspect public clues on the table, check NPC witness files (for 2–7 player games), and review past round consequences.',
    },
    {
      icon: <Link2 className="h-4 w-4 text-[#C7AB74]" />,
      name: isTh ? '2. กระดาน (Board)' : '2. Investigation Board',
      when: isTh ? 'ใช้หลักในเฟส 3 (สืบสวน)' : 'Mainly Phase 3 (Investigation)',
      what: isTh
        ? 'มี 2 เครื่องมือสำคัญ: (ก) เชื่อมโยงคู่หลักฐาน 2 ชิ้น ถ้าจับคู่ตรงความจริงระบบจะขึ้น "ยืนยันความจริงแล้ว ★" ทันที (ข) ปักหมุดลงกระดานเวลา (Timeline) เพื่อช่วยกันจับพิรุธว่าใครจำเวลาคลาดเคลื่อน'
        : 'Two core tools: (a) Link two public cards — matching a real Truth pair stamps "TRUTH VERIFIED ★"; (b) Pin clues onto timestamps to expose clock or memory contradictions.',
    },
    {
      icon: <Eye className="h-4 w-4 text-[#C7AB74]" />,
      name: isTh ? '3. แฟ้มส่วนตัว (Dossier)' : '3. Private Dossier',
      when: isTh ? 'เปิดอ่านตั้งแต่เฟส 2 และเปิดดูได้ตลอด' : 'Open in Phase 2 & reference anytime',
      what: isTh
        ? 'เก็บตัวละครของคุณ ความลับส่วนตัว เป้าหมายส่วนตัว และการ์ดความทรงจำลับที่มีแค่คุณเห็น — หากอยากช่วยทีม คุณกดปุ่ม "เปิดเผยลงกระดานกลาง" หรือ "เปิดเผยความลับ" จากหน้านี้ได้'
        : 'Holds your character identity, personal secret, personal objective, and private Memory cards. You can disclose individual cards or confess your secret publicly here to build trust.',
    },
    {
      icon: <MessageSquare className="h-4 w-4 text-[#C7AB74]" />,
      name: isTh ? '4. สนทนา (Chat)' : '4. Discussion & Notes',
      when: isTh ? 'ใช้ได้ตลอดเกม โดยเฉพาะเฟส 3' : 'Available anytime, especially Phase 3',
      what: isTh
        ? 'พิมพ์คุยกับทุกคนในวง เลือก "กระซิบถึงเพื่อน 1 คน" (Private DM) หรือติ๊ก "ส่งแบบนิรนาม" เพื่อวางโน้ตโดยไม่เปิดชื่อ — ถ้าเล่นนั่งล้อมวงหรือเปิดไมค์ Discord ก็คุยด้วยเสียงควบคู่กันได้เลย!'
        : 'Chat publicly, whisper privately to one player, or slip an Anonymous Note onto the table. Voice chat or in-person tabletop conversation works seamlessly alongside it.',
    },
    {
      icon: <Vote className="h-4 w-4 text-[#C7AB74]" />,
      name: isTh ? '5. การกระทำ & โหวต (Action & Vote)' : '5. Action & Vote Chamber',
      when: isTh ? 'เปิดใช้งานในเฟส 4 และเฟส 5' : 'Active during Phase 4 & Phase 5',
      what: isTh
        ? 'ในเฟส 4 กดเลือกการกระทำ 1 อย่าง (เช่น สืบค้นเบาะแส, เฝ้าสังเกตขอคำใบ้, ซักถาม, ปกป้อง) แล้วกดยืนยัน · ในเฟส 5 กดเลือกตัวเลือกโหวตประจำรอบ (หรืองดออกเสียงได้)'
        : 'In Phase 4, commit 1 real mechanical action (Investigate, Observe, Question, Protect, etc.). In Phase 5, cast your round ballot (or Abstain).',
    },
  ];

  const phases = [
    {
      num: '01',
      title: pickText(UI_TEXT.phases.INCIDENT, locale),
      tabBadge: isTh ? 'แท็บ: โต๊ะเหตุการณ์' : 'Tab: Table',
      goal: isTh
        ? 'อ่านสถานการณ์เปิดรอบพร้อมกันทั้งวง'
        : 'Read the shared public incident together',
      doSteps: isTh
        ? [
            'อ่านกล่องข้อความเปิดรอบและดูการ์ดเหตุการณ์/หลักฐานใหม่ที่วางบนโต๊ะกลาง',
            'เช็กว่ามีแถบ "วิกฤตการณ์ (Crisis)" สีแดงด้านบนหรือไม่ (เช่น ห้ามกระซิบชั่วคราว)',
            'เมื่อทุกคนอ่านเข้าใจแล้ว ให้ Host กดปุ่ม "เข้าสู่เฟสถัดไป" มุมขวาบน',
          ]
        : [
            'Read the round intro banner and any newly revealed public Event or Evidence cards.',
            'Check for any red Active Crisis banner altering rules temporarily.',
            'Once everyone is caught up, the Host clicks "Next Phase".',
          ],
    },
    {
      num: '02',
      title: pickText(UI_TEXT.phases.REVELATION, locale),
      tabBadge: isTh ? 'แท็บ: แฟ้มส่วนตัว' : 'Tab: Dossier',
      goal: isTh
        ? 'ทำความรู้จักตัวละคร อ่านความลับ และเก็บข้อมูลส่วนตัว'
        : 'Meet your character, read your secret, and study private memories',
      doSteps: isTh
        ? [
            'เปิดแท็บ "แฟ้มส่วนตัว" — รอบแรกให้อ่านประวัติตัวละคร ความลับส่วนตัว และเป้าหมายของตัวเองให้เข้าใจ',
            'อ่าน "การ์ดความทรงจำ" ที่ได้รับในรอบนี้ (จำไว้ว่าความทรงจำอาจไม่ครบหรือคลาดเคลื่อนได้!)',
            'โหมดเครื่องเดียว: วนกดชื่อตัวเองที่แถบ "ส่งเครื่อง" → ผ่านม่านบังตา → อ่านเสร็จกด "ซ่อนข้อมูลลับ" แล้วส่งเครื่องต่อ',
          ]
        : [
            'Open "Private Dossier" — in Round 1, study your character bio, secret, and objective.',
            'Read your newly dealt private Memory/Message cards (remember: memories can be incomplete or distorted).',
            'Local Pass & Play: tap your name in the Seat bar → unlock behind the curtain → tap "Hide & Pass" when done.',
          ],
    },
    {
      num: '03',
      title: pickText(UI_TEXT.phases.INVESTIGATION, locale),
      tabBadge: isTh ? 'แท็บ: กระดาน + สนทนา' : 'Tabs: Board + Chat',
      goal: isTh
        ? 'พูดคุยทำความรู้จัก แลกเปลี่ยนเบาะแส จับพิรุธเวลา และเชื่อมหลักฐาน'
        : 'Talk freely, compare memories, pin timestamps, and link clues',
      doSteps: isTh
        ? [
            'รอบแรกเริ่มจากแนะนำตัวตามบทบาท: "คุณเป็นใคร อยู่ตรงไหนตอนเกิดเหตุ และเห็นหรือได้ยินอะไรบ้าง?"',
            'เปรียบเทียบเวลาและรายละเอียดกับเพื่อน — คุณเลือกบอกความจริง บอกบางส่วน ปิดบัง หรือโกหกก็ได้ตามวิจารณญาณ',
            'ไปแท็บ "กระดาน" เพื่อปักหมุดเวลาบน Timeline และลองจับคู่หลักฐาน 2 ชิ้นหาจุดเชื่อมโยง (★)',
            'ถ้าการ์ดลับในมือช่วยไขข้อสงสัยได้ สามารถกด "เปิดเผยลงกระดานกลาง" ในแฟ้มส่วนตัวเพื่อเพิ่มค่าความเชื่อใจ',
          ]
        : [
            'In Round 1, introduce your character: who you are, where you were, and what you noticed.',
            'Compare timelines and details — you may speak truthfully, share selectively, withhold, or bluff.',
            'Use the "Board" tab to pin events onto the Shared Timeline and test 2-card Evidence Links (★).',
            'Optionally disclose private cards or confess your secret from your Dossier to boost group Trust.',
          ],
    },
    {
      num: '04',
      title: pickText(UI_TEXT.phases.ACTION, locale),
      tabBadge: isTh ? 'แท็บ: การกระทำ & โหวต' : 'Tab: Action & Vote',
      goal: isTh
        ? 'ทุกคนเลือกทำภารกิจสืบสวนคนละ 1 อย่างที่มีผลต่อคดีจริง'
        : 'Each player commits 1 real mechanical investigation action',
      doSteps: isTh
        ? [
            'กดเข้าแท็บ "การกระทำ & โหวต" แล้วเลือกการกระทำ 1 อย่าง เช่น "สืบค้นเบาะแส" เพื่อปลดล็อกหลักฐานใหม่ หรือ "เฝ้าสังเกต (Observe)" เพื่อรับคำใบ้ลับว่าหลักฐานคู่ไหนเชื่อมกันได้',
            'เลือกเป้าหมาย (ถ้าการกระทำนั้นต้องระบุ) แล้วกดปุ่ม "ยืนยันการกระทำรอบนี้"',
            'โหมดเครื่องเดียวระบบจะซ่อนหน้าจอให้อัตโนมัติทันทีที่กดยืนยัน — เมื่อทำครบทุกคน Host กด "เข้าสู่การโหวต"',
          ]
        : [
            'Open "Action & Vote" and pick 1 action: e.g., Investigate (unlocks new Evidence), Observe (private hint of a linkable pair), Question, Reveal, or Protect.',
            'Choose a target if required, then click "COMMIT ACTION".',
            'In Local Mode the screen auto-locks immediately after submitting. Once ready, Host clicks "Proceed to Vote".',
          ],
    },
    {
      num: '05',
      title: pickText(UI_TEXT.phases.VOTING, locale),
      tabBadge: isTh ? 'แท็บ: การกระทำ & โหวต' : 'Tab: Action & Vote',
      goal: isTh
        ? 'ลงคะแนนตัดสินทิศทางของคดีหรือสรุปความจริง'
        : 'Cast your ballot on the round’s decision or truth question',
      doSteps: isTh
        ? [
            'อ่านหัวข้อโหวตให้ดี — บางรอบคือการตัดสินใจว่าจะตรวจสอบอะไรต่อหรือเชื่อใคร ไม่ใช่การโหวตจับฆาตกรเสมอไป',
            'กดเลือกคำตอบที่ต้องการ (หรือกด "งดออกเสียง" หากยังไม่มั่นใจ) ในโหมดเครื่องเดียวระบบจะล้างหน้าจอทันทีไม่ให้คนถัดไปเห็น',
            'เมื่อลงคะแนนครบแล้ว Host กด "สรุปผลโหวต" (หากยังโหวตไม่ครบ ระบบจะถามยืนยันก่อนปิดหีบ)',
          ]
        : [
            'Read the ballot prompt carefully — rounds can ask for group decisions, trust choices, or truth hypotheses, not only accusations.',
            'Click your choice (or Abstain). In Local Mode, highlights clear and lock immediately so the next player cannot peek.',
            'When everyone has voted, Host clicks "Resolve Vote" (early closure asks for confirmation).',
          ],
    },
    {
      num: '06',
      title: pickText(UI_TEXT.phases.CONSEQUENCE, locale),
      tabBadge: isTh ? 'แท็บ: โต๊ะเหตุการณ์' : 'Tab: Table',
      goal: isTh
        ? 'ดูผลลัพธ์จากมติโหวตและการกระทำ แล้วก้าวสู่รอบต่อไป'
        : 'Review vote & action outcomes, then enter the next round',
      doSteps: isTh
        ? [
            'อ่านกล่อง "ผลลัพธ์ของรอบที่ผ่านมา" บนแท็บโต๊ะเหตุการณ์ รวมถึงหลักฐานใหม่ที่เพิ่งค้นพบ',
            'สังเกตค่า "ตึงเครียด" และ "เชื่อใจ" ด้านบนว่าเปลี่ยนแปลงไปอย่างไร',
            'กด "เข้าสู่เฟสถัดไป" เพื่อเริ่มรอบใหม่ — และเมื่อจบรอบสุดท้าย กด "เปิดผนึก THE TRUTH FILE" เพื่อดูเฉลยทั้งหมด!',
          ]
        : [
            'Read the "Round Consequences Log" on the Table tab along with newly uncovered Evidence.',
            'Watch how Tension and Trust shifted after the round’s choices.',
            'Click "Next Phase" for the next round — or after the final round, click "UNSEAL THE TRUTH FILE" to see the full truth!',
          ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      {/* HEADER */}
      <div className="mb-10 border-b border-[#A98C57]/25 pb-6">
        <p className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
          <BookOpen className="h-3.5 w-3.5 text-[#C7AB74]" />
          FIELD MANUAL // {isTh ? 'คู่มือเล่นจริงฉบับเข้าใจง่าย' : 'STEP-BY-STEP PLAYER HANDBOOK'}
        </p>
        <h1 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
          {isTh ? 'วิธีเล่น VEIL — เริ่มยังไง กดตรงไหน ทำอะไรบ้าง?' : 'How to Play VEIL — Step-by-Step Guide'}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#CFC5AB]">
          {isTh
            ? 'VEIL คือเกมบอร์ดสืบสวนเชิงเนื้อเรื่อง (2–8 คน) ที่ทุกคนถูกดึงเข้ามาในเหตุการณ์ปริศนาเดียวกัน แต่แต่ละคนจำรายละเอียดได้ไม่ครบและอาจมีข้อมูลขัดแย้งกัน เป้าหมายคือ "พูดคุย เปรียบเทียบความทรงจำ เชื่อมโยงหลักฐาน และตัดสินใจร่วมกัน" เพื่อค้นหาว่าความจริงเบื้องหลังคืออะไร — โดยไม่มีใครรู้ล่วงหน้าว่าคดีนี้มีฆาตกร อุบัติเหตุ หรือเรื่องเหนือธรรมชาติ จนกว่าจะจบเกม!'
            : 'VEIL is a 2–8 player narrative investigation board game. Everyone shares one mysterious incident, yet each player holds incomplete or conflicting memories. Your goal is to talk, compare timelines, link clues, and make consequential decisions together — never knowing beforehand whether a case involves a killer, an accident, or something stranger until the finale.'}
        </p>
      </div>

      {/* SECTION 1: QUICK START (ONLINE VS LOCAL) */}
      <section className="mb-10 space-y-4">
        <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
          <Play className="h-3.5 w-3.5" />
          01 // {isTh ? 'เริ่มต้นเล่นอย่างไร? (เลือก 1 จาก 2 โหมด)' : 'HOW TO START (CHOOSE 1 OF 2 MODES)'}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="dossier-sheet p-5">
            <div className="flex items-center gap-2 font-archive text-xs text-[#C7AB74] uppercase">
              <Wifi className="h-4 w-4" />
              <span>{isTh ? 'โหมดออนไลน์ (คนละเครื่อง / ผ่านเน็ต)' : 'Online Multiplayer (Separate Devices)'}</span>
            </div>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#CFC5AB] list-decimal pl-4">
              <li>
                {isTh
                  ? 'ให้เพื่อน 1 คนกด "เล่นออนไลน์" → กรอกชื่อ → เลือกสุ่มแฟ้มลับหรือเลือกแฟ้มเอง → กด "สร้างห้อง"'
                  : 'One player opens Online Lobby, enters their name, chooses Blind Random or a Case File, and creates a room.'}
              </li>
              <li>
                {isTh
                  ? 'กด "คัดลอกลิงก์เชิญ" ส่งให้เพื่อน หรือบอกรหัสห้อง 6 ตัวอักษรให้เพื่อนเข้ามากรอกชื่อ (ห้ามซ้ำกัน)'
                  : 'Share the Invite Link or 6-character Room Code so friends can join with unique names.'}
              </li>
              <li>
                {isTh
                  ? 'เพื่อนทุกคนกดปุ่ม "ยืนยันพร้อมเริ่มเกม" จากนั้น Host กด "เริ่มเปิดแฟ้มปริศนา" (Host ไม่มีสิทธิ์เห็นเฉลยล่วงหน้า)'
                  : 'Guests click "Mark Ready", then Host clicks "UNSEAL FILE & START" (Host has zero spoiler privilege).'}
              </li>
            </ol>
          </div>

          <div className="dossier-sheet p-5">
            <div className="flex items-center gap-2 font-archive text-xs text-[#C7AB74] uppercase">
              <Smartphone className="h-4 w-4" />
              <span>{isTh ? 'โหมดเครื่องเดียว (Local Pass & Play / ออฟไลน์)' : 'Local Pass & Play (One Shared Device)'}</span>
            </div>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#CFC5AB] list-decimal pl-4">
              <li>
                {isTh
                  ? 'กด "เล่นบนเครื่องเดียว" → เลือกจำนวนคน (2–8 คน) → กรอกชื่อทุกคน (หรือกด "เติมชื่ออัตโนมัติ") และตั้ง PIN 4 หลักได้ถ้าต้องการ'
                  : 'Open Local Setup, choose 2–8 players, enter names (or auto-fill), and optionally enable 4-digit player PINs.'}
              </li>
              <li>
                {isTh
                  ? 'เมื่อเริ่มเกม ให้วางเครื่องไว้กลางวงอ่านเหตุการณ์สาธารณะร่วมกัน'
                  : 'Place the device on the table to read public incidents together.'}
              </li>
              <li>
                {isTh
                  ? 'เวลาดูแฟ้มลับ เลือกการกระทำ หรือโหวต ให้แตะชื่อตัวเองที่แถบ "ส่งเครื่อง" ด้านบน → ผ่านม่านบังตา → ทำเสร็จกด "ซ่อนข้อมูลลับ" แล้วส่งเครื่องต่อ'
                  : 'For private dossiers, actions, or votes, tap your name in the Pass & Play Seat bar → unlock behind the Privacy Curtain → tap "Hide & Pass" when done.'}
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* SECTION 2: 5 WORKSPACE TABS GUIDE */}
      <section className="mb-10 space-y-4">
        <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
          <Compass className="h-3.5 w-3.5" />
          02 // {isTh ? 'ในหน้าห้องเกม มี 5 แท็บ — กดแท็บไหนทำอะไร?' : 'THE 5 GAME ROOM TABS — WHAT TO CLICK'}
        </h2>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {tabsGuide.map((item) => (
            <div key={item.name} className="dossier-sheet p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#E5DEC9]">
                  {item.icon}
                  <span>{item.name}</span>
                </h3>
                <span className="border border-[#A98C57]/30 bg-[#0E0D11] px-2 py-0.5 font-archive text-[10px] text-[#C7AB74]">
                  {item.when}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]/90">{item.what}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: 6-PHASE STEP-BY-STEP WALKTHROUGH */}
      <section className="mb-10 space-y-4">
        <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
          <Hand className="h-3.5 w-3.5" />
          03 // {isTh ? 'ลำดับการเล่นใน 1 รอบ (6 เฟส — เล่นซ้ำ 3–5 รอบจนจบคดี)' : 'ONE ROUND WALKTHROUGH (6 PHASES, 3–5 ROUNDS PER CASE)'}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {phases.map((p) => (
            <div key={p.num} className="dossier-sheet flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-archive text-xs tracking-widest text-[#A98C57]">
                  PHASE {p.num}
                </span>
                <span className="border border-[#8C2733]/60 bg-[#211013] px-2 py-0.5 font-archive text-[10px] text-[#F2D5D9]">
                  {p.tabBadge}
                </span>
              </div>
              <h3 className="mt-1.5 font-editorial text-xl text-[#E5DEC9]">{p.title}</h3>
              <p className="mt-1 text-xs font-medium text-[#C7AB74]">{p.goal}</p>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#CFC5AB]/90 list-disc pl-4">
                {p.doSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: HUD METRICS & KEY MECHANICS */}
      <section className="mb-10 space-y-4">
        <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          04 // {isTh ? 'ตัวเลขบนหน้าจอและกติกาพิเศษที่ควรรู้' : 'HUD INDICATORS & SPECIAL RULES'}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="dossier-sheet p-5">
            <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#E5DEC9]">
              <Flame className="h-4 w-4 text-[#E39AA2]" />
              <Shield className="h-4 w-4 text-[#C7AB74]" />
              <span>{isTh ? 'ตึงเครียด & เชื่อใจ' : 'Tension & Trust'}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
              {isTh
                ? 'การกล่าวหากันหรือเกิดวิกฤตจะเพิ่ม "ความตึงเครียด" ส่วนการร่วมมือ เปิดเผยความลับ หรือช่วยปกป้องเพื่อนจะเพิ่ม "ความเชื่อใจ" ซึ่งมีผลต่อฉากจบของเรื่อง'
                : 'Accusations and crises raise Tension, while cooperation, secret disclosures, and Protect actions build Trust — shaping which ending unlocks.'}
            </p>
          </div>

          <div className="dossier-sheet p-5">
            <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#E5DEC9]">
              <Clock className="h-4 w-4 text-[#C7AB74]" />
              <span>{isTh ? 'เวลาแนะนำ (Pace Timer)' : 'Suggested Pace Timer'}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
              {isTh
                ? 'ตัวจับเวลามุมขวาบนเป็นเวลาแนะนำให้วงไม่ยืดเยื้อ เมื่อครบ 00:00 เกมจะเตือนเบา ๆ แต่ไม่ตัดรอบหนี — Host เป็นคนกดปุ่มเข้าสู่เฟสถัดไปเมื่อทุกคนพร้อม'
                : 'The timer guides discussion pace without forcefully cutting players off. At 00:00 it chimes softly while the Host controls when to advance.'}
            </p>
          </div>

          <div className="dossier-sheet p-5">
            <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#E5DEC9]">
              <Link2 className="h-4 w-4 text-[#C7AB74]" />
              <span>{isTh ? 'เชื่อมหลักฐานให้ขึ้น ★' : 'Verified Links (★)'}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
              {isTh
                ? 'บนแท็บ "กระดาน" ถ้าจับคู่หลักฐาน 2 ชิ้นที่สัมพันธ์กันจริงในคดี ระบบจะประทับตรา "ยืนยันความจริงแล้ว ★" ทันที — หากหาไม่เจอ ใช้การกระทำ Observe ในเฟส 4 เพื่อรับคำใบ้คู่หลักฐานได้'
                : 'Pairing two canonically connected cards on the Board stamps "TRUTH VERIFIED ★" immediately. Stuck? Use the Observe action in Phase 4 for a private pairing hint.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="dossier-sheet p-5">
            <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#C7AB74]">
              <Users className="h-4 w-4" />
              <span>{isTh ? 'ไม่มีการคัดผู้เล่นออก' : 'No Player Elimination'}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
              {isTh
                ? 'ต่อให้ตัวละครถูกแยกตัวหรือเจอเหตุร้าย ผู้เล่นจะเปลี่ยนเป็นบทบาทหลังเหตุการณ์ (Witness / Observer / Memory Contributor) และช่วยสืบต่อได้จนจบเกม'
                : 'Sidelined characters transition into active Post-Incident Roles (Witness, Observer, Memory Contributor) so nobody ever sits out.'}
            </p>
          </div>

          <div className="dossier-sheet p-5">
            <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#C7AB74]">
              <Lock className="h-4 w-4" />
              <span>{isTh ? 'ไม่ใช่ทุกคดีที่มีฆาตกร' : 'Not Every Case Has a Killer'}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
              {isTh
                ? 'บางเรื่องคืออุบัติเหตุ บางเรื่องคือความเข้าใจผิด บางเรื่องผู้ก่อเหตุตัวจริงอาจไม่รู้ตัวเพราะความทรงจำขาดหาย อย่าด่วนชี้ตัวโดยไม่มีหลักฐานรองรับ!'
                : 'Some incidents are accidents, misunderstandings, or involve an Unconscious Culprit with missing time. Prove the mechanism before accusing!'}
            </p>
          </div>

          <div className="dossier-sheet p-5">
            <h3 className="inline-flex items-center gap-2 font-editorial text-lg text-[#C7AB74]">
              <HelpCircle className="h-4 w-4" />
              <span>{isTh ? 'เคล็ดลับสำหรับมือใหม่' : 'Tips for First-Time Players'}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC5AB]">
              {isTh
                ? '1) ความลับส่วนตัวไม่ได้แปลว่าคุณคือคนร้าย · 2) ลองจับผิด "ตัวเลขเวลา" ในการ์ดแต่ละใบ · 3) ถามคำถามเจาะจงกับเพื่อนแทนการเงียบ ฟังให้ดีว่าของใครขัดแย้งกันตรงไหน'
                : '1) Having a secret does not mean you are guilty. 2) Cross-check timestamps across cards. 3) Ask concrete questions — contradictions always have a real cause.'}
            </p>
          </div>
        </div>
      </section>

      {/* BOTTOM CTAS */}
      <div className="flex flex-wrap items-center gap-3 border-t border-[#A98C57]/20 pt-8">
        <a
          href={routeToPath('LOCAL_SETUP')}
          onClick={(e) => onSpaLinkClick(e, 'LOCAL_SETUP', onNavigate)}
          className="veil-btn-secondary cursor-pointer px-6 py-3 font-archive text-xs tracking-[0.2em] uppercase"
        >
          {isTh ? 'ลองเล่นบนเครื่องเดียวทันที' : 'Try Local Pass & Play'}
        </a>
        <a
          href={routeToPath('ONLINE_LOBBY')}
          onClick={(e) => onSpaLinkClick(e, 'ONLINE_LOBBY', onNavigate)}
          className="veil-btn-primary cursor-pointer px-6 py-3 font-archive text-xs tracking-[0.2em] uppercase"
        >
          {isTh ? 'สร้างห้องออนไลน์กับเพื่อน' : 'Host Online Room'}
        </a>
        <a
          href={routeToPath('SCENARIOS')}
          onClick={(e) => onSpaLinkClick(e, 'SCENARIOS', onNavigate)}
          className="cursor-pointer px-4 py-3 font-archive text-xs tracking-[0.18em] text-[#C7AB74] underline-offset-4 hover:underline uppercase"
        >
          {isTh ? 'ดูคลังแฟ้มคดีทั้งหมด →' : 'Browse Sealed Cases →'}
        </a>
      </div>
    </div>
  );
};

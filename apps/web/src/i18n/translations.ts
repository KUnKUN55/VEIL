import type { Locale } from '@veil/game-core/public';

export const UI_TEXT = {
  brand: {
    subtitle: {
      th: 'THE TRUTH BEHIND THE SILENCE · ความจริงหลังม่านความเงียบ',
      en: 'THE TRUTH BEHIND THE SILENCE',
    },
    tagline: {
      th: 'ทุกคนจดจำบางสิ่ง — ไม่มีใครจดจำได้ทุกอย่าง',
      en: 'Everyone remembers something. Nobody remembers everything.',
    },
    subTagline: {
      th: 'เปิดแฟ้มปริศนาโดยไม่มีใครรู้ล่วงหน้าว่ากำลังเผชิญหน้ากับอะไร — ความจริงถูกปิดผนึกไว้จนกว่าการสืบสวนจะสิ้นสุดลง',
      en: 'Unseal a classified dossier with zero foreknowledge of what lies behind it — the truth stays sealed until the investigation ends.',
    },
  },
  nav: {
    playNow: { th: 'เข้าสู่เกม', en: 'Play Now' },
    scenarios: { th: 'คลังแฟ้มลับ', en: 'Case Archive' },
    howToPlay: { th: 'กติกาการเล่น', en: 'How to Play' },
    settings: { th: 'ตั้งค่า', en: 'Settings' },
    menu: { th: 'เมนูหลัก', en: 'Main Menu' },
    credits: { th: 'เครดิต', en: 'Credits' },
  },
  hero: {
    line1: { th: 'ทุกคนจดจำบางสิ่ง', en: 'Everyone remembers something.' },
    line2: { th: 'ไม่มีใครจดจำได้ทุกอย่าง', en: 'Nobody remembers everything.' },
    enterVeil: { th: 'เปิดม่านเข้าสู่เกม', en: 'ENTER THE VEIL' },
    discoverStories: { th: 'เปิดคลังแฟ้มลับ', en: 'OPEN CASE ARCHIVE' },
    playersBadge: { th: '2–8 ผู้เล่น · BLIND CASE ARCHIVE', en: '2–8 PLAYERS · BLIND CASE ARCHIVE' },
  },
  modes: {
    onlineTitle: { th: 'ออนไลน์มัลติเพลเยอร์', en: 'Online Multiplayer' },
    onlineDesc: {
      th: 'สร้างห้องด้วยรหัส 6 หลักหรือลิงก์เชิญ รองรับทั้งเลือกแฟ้มลับและสุ่มแฟ้มปริศนา โดยไม่ส่งข้อมูลความจริงมายังเบราว์เซอร์ก่อนจบเกม',
      en: 'Create a 6-character room or invite link. Supports Manual Blind Selection & Random Mystery with strict zero-truth client isolation.',
    },
    localTitle: { th: 'เล่นบนเครื่องเดียว (Pass & Play)', en: 'Local Pass & Play' },
    localDesc: {
      th: 'ส่งต่ออุปกรณ์ในวงเพื่อนพร้อมม่านความเป็นส่วนตัว นับถอยหลัง และรหัส PIN ส่วนตัว รองรับสุ่มแฟ้มลับและเล่นได้แม้ออฟไลน์',
      en: 'Pass one device around the table with dark Privacy Curtain, countdown shield, optional PIN lock, blind random mode, and full offline play.',
    },
  },
  phases: {
    LOBBY: { th: 'ห้องเตรียมตัว', en: 'Lobby' },
    INCIDENT: { th: '1. เหตุการณ์สาธารณะ', en: '1. The Incident' },
    REVELATION: { th: '2. เปิดแฟ้มส่วนตัว', en: '2. Personal Revelation' },
    INVESTIGATION: { th: '3. สืบสวนและอภิปราย', en: '3. Investigation' },
    ACTION: { th: '4. เลือกการกระทำ', en: '4. Action' },
    VOTING: { th: '5. ลงคะแนนตัดสิน', en: '5. Voting' },
    CONSEQUENCE: { th: '6. ผลลัพธ์ของรอบ', en: '6. Consequence' },
    ENDED: { th: 'เปิดผนึก THE TRUTH FILE', en: 'THE TRUTH FILE' },
  },
  difficulties: {
    STANDARD: { th: 'ปานกลาง (Standard)', en: 'Standard' },
    INTRICATE: { th: 'ซับซ้อน (Intricate)', en: 'Intricate' },
    PSYCHOLOGICAL: { th: 'ลึกซึ้ง (Psychological)', en: 'Psychological' },
  },
  /**
   * Used EXCLUSIVELY inside TruthFileView AFTER the game has ended (phase === 'ENDED').
   * NEVER displayed in Landing, Case Archive, Lobby, or mid-game!
   */
  postGameCategories: {
    ACCIDENT_MYSTERY: { th: 'ปริศนาอุบัติเหตุ (ไม่มีฆาตกร)', en: 'Accident Mystery (No Killer)' },
    UNCONSCIOUS_KILLER: { th: 'ผู้ก่อเหตุที่ไม่รู้ตัว (Unconscious Killer)', en: 'Unconscious Killer' },
    SUPERNATURAL_MYSTERY: { th: 'ปริศนาเหนือธรรมชาติ', en: 'Supernatural Mystery' },
    DISAPPEARANCE: { th: 'การหายตัวไป', en: 'Disappearance' },
    MEMORY_FRAGMENTATION: { th: 'ความทรงจำที่แตกสลาย (ไม่มีอาชญากรรม)', en: 'Memory Fragmentation (No Crime)' },
    PSYCHOLOGICAL_MYSTERY: { th: 'ปริศนาทางจิตวิทยา', en: 'Psychological Mystery' },
    MURDER_MYSTERY: { th: 'คดีฆาตกรรมโดยเจตนา', en: 'Deliberate Murder Mystery' },
    CONSPIRACY: { th: 'แผนสมคบคิดซ้อนทับ', en: 'Overlapping Conspiracy' },
    TRAGIC_MYSTERY: { th: 'โศกนาฏกรรมลึกลับ', en: 'Tragic Mystery' },
    SURVIVAL_HORROR: { th: 'เอาชีวิตรอด', en: 'Survival Horror' },
    UNKNOWN_UNCLASSIFIED: { th: 'ไม่ระบุประเภท', en: 'Unclassified' },
    EXPERIMENTAL: { th: 'แนวทดลอง', en: 'Experimental' },
  },
  postGameCoopModes: {
    COOPERATIVE: { th: 'ร่วมมือกัน (Cooperative)', en: 'Cooperative' },
    SEMI_COOPERATIVE: { th: 'กึ่งร่วมมือ (Semi-Cooperative)', en: 'Semi-Cooperative' },
    COMPETITIVE: { th: 'ชิงไหวชิงพริบ (Competitive)', en: 'Competitive' },
    INDIVIDUAL_OBJECTIVES: { th: 'เป้าหมายส่วนตัว', en: 'Individual Objectives' },
    PURE_MYSTERY: { th: 'สืบสวนบริสุทธิ์', en: 'Pure Mystery' },
  },
} as const;

export function pickText(entry: { th: string; en: string }, locale: Locale): string {
  return entry[locale] || entry.th;
}

import type { Locale } from '@veil/game-core';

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
      th: 'ไม่ใช่ทุกความลับที่เป็นคำโกหก ไม่ใช่ทุกความทรงจำที่เป็นความจริง และไม่ใช่ทุกปริศนาที่มีฆาตกร',
      en: 'Not every secret is a lie. Not every memory is true. And not every mystery has a killer.',
    },
  },
  nav: {
    playNow: { th: 'เข้าสู่เกม', en: 'Play Now' },
    scenarios: { th: 'คลังคดี', en: 'Case Archive' },
    howToPlay: { th: 'กติกาการเล่น', en: 'How to Play' },
    settings: { th: 'ตั้งค่า', en: 'Settings' },
    menu: { th: 'เมนูหลัก', en: 'Main Menu' },
    credits: { th: 'เครดิต', en: 'Credits' },
  },
  hero: {
    line1: { th: 'ทุกคนจดจำบางสิ่ง', en: 'Everyone remembers something.' },
    line2: { th: 'ไม่มีใครจดจำได้ทุกอย่าง', en: 'Nobody remembers everything.' },
    enterVeil: { th: 'เปิดม่านเข้าสู่เกม', en: 'ENTER THE VEIL' },
    discoverStories: { th: 'สำรวจคลังคดี', en: 'DISCOVER THE STORIES' },
    playersBadge: { th: '2–8 ผู้เล่น · ออนไลน์ & เล่นบนเครื่องเดียว', en: '2–8 PLAYERS · ONLINE & PASS-AND-PLAY' },
  },
  modes: {
    onlineTitle: { th: 'ออนไลน์มัลติเพลเยอร์', en: 'Online Multiplayer' },
    onlineDesc: {
      th: 'สร้างห้องด้วยรหัส 6 หลักหรือลิงก์เชิญ เล่นแบบ Real-time คนละอุปกรณ์ แยกข้อมูลลับแต่ละคนอย่างปลอดภัยบนเซิร์ฟเวอร์',
      en: 'Create a 6-character room or invite link. Real-time synchronized play with strict server-side secret isolation.',
    },
    localTitle: { th: 'เล่นบนเครื่องเดียว (Pass & Play)', en: 'Local Pass & Play' },
    localDesc: {
      th: 'ส่งต่ออุปกรณ์ในวงเพื่อนพร้อมม่านความเป็นส่วนตัว นับถอยหลัง และรหัส PIN ส่วนตัว เล่นได้แม้ออฟไลน์โดยไม่พึ่งเซิร์ฟเวอร์',
      en: 'Pass one device around the table with dark Privacy Curtain, countdown shield, optional PIN lock, and full offline play.',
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
  categories: {
    ACCIDENT_MYSTERY: { th: 'ปริศนาอุบัติเหตุ (ไม่มีฆาตกร)', en: 'Accident Mystery (No Killer)' },
    UNCONSCIOUS_KILLER: { th: 'ฆาตกรที่ไม่รู้ตัว', en: 'Unconscious Killer' },
    SUPERNATURAL_MYSTERY: { th: 'ปริศนาเหนือธรรมชาติ', en: 'Supernatural Mystery' },
    DISAPPEARANCE: { th: 'การหายตัวไป', en: 'Disappearance' },
    MEMORY_FRAGMENTATION: { th: 'ความทรงจำแตกสลาย', en: 'Memory Fragmentation' },
    PSYCHOLOGICAL_MYSTERY: { th: 'จิตวิทยาลึกลับ', en: 'Psychological Mystery' },
    MURDER_MYSTERY: { th: 'คดีฆาตกรรม', en: 'Murder Mystery' },
    CONSPIRACY: { th: 'แผนสมคบคิด', en: 'Conspiracy' },
    TRAGIC_MYSTERY: { th: 'โศกนาฏกรรมลึกลับ', en: 'Tragic Mystery' },
    SURVIVAL_HORROR: { th: 'เอาชีวิตรอด', en: 'Survival Horror' },
    UNKNOWN_UNCLASSIFIED: { th: 'ไม่ระบุประเภท', en: 'Unclassified' },
    EXPERIMENTAL: { th: 'แนวทดลอง', en: 'Experimental' },
  },
  coopModes: {
    COOPERATIVE: { th: 'ร่วมมือกัน', en: 'Cooperative' },
    SEMI_COOPERATIVE: { th: 'กึ่งร่วมมือ', en: 'Semi-Cooperative' },
    COMPETITIVE: { th: 'ชิงไหวชิงพริบ', en: 'Competitive' },
    INDIVIDUAL_OBJECTIVES: { th: 'เป้าหมายส่วนตัว', en: 'Individual Objectives' },
    PURE_MYSTERY: { th: 'สืบสวนบริสุทธิ์', en: 'Pure Mystery' },
  },
} as const;

export function pickText(entry: { th: string; en: string }, locale: Locale): string {
  return entry[locale] || entry.th;
}

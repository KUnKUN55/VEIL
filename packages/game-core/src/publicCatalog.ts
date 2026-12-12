import type { PublicCaseSummary } from './types/index.js';

/**
 * STRICTLY SPOILER-FREE PUBLIC CASE CATALOG.
 * Safe for browser bundle & pre-game APIs.
 * Contains ZERO category labels, ZERO killer flags, ZERO Hidden Truth,
 * ZERO secrets, and ZERO ending logic.
 */
export const PUBLIC_CASE_CATALOG: PublicCaseSummary[] = [
  {
    id: 'case-001',
    code: 'CASE-001',
    title: {
      th: 'คืนสุดท้ายที่เรือนริมคลอง',
      en: 'The Last Night',
    },
    subtitle: {
      th: 'ประตูที่ลงกลอนจากด้านใน · ฝนที่ตกไม่ขาดสาย · เวลาที่ไม่ตรงกัน',
      en: 'A Bolted Door · Endless Rain · Disputed Hours',
    },
    atmosphericTeaser: {
      th: 'ฝนตกหนักตัดขาดเรือนไม้ริมคลองตลอดคืน ประตูห้องหนังสือปิดตายจากด้านใน และไม่มีใครจดจำช่วงเวลาเดียวกันได้ตรงกันสักคน',
      en: 'Torrential rain seals off the timber canal manor. The study stands bolted from within, and no two witnesses remember the same hour.',
    },
    publicBriefing: {
      th: 'วันที่ 14 พฤศจิกายน ค.ศ. 1978 ฝนตกหนักตัดขาดเรือนไม้ริมคลองบางกอกน้อย สมาชิกตระกูลและผู้เกี่ยวข้องมารวมตัวกันในคืนก่อนวันอ่านพินัยกรรม เวลา 22:30 น. พบร่างเจ้าบ้านหมดสติและเสียชีวิตในห้องหนังสือที่ลงกลอนจากด้านใน กลิ่นน้ำมันก๊าดคละคลุ้ง เศษแก้วสีชาหล่นแตก และทุกคนต่างมีเรื่องที่ยังไม่ยอมพูดออกมา',
      en: 'November 14, 1978. A storm cuts off the Akaradej timber canal manor on the eve of a will revision. At 22:30, the patriarch is found lifeless inside a study bolted from within, amid kerosene fumes, shattered amber glass, and voices that cannot agree on what they heard.',
    },
    coverArtwork: '/artwork/case-001.jpg',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedMinutes: 30,
    totalRounds: 4,
    difficulty: 'STANDARD',
    contentWarnings: [
      {
        th: 'การสูญเสียบุคคลในครอบครัว ความตึงเครียด และความลับส่วนตัว',
        en: 'Family loss, emotional tension, and guarded secrets',
      },
    ],
    classification: 'CLASSIFIED',
    unlocked: true,
    ambientTrack: 'rain-manor',
  },
  {
    id: 'case-002',
    code: 'CASE-002',
    title: {
      th: 'ห้องหมายเลข 404 ที่ว่างเปล่า',
      en: 'The Empty Room',
    },
    subtitle: {
      th: 'ถ้วยชาในแสงจันทร์ · คืนไฟดับบนยอดดอย · สิบแปดนาทีที่เงียบงัน',
      en: 'Porcelain in Moonlight · A Mountain Blackout · Eighteen Quiet Minutes',
    },
    atmosphericTeaser: {
      th: 'ไฟสำรองกลับมาสว่างในอาคารพักฟื้นกลางหมอก ประตูห้อง 404 แง้มเปิดทิ้งไว้ พร้อมถ้วยชาสีขาวใบเดียวและช่วงเวลาที่ขาดหายไปของใครบางคน',
      en: 'Backup power returns inside a mist-locked mountain archive. Door 404 stands ajar, leaving one white teacup and an unaccounted stretch of midnight.',
    },
    publicBriefing: {
      th: 'คณะผู้จัดเก็บจดหมายเหตุและเจ้าหน้าที่ 8 คนเดินทางขึ้นมายังอาคารพักฟื้นเก่าบนดอยผาหมอกก่อนวันปิดอาคาร เวลา 23:45 น. หลังไฟสำรองกลับมาทำงาน ประตูห้อง 404 แง้มออกเผยร่างหัวหน้าโครงการข้างถ้วยชาสีขาวที่เหลือครึ่งถ้วย กล้องทางเดินจับได้เพียงเงาเลือนรางตอน 23:18 น.',
      en: 'Eight archivists, clinicians, and staff gather at the shuttering Doi Pha Mok mountain complex. When backup lights flicker back at 23:45, Door 404 stands ajar beside a half-finished white teacup and a single blurred corridor frame from 23:18.',
    },
    coverArtwork: '/artwork/case-002.jpg',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedMinutes: 35,
    totalRounds: 4,
    difficulty: 'INTRICATE',
    contentWarnings: [
      {
        th: 'ความสับสนทางความทรงจำ ความตึงเครียดในพื้นที่ปิด และภาวะกดดันทางจิตใจ',
        en: 'Memory gaps, enclosed-space suspense, and psychological tension',
      },
    ],
    classification: 'CLASSIFIED',
    unlocked: true,
    ambientTrack: 'empty-sanatorium',
  },
  {
    id: 'case-003',
    code: 'CASE-003',
    title: {
      th: 'อย่ารับสายหลังเที่ยงคืน',
      en: "Don't Answer",
    },
    subtitle: {
      th: 'สถานีสัญญาณรถไฟร้าง · โทรศัพท์หมุนที่ตัดสายแล้ว · คืนครบรอบสิบสองปี',
      en: 'An Abandoned Signal Box · A Severed Rotary Phone · Twelve Years Later',
    },
    atmosphericTeaser: {
      th: 'หมอกขาวปิดล้อมสถานีสัญญาณรถไฟร้างในคืนครบรอบสิบสองปี ก่อนเสียงกริ่งจากโทรศัพท์ที่ถูกตัดสายแล้วจะดังขึ้นท่ามกลางความเงียบ',
      en: 'White fog closes around a derelict railway signal station on a twelve-year anniversary — then the severed rotary telephone begins to ring.',
    },
    publicBriefing: {
      th: 'คืนวันที่ 19 ตุลาคม ค.ศ. 2014 เวลา 00:17 น. เกิดเหตุระทึกกับขบวนรถด่วนสายเหนือที่สถานีสัญญาณบ้านหิน พร้อมการหายตัวไปของนายสถานีประจำกะดึก สิบสองปีต่อมาในคืนเดียวกัน กลุ่มผู้คนที่มีสายสัมพันธ์บางอย่างกับคืนนั้นมาติดหมอกอยู่ในป้อมควบคุมร้าง และโทรศัพท์หมุนสีดำที่สายถูกตัดขาดเริ่มส่งเสียงกริ่ง',
      en: 'At 00:17 on October 19, 2014, a crisis struck Express 109 at Ban Hin Junction and the night dispatcher vanished without trace. Twelve years to the night, fog strands a group linked to that evening inside the abandoned signal box as a disconnected black rotary phone rings.',
    },
    coverArtwork: '/artwork/case-003.jpg',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedMinutes: 30,
    totalRounds: 4,
    difficulty: 'PSYCHOLOGICAL',
    contentWarnings: [
      {
        th: 'บรรยากาศกดดัน ความโดดเดี่ยว และเหตุการณ์ปริศนาที่ยังหาคำตอบไม่ได้',
        en: 'Isolation tension, eerie phenomena, and unresolved disappearance',
      },
    ],
    classification: 'CLASSIFIED',
    unlocked: true,
    ambientTrack: 'signal-station',
  },
  {
    id: 'case-004',
    code: 'CASE-004',
    title: {
      th: 'บ้านที่ยังคงจดจำ',
      en: 'The House That Remembers',
    },
    subtitle: {
      th: 'เรือนกระจกก่อนวันรื้อถอน · กล่องทองเหลืองปี 2011 · ความทรงจำแปดชุด',
      en: 'A Conservatory Before Demolition · A 2011 Brass Box · Eight Conflicting Accounts',
    },
    atmosphericTeaser: {
      th: 'หนึ่งคืนก่อนวันรื้อถอนเรือนกระจกเก่า กล่องทองเหลืองจากสิบห้าปีก่อนถูกขุดขึ้นมา — และความทรงจำของคนแปดคนกลับไม่ตรงกันแม้แต่เรื่องเดียว',
      en: 'On the eve of tearing down an overgrown glass conservatory, a fifteen-year-old brass capsule is unearthed — and eight witnesses recall that night completely differently.',
    },
    publicBriefing: {
      th: 'ฤดูฝนปี 2011 เกิดเหตุเพลิงไหม้ภายในเรือนกระจกของบ้านพักเยาวชน แม้ทุกคนรอดชีวิตออกมาได้ แต่มิตรภาพของกลุ่มแตกสลายไปตั้งแต่วันนั้น สิบห้าปีต่อมาก่อนรถรื้อถอนจะมาถึง กล่องทองเหลืองที่ฝังใต้แผ่นหินถูกเปิดออกพร้อมภาพถ่ายซีเปียที่ขัดแย้งกับคำบอกเล่าของทุกคน',
      en: 'During the 2011 rains, a fire swept the old youth conservatory. Everyone survived, yet friendships dissolved overnight in quiet estrangement. Fifteen years later, the unearthed brass capsule reveals sepia prints that contradict every memory in the room.',
    },
    coverArtwork: '/artwork/case-004.jpg',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedMinutes: 30,
    totalRounds: 4,
    difficulty: 'PSYCHOLOGICAL',
    contentWarnings: [
      {
        th: 'ความทรงจำที่คลาดเคลื่อน ความสัมพันธ์ในอดีต และความรู้สึกผิดในใจ',
        en: 'Altered memories, estranged friendships, and emotional conflict',
      },
    ],
    classification: 'CLASSIFIED',
    unlocked: true,
    ambientTrack: 'glass-conservatory',
  },
  {
    id: 'case-005',
    code: 'CASE-005',
    title: {
      th: 'เจ็ดนาทีก่อนรุ่งสาง',
      en: 'Seven Minutes Before Dawn',
    },
    subtitle: {
      th: 'ประภาคารศิลาชายฝั่ง · แตรหมอกที่เงียบเวลา 05:53 น. · หน้าสมุดที่หายไป',
      en: 'The Stone Lighthouse · Silence at 05:53 · A Missing Ledger Page',
    },
    atmosphericTeaser: {
      th: 'เสียงแตรหมอกเหนือประภาคารศิลาขาดหายไปก่อนรุ่งสางเจ็ดนาที ท่ามกลางสมุดรหัสที่หายไปหนึ่งหน้าและคำให้การที่ทุกคนต่างซ่อนบางสิ่งไว้',
      en: 'The coastal lighthouse foghorn cuts dead seven minutes before sunrise, leaving an open cipher ledger missing a page and a crew guarding quiet secrets.',
    },
    publicBriefing: {
      th: 'คืนสุดท้ายก่อนปิดประภาคารและคลังศุลกากรแหลมศิลา หัวหน้าผู้ตรวจการเรียกเจ้าหน้าที่และผู้เกี่ยวข้องมาร่วมตรวจนับเอกสาร เวลา 05:53 น. เสียงแตรหมอกหยุดลงกะทันหัน ทุกคนวิ่งขึ้นห้องหอจดหมายเหตุชั้นบนและพบหัวหน้าผู้ตรวจการเสียชีวิตข้างโต๊ะศิลา พร้อมสมุดรหัสที่เปิดอ้าอยู่',
      en: 'On the final audit night at Laem Sila coastal lighthouse, the foghorn abruptly cuts dead at 05:53. Rushing to the upper stone archive, the crew finds the Chief Inspector dead beside an open cipher ledger with one page freshly missing.',
    },
    coverArtwork: '/artwork/case-005.jpg',
    minPlayers: 2,
    maxPlayers: 8,
    estimatedMinutes: 40,
    totalRounds: 5,
    difficulty: 'INTRICATE',
    contentWarnings: [
      {
        th: 'การเสียชีวิตปริศนา ความขัดแย้งด้านผลประโยชน์ และการหักหลัง',
        en: 'Suspicious death, competing agendas, and deception',
      },
    ],
    classification: 'CLASSIFIED',
    unlocked: true,
    ambientTrack: 'coastal-lighthouse',
  },
];

export function getPublicCaseById(id: string): PublicCaseSummary | undefined {
  return PUBLIC_CASE_CATALOG.find((c) => c.id === id);
}

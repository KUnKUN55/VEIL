import type { ScenarioDefinition } from '../types/index.js';

/**
 * SCENARIO 3: DON'T ANSWER (อย่ารับสายหลังเที่ยงคืน)
 * Category: SUPERNATURAL_MYSTERY + DISAPPEARANCE — TYPE_D_SUPERNATURAL
 * Cooperative: Consistent supernatural acoustic anomaly at an abandoned railway signal station.
 * Answering before reconciling the 00:17 signal log traps a voice (No-Elimination Post-Incident Role).
 */
export const scenarioDontAnswer: ScenarioDefinition = {
  schemaVersion: '1.0',
  id: 'dont-answer',
  code: 'CASE-03',
  title: {
    th: 'อย่ารับสายหลังเที่ยงคืน',
    en: "Don't Answer",
  },
  subtitle: {
    th: 'สถานีสัญญาณรถไฟร้าง · โทรศัพท์หมุนที่ตัดสายแล้ว · เสียงที่รอคำตอบมา 12 ปี',
    en: 'The Abandoned Signal Box · A Disconnected Rotary Phone · Twelve Years Waiting on the Line',
  },
  tagline: {
    th: 'เมื่อสายโทรศัพท์ที่ถูกตัดขาดไปแล้วดังขึ้น — จงฟังให้ดีว่าเสียงปลายสายกำลังถามหาใคร',
    en: 'When a severed telephone line rings at midnight, listen closely before lifting the receiver.',
  },
  shortDescription: {
    th: 'กลุ่มผู้เดินทางติดหมอกหนายามดึกภายในสถานีสัญญาณรถไฟร้างบ้านหิน ซึ่งนายสถานีหายตัวไปเมื่อ 12 ปีก่อน คืนนี้โทรศัพท์หมุนสีดำที่ไม่มีสายไฟกลับดังขึ้นพร้อมเสียงที่รู้จักความลับของทุกคน',
    en: 'Stranded by midnight fog inside Ban Hin’s abandoned railway signal box — where the night dispatcher vanished twelve years ago — a severed black rotary phone begins to ring with voices echoing your own buried promises.',
  },
  fullBackground: {
    th: 'วันที่ 19 ตุลาคม ค.ศ. 2014 เวลา 00:17 น. ขบวนรถด่วนสายเหนือเกือบชนกันเพราะสัญญาณประแจรางขัดข้อง นายสถานีสมพงษ์หายตัวไปจากป้อมควบคุมในคืนนั้นโดยทิ้งไว้เพียงบันทึกโทรเลขไม่สมบูรณ์ สิบสองปีต่อมา คืนวันที่ 19 ตุลาคม เช่นเดียวกัน กลุ่มคนที่มีสายสัมพันธ์ลึกลับกับเหตุการณ์คืนนั้นมาติดหมอกอยู่ในสถานีร้างแห่งนี้ และโทรศัพท์หมุนที่สายถูกตัดขาดเริ่มส่งเสียงกริ่ง',
    en: 'On October 19, 2014 at 00:17, an express train nearly derailed at Ban Hin Junction. Night dispatcher Sompong vanished from the signal box, leaving an unfinished telegraph strip. Twelve years to the hour, fog traps a group linked to that night inside the derelict station — and the disconnected rotary phone rings.',
  },
  category: 'SUPERNATURAL_MYSTERY',
  secondaryCategories: ['DISAPPEARANCE', 'SURVIVAL_HORROR'],
  coopMode: 'COOPERATIVE',
  difficulty: 'PSYCHOLOGICAL',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedMinutes: 30,
  totalRounds: 4,
  coverArtwork: '/artwork/scenario-dont-answer.jpg',
  ambientTrack: 'signal-station',
  contentWarnings: [
    {
      th: 'ปรากฏการณ์เหนือธรรมชาติ บรรยากาศกดดัน และการหายตัวไปอย่างลึกลับ',
      en: 'Supernatural acoustic phenomena, isolation tension, and mysterious disappearance',
    },
  ],
  truth: {
    scenarioId: 'dont-answer',
    mainIncident: {
      th: 'ไม่มีฆาตกร นายสถานีสมพงษ์ไม่ได้หนีความผิด แต่ถูก "เสียงสะท้อนสัญญาณ" (The Echo) ดึงกักไว้ในห้วงเวลา 00:17 น. เพราะคืนนั้นมีคนสับคันโยกสลับรางเพื่อช่วยรถไฟแต่บันทึกความจริงถูกทำลายจนสมพงษ์ถูกตราหน้าว่าละทิ้งหน้าที่',
      en: 'There was no murderer. Dispatcher Sompong did not flee in guilt — after manually throwing the storm-jammed switch at 00:17 to save the express train, his clearance log was suppressed, trapping an acoustic Echo inside the station until the true 00:17 clearance is acknowledged.',
    },
    causeOfIncident: {
      th: 'กฎของปรากฏการณ์เหนือธรรมชาติ (The Acoustic Echo Law): สถานีบ้านหินบันทึก "คำสัญญาและคำขอความช่วยเหลือที่ไม่เคยได้รับคำตอบ" เมื่อปี 2014 สมพงษ์ลงไปสับรางกลางหมอกจนตกสะพานหินลงลำห้วยลึก และโทรเลขสุดท้ายที่ยืนยันว่าเขาช่วยชีวิตผู้โดยสารทั้งขบวนถูกผู้บริหารสายเดินรถในขณะนั้นซ่อนไว้เพื่อปัดความรับผิดชอบเรื่องรางชำรุด เสียงโทรศัพท์ไม่ได้ตั้งใจทำร้ายใคร — แต่มันต้องการให้คนเป็นรับฟัง "รหัสสัญญาณ 00:17" และคืนความจริงให้เขา',
      en: 'The Law of the Echo: The station’s iron relay coils replay unanswered 00:17 distress calls from 2014. Sompong climbed onto the fog-slick bridge to throw a broken switch by hand — saving hundreds of passengers before slipping into the ravine — while railway supervisors hid his final telegraph to cover up neglected track repairs. The ringing phone is not hunting victims; it demands recognition of Clearance Code 00:17.',
    },
    hasKiller: false,
    culpritCharacterId: null,
    unconsciousKillerType: 'TYPE_D_SUPERNATURAL',
    trueTimeline: [
      {
        id: 'da-tl-1',
        timestamp: '23:55',
        order: 1,
        title: { th: 'แจ้งเตือนรางประแจชำรุดที่ถูกเพิกเฉย', en: 'Ignored Switch-Fault Telegraph' },
        description: {
          th: 'ปี 2014 สมพงษ์ส่งโทรเลขด่วนแจ้งว่ากลไกสับรางไฟฟ้าขัดข้อง แต่ศูนย์ควบคุมสั่งให้เดินรถต่อโดยไม่ส่งช่าง',
          en: 'In 2014, Sompong wired an urgent warning that the electric switch failed; headquarters ordered the express train onward anyway.',
        },
        involvedCharacterIds: ['da-engineer', 'da-supervisor'],
        isCritical: true,
      },
      {
        id: 'da-tl-2',
        timestamp: '00:12',
        order: 2,
        title: { th: 'สายสุดท้ายที่ไม่มีใครรับ', en: 'The Unanswered Final Call' },
        description: {
          th: 'สมพงษ์หมุนโทรศัพท์ขอสัญญาณหยุดขบวนรถฉุกเฉินจากสถานีถัดไป แต่สายสัญญาณถูกพายุตัดและไม่มีใครรับสาย',
          en: 'Sompong cranked the rotary phone to halt the express at the next junction, but storm damage silenced the line.',
        },
        involvedCharacterIds: ['da-daughter', 'da-passenger'],
        isCritical: true,
      },
      {
        id: 'da-tl-3',
        timestamp: '00:17',
        order: 3,
        title: { th: 'สับประแจด้วยมือกลางสะพานหิน', en: 'Manual Switch Throw on the Stone Bridge' },
        description: {
          th: 'สมพงษ์วิ่งฝ่าหมอกลงไปสับคันโยกเหล็กด้วยมือจนขบวนรถด่วนเปลี่ยนรางได้ทันฉิวเฉียด ก่อนลื่นตกตลิ่งลำห้วยหายสาบสูญ',
          en: 'Sompong ran into the fog and threw the heavy manual lever seconds before the express passed safely — then slipped off the wet stone embankment.',
        },
        involvedCharacterIds: ['da-conductor', 'da-historian'],
        isCritical: true,
      },
      {
        id: 'da-tl-4',
        timestamp: '02:00',
        order: 4,
        title: { th: 'การซ่อนม้วนแถบโทรเลขและตราหน้าว่าหลบหนี', en: 'Suppressed Telegraph Tape' },
        description: {
          th: 'ผู้ตรวจการรถไฟเก็บม้วนแถบโทรเลขซ่อนในตู้สัญญาณเพื่อปกปิดความบกพร่องของระบบ แล้วสรุปข่าวว่านายสถานีสมพงษ์เมาสุราและหนีความผิด',
          en: 'A railway supervisor locked away the clearance telegraph tape to cover up neglected maintenance, branding Sompong a deserter.',
        },
        involvedCharacterIds: ['da-supervisor', 'da-medic'],
        isCritical: true,
      },
      {
        id: 'da-tl-5',
        timestamp: '00:17 (12 ปีต่อมา)',
        order: 5,
        title: { th: 'คืนครบรอบ 12 ปี — เสียงสะท้อนของสายที่ถูกตัด', en: 'Twelfth Anniversary — The Severed Line Rings' },
        description: {
          th: 'โทรศัพท์หมุนที่ตัดสายแล้วดังขึ้นเมื่อผู้เกี่ยวข้องกลับมารวมตัวกัน หากตอบรับด้วยรหัสสัญญาณที่ถูกต้อง เสียงสะท้อนจะสงบลงและหมอกจะเปิดทาง',
          en: 'The severed phone rings as witnesses reunite. Answering with the verified 00:17 clearance code quiets the Echo and clears the fog.',
        },
        involvedCharacterIds: ['da-daughter', 'da-engineer', 'da-medium'],
        isCritical: true,
      },
    ],
    reconciliationNotes: [
      {
        cardId: 'da-mem-daughter',
        perceivedDetail: {
          th: 'แพรวาจำได้ว่าพ่อทิ้งป้อมสัญญาณหนีไปเพราะเธอได้ยินผู้ใหญ่คุยกันว่าพ่อทำรถไฟเกือบตกราง',
          en: 'Praewa grew up remembering her father fled in disgrace after nearly derailing the train.',
        },
        actualTruth: {
          th: 'พ่อของเธอคือวีรบุรุษที่สละชีวิตลงไปสับรางด้วยมือเพื่อช่วยผู้โดยสารทั้งขบวน',
          en: 'Her father was a hero who gave his life manually throwing the switch to save every passenger.',
        },
        causeOfDiscrepancy: {
          th: 'รายงานเท็จของศูนย์ควบคุมเมื่อ 12 ปีก่อนบิดเบือนความทรงจำวัยเด็กของเธอ',
          en: 'The falsified 2014 inquiry distorted her childhood memory.',
        },
      },
      {
        cardId: 'da-mem-passenger',
        perceivedDetail: {
          th: 'ก้องจำได้ว่าเสียงกระชากของขบวนรถตอน 00:17 น. เกิดจากนายสถานีสับรางผิดพลาด',
          en: 'Kong remembers the violent midnight lurch at 00:17 as a reckless switching error.',
        },
        actualTruth: {
          th: 'แรงกระชากนั้นคือการเปลี่ยนเข้าทางเบี่ยงฉุกเฉินที่ช่วยไม่ให้ขบวนรถชนกับรถสินค้าที่จอดเสียข้างหน้า',
          en: 'That jolt diverted the express away from a stalled freight train directly ahead.',
        },
        causeOfDiscrepancy: {
          th: 'ผู้โดยสารในตู้โดยสารมองไม่เห็นรถสินค้าที่จอดปิดไฟอยู่ในม่านหมอก',
          en: 'Passengers inside lit carriages never saw the dark stalled freight train in the mist.',
        },
      },
      {
        cardId: 'da-mem-medium',
        perceivedDetail: {
          th: 'อัญชันรู้สึกว่าเสียงโทรศัพท์กำลังล่อให้คนรับสายเพื่อเอาชีวิตไปแทนที่นายสถานี',
          en: 'Anchan senses the ringing telephone is a predatory curse seeking a replacement soul.',
        },
        actualTruth: {
          th: 'ปรากฏการณ์สะท้อนเป็นเพียงการวนซ้ำของรหัสโทรเลขที่ไม่ได้รับการยืนยัน ไม่ใช่วิญญาณอาฆาต',
          en: 'The Echo is an unresolved acoustic imprint awaiting acknowledgment, not a vengeful entity.',
        },
        causeOfDiscrepancy: {
          th: 'ความหวาดกลัวในความมืดทำให้ตีความเสียงเตือนซ้ำ ๆ เป็นคำสาปมรณะ',
          en: 'Terror in the dark made a desperate distress loop feel like malice.',
        },
      },
    ],
    hiddenConnections: [
      {
        id: 'da-hc-clearance',
        evidenceIds: ['da-ev-telegraph', 'da-ev-lever'],
        title: { th: 'หลักฐานการสับรางช่วยชีวิตเวลา 00:17 น.', en: 'Proof of the 00:17 Life-Saving Switch' },
        insight: {
          th: 'แถบโทรเลขเตือนรางเสีย + รอยเลือดและสนิมบนคันโยกประแจเหล็กพิสูจน์ว่าสมพงษ์ไม่ได้หนี แต่ช่วยชีวิตผู้โดยสารทั้งขบวน!',
          en: 'The hidden fault telegraph plus cloth fibers on the manual iron lever prove Sompong saved the entire express train!',
        },
        unlocksFlag: 'VERIFIED_HEROIC_SWITCH',
      },
      {
        id: 'da-hc-code',
        evidenceIds: ['da-ev-logbook', 'da-ev-coil'],
        title: { th: 'รหัสตอบรับสัญญาณ 00:17 — "รางเบี่ยงปลอดภัย"', en: 'Clearance Code 00:17 — "Track Clear"' },
        insight: {
          th: 'สมุดเวรกับขดลวดรีเลย์ระบุรหัสยืนยันที่สมพงษ์รอฟังมา 12 ปี: "ขบวน 109 ผ่านปลอดภัย 00:17"',
          en: 'The duty log and magnetized relay coil reveal the exact confirmation Sompong died waiting to hear: "Express 109 Clear at 00:17."',
        },
        unlocksFlag: 'UNLOCKED_CLEARANCE_CODE',
      },
    ],
    relationships: [
      {
        fromCharacterId: 'da-daughter',
        toCharacterId: 'da-supervisor',
        label: { th: 'สงสัยว่าอดีตผู้ตรวจการปกปิดเรื่องของพ่อ', en: 'Suspects the former supervisor buried her father’s truth' },
        isHidden: true,
      },
      {
        fromCharacterId: 'da-passenger',
        toCharacterId: 'da-conductor',
        label: { th: 'ผู้รอดชีวิตจากขบวนรถด่วน 109 คืนเดียวกัน', en: 'Both survived Express 109 that night' },
        isHidden: false,
      },
    ],
    fullExplanation: {
      th: 'สถานีบ้านหินไม่ได้ถูกสาปโดยปีศาจ แต่กักเก็บเสียงสะท้อนของนายสถานีสมพงษ์ผู้สละชีวิตสับประแจรางด้วยมือในเวลา 00:17 น. แล้วถูกปกปิดความจริงมานาน 12 ปี เมื่อผู้รอดชีวิตและลูกสาวร่วมกันค้นพบแถบโทรเลขที่ถูกซ่อนและตอบรับสายด้วยคำยืนยันว่า "ขบวน 109 ผ่านปลอดภัย" สายโทรศัพท์ที่ถูกตัดจึงเงียบลงตลอดกาล',
      en: 'Ban Hin Station held no monster — only the lingering distress Echo of Dispatcher Sompong, who died throwing a manual switch at 00:17 while bureaucrats buried his clearance strip. Once the living uncover the suppressed tape and answer the severed line with "Express 109 cleared safely," the twelve-year loop finally breaks.',
    },
    unresolvedQuestions: [
      {
        th: 'หากไม่มีใครเดินเข้ามาในสถานีคืนนี้ โทรศัพท์เครื่องนั้นจะยังคงดังอยู่ทุกวันที่ 19 ตุลาคม ไปอีกนานเท่าใด?',
        en: 'Had nobody sheltered here tonight, how many more Octobers would that disconnected bell have rung?',
      },
    ],
    alternativeInterpretations: [
      {
        th: 'นักฟิสิกส์อาจอธิบายว่าเป็นสนามแม่เหล็กตกค้างในขดลวดรีเลย์โบราณผสมกับความรู้สึกผิดร่วมของคนทั้งกลุ่ม — แต่ไม่มีใครอธิบายได้ว่าเสียงปลายสายรู้ชื่อจริงของทุกคนได้อย่างไร',
        en: 'Skeptics might blame residual electromagnetism in old relay coils and shared guilt — yet nothing rational explains how the voice knew every stranger’s secret.',
      },
    ],
  },
  characters: [
    {
      id: 'da-daughter',
      priority: 1,
      archetype: { th: 'ลูกสาวนายสถานีผู้หายสาบสูญ', en: 'The Dispatcher’s Daughter' },
      name: { th: 'แพรวา บ้านหิน', en: 'Praewa of Ban Hin' },
      age: 24,
      portrait: 'HEIR',
      background: {
        th: 'เดินทางกลับมาที่สถานีร้างในคืนครบรอบ 12 ปีเพื่อหาความจริงว่าพ่อของเธอหายไปไหน',
        en: 'Returned to the derelict station on the 12th anniversary seeking what really happened to her father.',
      },
      personality: {
        th: 'มุ่งมั่น อ่อนไหวต่อเสียงสัญญาณรถไฟ',
        en: 'Determined, haunted by railway bells.',
      },
      knownInformation: {
        th: 'จำเสียงโทรศัพท์หมุนในสถานีได้แม่นยำ และพกกุญแจตู้เวรเก่าของพ่อติดตัวมา',
        en: 'Recognizes the exact cadence of the rotary ring and carries her father’s old locker key.',
      },
      specialAbility: {
        name: { th: 'กุญแจตู้เวรนายสถานี', en: 'Dispatcher’s Key' },
        description: {
          th: 'เปิดตรวจสอบตู้เก็บเอกสารสัญญาณและสมุดเวรได้ทันที',
          en: 'Unlocks signal cabinet and duty log leads directly.',
        },
        preferredAction: 'INVESTIGATE',
      },
      characterStory: {
        th: 'ตลอด 12 ปีเธอเติบโตมาพร้อมคำนินทาว่าพ่อทิ้งหน้าที่จนรถไฟเกือบชนกัน',
        en: 'For twelve years she lived under whispers that her father abandoned his post.',
      },
      secret: {
        id: 'da-sec-daughter',
        title: { th: 'เป็นคนนัดทุกคนให้มาพบกันที่สถานีนี้ผ่านจดหมายนิรนาม', en: 'Summoned Everyone via Anonymous Letters' },
        description: {
          th: 'แพรวาเชิญผู้เกี่ยวข้องกับขบวน 109 มายังสถานีคืนนี้เพราะหวังจะได้ยินความจริงจากปากพยาน ไม่ได้คาดคิดว่าจะเกิดปรากฏการณ์เหนือธรรมชาติ',
          en: 'Praewa anonymously invited survivors and staff of Express 109 here hoping for answers — never expecting the severed phone to ring.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_PRAEWA_REVEALED',
        revealImpact: {
          th: 'คลายความหวาดระแวงว่ามีใครวางกับดักสังหารกลุ่ม และรวมใจทุกคนให้ช่วยกันค้นหาความจริง',
          en: 'Dispels fears of a trap and rallies the group around solving 2014.',
        },
      },
      hiddenCondition: {
        type: 'FALSE_MEMORY',
        playerVisibleTitle: { th: 'เสียงนินทาที่กลบความทรงจำวัยเด็ก', en: 'Whispers Over Childhood Memory' },
        playerVisibleDescription: {
          th: 'คุณไม่แน่ใจว่าพ่อของคุณหนีไปจริง หรือเกิดเหตุร้ายขึ้นบนรางรถไฟกันแน่',
          en: 'You still agonize over whether your father fled in shame or fell on the tracks.',
        },
        truthExplanation: {
          th: 'พ่อของแพรวาคือผู้ช่วยชีวิตทุกคนในขบวนรถ 109',
          en: 'Praewa’s father died saving every soul aboard Express 109.',
        },
        mechanicalEffect: {
          th: 'การค้นพบแถบโทรเลขและคันโยกจะปลดล็อกความจริงทั้งหมด',
          en: 'Uncovering the telegraph tape and lever reveals the full truth.',
        },
      },
      objective: {
        id: 'da-obj-daughter',
        title: { th: 'คืนศักดิ์ศรีให้พ่อและปิดวงจรเสียงสะท้อน', en: 'Restore Your Father’s Honor & End the Loop' },
        description: {
          th: 'ค้นพบรหัสสัญญาณ 00:17 และรับสายอย่างถูกต้อง',
          en: 'Unlock the 00:17 clearance code and resolve the Echo.',
        },
        requiredFlag: 'UNLOCKED_CLEARANCE_CODE',
      },
      fallbackPostIncidentRole: 'MESSAGE_SENDER',
      npcSummary: {
        th: 'แฟ้มแพรวา: ลูกสาวนายสถานีสมพงษ์ ถือสมุดรหัสสัญญาณประจำสถานีบ้านหินติดตัวมาด้วย',
        en: 'Praewa’s File: Dispatcher Sompong’s daughter, carrying the station’s old signal reference.',
      },
    },
    {
      id: 'da-supervisor',
      priority: 2,
      archetype: { th: 'อดีตผู้ตรวจการสายเดินรถ', en: 'The Retired Supervisor' },
      name: { th: 'สุชาติ รางเหล็ก', en: 'Suchart the Supervisor' },
      age: 61,
      portrait: 'LAWYER',
      background: {
        th: 'อดีตหัวหน้าศูนย์ควบคุมที่เซ็นอนุมัติรายงานปิดคดีการหายตัวไปเมื่อปี 2014',
        en: 'Former railway operations supervisor who signed off on the 2014 inquiry.',
      },
      personality: {
        th: 'เคร่งขรึม หวาดกลัวเสียงกริ่งโทรศัพท์มากที่สุดในห้อง',
        en: 'Stern, visibly shaken every time the rotary bell rings.',
      },
      knownInformation: {
        th: 'รู้ว่าสายโทรศัพท์ของสถานีถูกตัดขาดออกจากเสาหลักไปตั้งแต่ปี 2016 แล้ว',
        en: 'Knows for a fact the station’s copper lines were physically cut from the poles in 2016.',
      },
      specialAbility: {
        name: { th: 'อ่านรหัสโทรเลขเดินรถ', en: 'Telegraph Cipher Reading' },
        description: {
          th: 'เชื่อมโยงข้อมูลสมุดเวรกับรหัสขดลวดสัญญาณได้อย่างแม่นยำ',
          en: 'Decodes railway clearance logs and relay coils.',
        },
        preferredAction: 'CONNECT_EVIDENCE',
      },
      characterStory: {
        th: 'สุชาติรู้ว่าตัวเองสั่งปฏิเสธงบซ่อมประแจรางบ้านหินในปี 2014 จึงซ่อนแถบโทรเลขเตือนภัยไว้ในตู้เหล็กหลังเกิดเหตุ',
        en: 'Suchart denied the switch repair budget in 2014 and locked away Sompong’s warning tape afterward.',
      },
      secret: {
        id: 'da-sec-supervisor',
        title: { th: 'ซ่อนม้วนแถบโทรเลขเตือนรางเสียปี 2014', en: 'Buried the 2014 Fault Telegraph Tape' },
        description: {
          th: 'สุชาติเป็นคนซ่อนแถบโทรเลขที่พิสูจน์ว่าสมพงษ์แจ้งเตือนรางชำรุดล่วงหน้าและยอมรับผิดชอบต่อการปล่อยขบวน 109 วิ่งฝ่าหมอก',
          en: 'Suchart hid the telegraph tape proving Sompong warned headquarters about the broken switch — blaming Sompong to hide his own negligence.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_SUCHART_REVEALED',
        revealImpact: {
          th: 'ชี้ตำแหน่งตู้ลับที่เก็บแถบโทรเลขและช่วยยุติเสียงสะท้อนได้ทันที!',
          en: 'Pinpoints the hidden telegraph tape and calms the station’s Echo!',
        },
      },
      hiddenCondition: {
        type: 'EMOTIONAL_CONFLICT',
        playerVisibleTitle: { th: 'เสียงเรียกชื่อจากปลายสาย', en: 'Your Name on the Severed Line' },
        playerVisibleDescription: {
          th: 'ทุกครั้งที่โทรศัพท์ดัง คุณได้ยินเสียงกระซิบผ่านลำโพงพูดถึง "แถบกระดาษในตู้เหล็ก"',
          en: 'Whenever the phone rings, a static whisper mentions "the paper tape inside the iron box."',
        },
        truthExplanation: {
          th: 'เสียงสะท้อนย้ำเตือนให้สุชาติเปิดเผยแถบโทรเลขที่ซ่อนไว้',
          en: 'The Echo repeats until Suchart releases the suppressed telegraph.',
        },
        mechanicalEffect: {
          th: 'การสารภาพความลับของคุณเป็นกุญแจสำคัญในการเอาชีวิตรอดร่วมกัน',
          en: 'Confessing your secret directly aids everyone’s survival.',
        },
      },
      objective: {
        id: 'da-obj-supervisor',
        title: { th: 'ไถ่บาปคืนความจริงให้สมพงษ์', en: 'Atone by Restoring the Record' },
        description: {
          th: 'เปิดเผยแถบโทรเลขและพาทุกคนออกจากสถานีอย่างปลอดภัย',
          en: 'Verify the heroic switch and survive the night.',
        },
        requiredFlag: 'VERIFIED_HEROIC_SWITCH',
      },
      fallbackPostIncidentRole: 'EVIDENCE_HOLDER',
      npcSummary: {
        th: 'แฟ้มสุชาติ: รู้รหัสเปิดตู้เหล็กเก็บแถบโทรเลขเก่าที่ซ่อนบันทึกคืนวันที่ 19 ตุลาคม 2014 ไว้',
        en: 'Suchart’s File: Knows the iron cabinet storing the suppressed October 19, 2014 telegraph tape.',
      },
    },
    {
      id: 'da-engineer',
      priority: 3,
      archetype: { th: 'วิศวกรระบบสัญญาณ', en: 'The Signal Engineer' },
      name: { th: 'ปกรณ์ สายสัญญาณ', en: 'Pakorn the Engineer' },
      age: 37,
      portrait: 'DOCTOR',
      background: {
        th: 'วิศวกรโทรคมนาคมที่เคยออกแบบแผงรีเลย์ของสายเหนือ และมาตรวจสอบการรื้อถอนสถานี',
        en: 'Telecom engineer inspecting the station’s relay board before demolition.',
      },
      personality: {
        th: 'ยึดเหตุผลทางวิทยาศาสตร์ แต่งุนงงกับกระแสไฟที่เกิดขึ้นเองในขดลวด',
        en: 'Rationalist bewildered by phantom voltage surging through dead coils.',
      },
      knownInformation: {
        th: 'วัดพบคลื่นความถี่ประหลาดที่เกิดซ้ำทุก 17 นาทีรอบแผงสัญญาณโทรเลข',
        en: 'Measured phantom acoustic voltage pulsing across the relay board every 17 minutes.',
      },
      specialAbility: {
        name: { th: 'ปรับเทียบขดลวดรีเลย์', en: 'Relay Calibration' },
        description: {
          th: 'เชื่อมโยงหลักฐานทางเทคนิคเพื่อถอดรหัสเสียงสะท้อน',
          en: 'Connects technical evidence to decode the acoustic loop.',
        },
        preferredAction: 'CONNECT_EVIDENCE',
      },
      characterStory: {
        th: 'ปกรณ์คือคนที่เคยเขียนรายงานเตือนว่าประแจรางบ้านหินเสื่อมสภาพ แต่ยอมเซ็นผ่านตามคำสั่งหัวหน้า',
        en: 'Pakorn originally drafted the switch-wear report in 2014 but signed off under pressure.',
      },
      secret: {
        id: 'da-sec-engineer',
        title: { th: 'เซ็นรับรองความปลอดภัยรางทั้งที่รู้ว่าชำรุด', en: 'Signed Off on a Failing Switch' },
        description: {
          th: 'ปกรณ์ยอมเซ็นใบตรวจสภาพประแจรางในปี 2014 เพราะกลัวตกงาน ทำให้กลไกไฟฟ้าค้างในคืนพายุ',
          en: 'Pakorn approved the worn relay in 2014 under managerial pressure.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_PAKORN_REVEALED',
        revealImpact: {
          th: 'ช่วยให้ทุกคนเข้าใจว่าเหตุการณ์ปี 2014 เกิดจากความบกพร่องเชิงระบบ ไม่ใช่ความผิดของสมพงษ์',
          en: 'Confirms the 2014 failure was systemic negligence, not Sompong’s fault.',
        },
      },
      hiddenCondition: {
        type: 'HIDDEN_MESSAGE',
        playerVisibleTitle: { th: 'จังหวะรหัสมอร์สในเสียงซ่า', en: 'Morse Pulse in the Static' },
        playerVisibleDescription: {
          th: 'คุณฟังออกว่าเสียงซ่าในโทรศัพท์ไม่ใช่เสียงรบกวนธรรมดา แต่มันย้ำตัวเลข 1-0-9 และ 0-0-1-7 ซ้ำ ๆ',
          en: 'You recognize Morse rhythm inside the line static repeating 1-0-9 and 0-0-1-7.',
        },
        truthExplanation: {
          th: 'คือหมายเลขขบวนรถด่วน 109 และเวลา 00:17 น. ที่สมพงษ์ช่วยชีวิตไว้',
          en: 'It spells Express Train 109 and 00:17 — the moment Sompong saved the train.',
        },
        mechanicalEffect: {
          th: 'ใช้ข้อมูลรหัสมอร์สช่วยถอดรหัสตอบรับสายโทรศัพท์',
          en: 'Use the Morse numbers to reconstruct the clearance response.',
        },
      },
      objective: {
        id: 'da-obj-engineer',
        title: { th: 'ถอดรหัสคลื่นสัญญาณให้สมบูรณ์', en: 'Decode the Phantom Relay Signal' },
        description: {
          th: 'ปลดล็อกรหัสยืนยัน 00:17 บนกระดานสืบสวน',
          en: 'Verify the 00:17 clearance code connection.',
        },
        requiredFlag: 'UNLOCKED_CLEARANCE_CODE',
      },
      fallbackPostIncidentRole: 'OBSERVER',
      npcSummary: {
        th: 'บันทึกวิศวกรปกรณ์: เสียงซ่าในแผงรีเลย์ส่งรหัสมอร์สซ้ำเลขขบวน 109 และเวลา 00:17',
        en: 'Pakorn’s File: Relay static repeats Morse digits 109 and 00:17.',
      },
    },
    {
      id: 'da-passenger',
      priority: 4,
      archetype: { th: 'ผู้รอดชีวิตจากขบวน 109', en: 'Survivor of Express 109' },
      name: { th: 'ก้องภพ สายเหนือ', en: 'Kongphop the Survivor' },
      age: 35,
      portrait: 'WITNESS',
      background: {
        th: 'ผู้โดยสารตู้หน้าสุดของขบวนรถด่วน 109 คืนวันที่ 19 ตุลาคม 2014 ที่รอดตายมาได้หวุดหวิด',
        en: 'Front-carriage passenger aboard Express 109 on October 19, 2014.',
      },
      personality: {
        th: 'กล้าหาญ ชอบลงมือสำรวจพื้นที่จริงแม้ท่ามกลางหมอกหนา',
        en: 'Courageous, willing to step out onto the foggy tracks.',
      },
      knownInformation: {
        th: 'จำเสียงตะเกียงสัญญาณสีเขียวและเงาคนยืนโหนคันโยกเหล็กข้างรางตอนรถไฟแล่นผ่านได้ติดตา',
        en: 'Still remembers a solitary figure gripping the trackside iron lever with a green lantern as the train roared past.',
      },
      specialAbility: {
        name: { th: 'สำรวจแนวดินสะพานหิน', en: 'Trackside Search' },
        description: {
          th: 'ตรวจสอบร่องรอยภายนอกป้อมสัญญาณและประแจรางได้ปลอดภัย',
          en: 'Inspects exterior trackside leads safely.',
        },
        preferredAction: 'FOLLOW_LEAD',
      },
      characterStory: {
        th: 'ก้องภพเคยไม่กล้าไปให้การต่อคณะกรรมการปี 2014 เพราะไม่อยากยุ่งเรื่องคดีความ และรู้สึกผิดมาตลอด',
        en: 'Kongphop stayed silent during the 2014 inquiry to avoid legal trouble and has regretted it ever since.',
      },
      secret: {
        id: 'da-sec-passenger',
        title: { th: 'เห็นนายสถานีสับประแจช่วยขบวนรถแต่ไม่เคยไปเป็นพยาน', en: 'Saw Sompong Save the Train Yet Stayed Silent' },
        description: {
          th: 'ก้องภพเห็นสมพงษ์โหนคันโยกรางกลางหมอกด้วยตาตัวเองตอน 00:17 น. แต่ตอนนั้นไม่เคยออกมาแก้ต่างให้เขา',
          en: 'Kongphop personally saw Sompong throw the switch at 00:17 yet never testified to clear his name.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_KONG_REVEALED',
        revealImpact: {
          th: 'ยืนยันพยานบุคคลโดยตรงว่าสมพงษ์อยู่ประจำจุดสับรางในวินาทีชีวิต!',
          en: 'Provides direct eyewitness proof that Sompong stood at the manual switch!',
        },
      },
      hiddenCondition: {
        type: 'FRAGMENTED_MEMORY',
        playerVisibleTitle: { th: 'แรงกระชากกลางม่านหมอก', en: 'The Midnight Jolt in Fog' },
        playerVisibleDescription: {
          th: 'คุณจำแรงกระชากของขบวนรถได้อย่างแม่นยำ แต่ไม่เคยรู้เลยว่าเบื้องหน้ามีรถสินค้าจอดเสียขวางอยู่',
          en: 'You remember the violent lurch onto the siding, unaware a dark freight train stalled straight ahead.',
        },
        truthExplanation: {
          th: 'แรงกระชากนั้นคือการเบี่ยงรางที่ช่วยชีวิตผู้โดยสารทั้งขบวน',
          en: 'That jolt diverted Express 109 away from catastrophic collision.',
        },
        mechanicalEffect: {
          th: 'คำให้การของคุณช่วยยืนยันเหตุการณ์บนสะพานหิน',
          en: 'Your testimony corroborates the stone-bridge lever evidence.',
        },
      },
      objective: {
        id: 'da-obj-passenger',
        title: { th: 'พูดความจริงที่เก็บเงียบมา 12 ปี', en: 'Speak the Truth Held for Twelve Years' },
        description: {
          th: 'เปิดเผยความลับและร่วมยืนยันการสับรางช่วยชีวิต',
          en: 'Reveal your witness testimony and verify the heroic switch.',
        },
        requiredFlag: 'VERIFIED_HEROIC_SWITCH',
      },
      fallbackPostIncidentRole: 'WITNESS',
      npcSummary: {
        th: 'คำให้การก้องภพ: เห็นเงาคนถือไฟเขียวโหนคันโยกเหล็กเปลี่ยนรางให้ขบวน 109 กลางหมอกเวลา 00:17 น.',
        en: 'Kongphop’s File: Saw a lantern-lit figure pull the manual switch for Express 109 at 00:17.',
      },
    },
    {
      id: 'da-medium',
      priority: 5,
      archetype: { th: 'นักบันทึกเสียงลึกลับ', en: 'The Acoustic Researcher' },
      name: { th: 'อัญชัน คลื่นเงียบ', en: 'Anchan the Sound Collector' },
      age: 32,
      portrait: 'STRANGER',
      background: {
        th: 'นักวิจัยเสียงและคติชนวิทยาที่ติดตามปรากฏการณ์เสียงสะท้อนในสถานที่ร้าง',
        en: 'Sound archivist researching residual acoustic phenomena in abandoned infrastructure.',
      },
      personality: {
        th: 'เยือกเย็น ฟังรายละเอียดเสียงได้ลึกซึ้งกว่าคนทั่วไป',
        en: 'Calm, hears subtle layers inside static and silence.',
      },
      knownInformation: {
        th: 'สังเกตว่าทุกครั้งที่สายโทรศัพท์ดัง เข็มนาฬิกาในป้อมสัญญาณจะถอยกลับไปที่ 00:17 น.',
        en: 'Noticed the station clock snaps back to 00:17 every time the phone rings.',
      },
      specialAbility: {
        name: { th: 'วิเคราะห์คลื่นเสียงสะท้อน', en: 'Echo Listening' },
        description: {
          th: 'สังเกตกฎของปรากฏการณ์เหนือธรรมชาติและปกป้องเพื่อนไม่ให้เผลอรับสายผิดเวลา',
          en: 'Protects allies from answering premature phantom rings.',
        },
        preferredAction: 'PROTECT',
      },
      characterStory: {
        th: 'อัญชันเคยบันทึกเสียงสัญญาณรบกวนจากสถานีนี้ได้เมื่อสามปีก่อน และพบว่ามันมีรูปแบบเป็นประโยคคำถามเดียวซ้ำ ๆ',
        en: 'Three years ago Anchan recorded faint audio here repeating one anxious question.',
      },
      secret: {
        id: 'da-sec-medium',
        title: { th: 'เทปบันทึกเสียงเก่า: "ขบวน 109 ผ่านปลอดภัยไหม?"', en: 'Old Tape Recording: "Did 109 Pass Safely?"' },
        description: {
          th: 'เทปที่อัญชันบันทึกไว้เมื่อสามปีก่อนมีเสียงนายสถานีถามซ้ำด้วยความกังวลว่าผู้โดยสารปลอดภัยหรือไม่ — ไม่ใช่เสียงอาฆาตเลย',
          en: 'Anchan’s earlier tape clearly captures a gentle anxious voice asking if Train 109 passed safely — zero malice.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_ANCHAN_REVEALED',
        revealImpact: {
          th: 'พิสูจน์กฎของเสียงสะท้อนว่ามันรอเพียงคำตอบที่ถูกต้อง ไม่ได้ต้องการชีวิตใคร!',
          en: 'Proves the Echo seeks reassurance, not victims!',
        },
      },
      hiddenCondition: {
        type: 'UNRELIABLE_WITNESS',
        playerVisibleTitle: { th: 'ความหวาดกลัวต่อคำสาป', en: 'Dread of an Unseen Curse' },
        playerVisibleDescription: {
          th: 'ในตอนแรกเสียงรบกวนในความมืดทำให้คุณกลัวว่าถ้ารับสายจะมีคนหายตัวไปอีก',
          en: 'At first the static dread makes you fear anyone who lifts the receiver will vanish.',
        },
        truthExplanation: {
          th: 'การรับสายก่อนรู้รหัสจะทำให้ถูกดึงเข้าสู่ภาวะเงียบงัน (Post-Incident Role) แต่การรับสายพร้อมรหัสที่ถูกต้องจะปลดปล่อยทุกคน',
          en: 'Answering blindly traps a voice in silence; answering with the true clearance breaks the loop.',
        },
        mechanicalEffect: {
          th: 'เตือนกลุ่มให้ค้นหารหัส 00:17 ให้ครบก่อนยกหูรับสายครั้งสุดท้าย',
          en: 'Guide the team to verify Code 00:17 before lifting the final call.',
        },
      },
      objective: {
        id: 'da-obj-medium',
        title: { th: 'พิสูจน์กฎแห่งเสียงสะท้อนและพาทุกคนรอด', en: 'Solve the Echo Law & Save Everyone' },
        description: {
          th: 'นำกลุ่มสู่ฉากจบรอดชีวิตหรือเปิดเผยความจริงแท้',
          en: 'Reach Survival or True Revelation.',
        },
        requiredEndingTypes: ['TRUE_REVELATION', 'SURVIVAL'],
      },
      fallbackPostIncidentRole: 'OBSERVER',
      npcSummary: {
        th: 'เทปอัญชัน: เสียงปลายสายถามซ้ำด้วยความห่วงใยว่า "ขบวน 109 ผ่านสะพานหินปลอดภัยหรือไม่?"',
        en: 'Anchan’s Tape: The line repeats anxiously, "Did Express 109 clear the stone bridge safely?"',
      },
    },
    {
      id: 'da-conductor',
      priority: 6,
      archetype: { th: 'อดีตพนักงานห้ามล้อขบวน 109', en: 'Former Train Conductor' },
      name: { th: 'ลุงเจริญ ขบวนด่วน', en: 'Conductor Charoen' },
      age: 63,
      portrait: 'CARETAKER',
      background: {
        th: 'พนักงานรถไฟเก่าแก่ที่อยู่บนขบวน 109 คืนนั้นและรู้จักสมพงษ์เป็นอย่างดี',
        en: 'Veteran conductor aboard Express 109 who knew Sompong as a steadfast friend.',
      },
      personality: {
        th: 'ซื่อตรง มีน้ำใจ และไม่เคยเชื่อข่าวลือว่าสมพงษ์ทิ้งหน้าที่',
        en: 'Stalwart, kindhearted, never believed the slander against Sompong.',
      },
      knownInformation: {
        th: 'ยืนยันว่าคืนนั้นมีขบวนรถสินค้าเสียจอดมืดอยู่บนรางหลักห่างจากสถานีไปเพียง 400 เมตร',
        en: 'Confirms a dark disabled freight train blocked the main line just 400 meters past the junction.',
      },
      specialAbility: {
        name: { th: 'อ่านสมุดเวรสถานี', en: 'Railway Veteran' },
        description: {
          th: 'เข้าใจรหัสเดินรถและช่วยคุ้มครองผู้ร่วมทีม',
          en: 'Protects teammates and reads duty protocols.',
        },
        preferredAction: 'PROTECT',
      },
      characterStory: {
        th: 'ลุงเจริญเดินทางมาวางดอกไม้ที่สะพานหินทุกปีเพราะรู้ว่าสมพงษ์ช่วยชีวิตคนกว่าสามร้อยคนไว้',
        en: 'Charoen lays flowers by the stone bridge every year knowing Sompong saved three hundred lives.',
      },
      secret: {
        id: 'da-sec-conductor',
        title: { th: 'พบกระดุมเสื้อนายสถานีข้างคันโยกเหล็ก', en: 'Found Sompong’s Brass Button by the Lever' },
        description: {
          th: 'ลุงเจริญเคยเก็บกระดุมทองเหลืองของชุดเครื่องแบบสมพงษ์ได้ข้างคันโยกประแจเหล็กบนสะพานหิน',
          en: 'Charoen found a brass uniform button ripped off beside the heavy manual switch lever.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_CHAROEN_REVEALED',
        revealImpact: {
          th: 'ยืนยันหลักฐานกายภาพบนสะพานหินได้อย่างสมบูรณ์',
          en: 'Confirms physical proof of Sompong’s presence at the manual lever.',
        },
      },
      hiddenCondition: {
        type: 'SECRET_OBLIGATION',
        playerVisibleTitle: { th: 'คำสัญญาต่อเพื่อนเก่า', en: 'Promise to an Old Friend' },
        playerVisibleDescription: {
          th: 'คุณสาบานไว้ว่าจะไม่ยอมออกจากสถานีนี้จนกว่าทุกคนจะยอมรับความจริงของสมพงษ์',
          en: 'You vowed never to leave this junction until Sompong’s name is cleared.',
        },
        truthExplanation: {
          th: 'ความซื่อสัตย์ของลุงเจริญเป็นหลักยึดทางใจของกลุ่ม',
          en: 'Charoen’s loyalty anchors the group toward the true answer.',
        },
        mechanicalEffect: {
          th: 'แบ่งปันเรื่องขบวนรถสินค้าที่จอดเสียเพื่อแก้ความเข้าใจผิดของผู้โดยสาร',
          en: 'Share the stalled freight train fact to correct passenger memories.',
        },
      },
      objective: {
        id: 'da-obj-conductor',
        title: { th: 'ประกาศเกียรติคุณของสมพงษ์', en: 'Clear Sompong’s Name' },
        description: {
          th: 'ยืนยันการสับรางช่วยชีวิตและจบเรื่องด้วยการเปิดเผยความจริง',
          en: 'Verify the heroic switch and achieve True Revelation.',
        },
        requiredEndingTypes: ['TRUE_REVELATION'],
      },
      fallbackPostIncidentRole: 'WITNESS',
      npcSummary: {
        th: 'คำให้การลุงเจริญ: ยืนยันว่ามีรถสินค้าจอดเสียบนรางหลัก หากไม่เปลี่ยนรางตอน 00:17 น. ขบวน 109 คงชนยับทั้งขบวน',
        en: 'Charoen’s File: Confirms a stalled freight train blocked the main line; without the 00:17 switch, Express 109 would have collided.',
      },
    },
    {
      id: 'da-historian',
      priority: 7,
      archetype: { th: 'นักข่าวท้องถิ่น', en: 'The Local Chronicler' },
      name: { th: 'เมธา ข่าวเก่า', en: 'Metha the Reporter' },
      age: 39,
      portrait: 'JOURNALIST',
      background: {
        th: 'นักข่าวที่เคยเขียนพาดหัวข่าวปี 2014 ว่านายสถานีหลบหนีความผิด และกลับมาเพื่อแก้ไขข้อผิดพลาดของตน',
        en: 'Reporter who printed the 2014 headline accusing Sompong — returned to make amends.',
      },
      personality: {
        th: 'ช่างซักถาม แบกรับความละอายจากข่าวที่เขียนโดยไม่ตรวจสอบให้ครบ',
        en: 'Inquisitive, haunted by publishing an unverified accusation.',
      },
      knownInformation: {
        th: 'รู้ว่าเอกสารสอบสวนปี 2014 ขาดบันทึกเวลาช่วง 23:50–00:20 น. ไปอย่างมีพิรุธ',
        en: 'Knows the official 2014 dossier mysteriously omitted all telegraph logs from 23:50 to 00:20.',
      },
      specialAbility: {
        name: { th: 'แกะรอยเอกสารหาย', en: 'Archive Digging' },
        description: {
          th: 'ตรวจสอบแฟ้มเอกสารที่ถูกปกปิดได้อย่างรวดเร็ว',
          en: 'Rapidly uncovers concealed archival logs.',
        },
        preferredAction: 'INVESTIGATE',
      },
      characterStory: {
        th: 'เมธาอยากเขียนข่าวแก้ไขความจริงก่อนที่สถานีบ้านหินจะถูกรื้อถอนในสัปดาห์หน้า',
        en: 'Metha wants to publish a retraction before Ban Hin Station is demolished next week.',
      },
      secret: {
        id: 'da-sec-historian',
        title: { th: 'เคยเขียนข่าวใส่ร้ายสมพงษ์ตามคำบอกเล่าศูนย์ควบคุม', en: 'Published the Slanderous 2014 Headline' },
        description: {
          th: 'เมธารับข้อมูลด้านเดียวจากฝ่ายบริหารรถไฟมาตีพิมพ์โดยไม่ลงพื้นที่ตรวจคันโยกประแจราง',
          en: 'Metha printed management’s scapegoat story without ever inspecting the manual switch.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_METHA_REVEALED',
        revealImpact: {
          th: 'ช่วยเปิดโปงความไม่ชอบมาพากลของรายงานปี 2014',
          en: 'Exposes the holes in the 2014 official report.',
        },
      },
      hiddenCondition: {
        type: 'EMOTIONAL_CONFLICT',
        playerVisibleTitle: { th: 'พาดหัวข่าวที่หลอกหลอน', en: 'The Uncorrected Headline' },
        playerVisibleDescription: {
          th: 'คุณกลัวว่าแพรวาจะไม่ให้อภัยหากรู้ว่าคุณคือผู้เขียนข่าวทำลายชื่อเสียงพ่อเธอ',
          en: 'You fear Praewa will never forgive you for writing the headline that ruined her father’s name.',
        },
        truthExplanation: {
          th: 'การยอมรับความผิดและช่วยค้นหาแถบโทรเลขคือทางเดียวในการแก้ไข',
          en: 'Admitting the mistake and finding the telegraph restores the record.',
        },
        mechanicalEffect: {
          th: 'ร่วมมือค้นหาหลักฐานเพื่อยืนยันความจริงของคืนปี 2014',
          en: 'Help uncover and connect the suppressed 2014 evidence.',
        },
      },
      objective: {
        id: 'da-obj-historian',
        title: { th: 'บันทึกความจริงฉบับสมบูรณ์', en: 'Publish the True Record' },
        description: {
          th: 'เปิดเผยความจริงแท้ของคืนวันที่ 19 ตุลาคม 2014',
          en: 'Achieve True Revelation.',
        },
        requiredEndingTypes: ['TRUE_REVELATION'],
      },
      fallbackPostIncidentRole: 'MEMORY_CONTRIBUTOR',
      npcSummary: {
        th: 'บันทึกเมธา: รายงานปี 2014 จงใจตัดบันทึกโทรเลขช่วง 23:50–00:20 น. ออกทั้งหมด',
        en: 'Metha’s File: The 2014 inquiry curiously omitted every telegraph log between 23:50 and 00:20.',
      },
    },
    {
      id: 'da-medic',
      priority: 8,
      archetype: { th: 'เจ้าหน้าที่กู้ภัยท้องถิ่น', en: 'The Local Rescue Medic' },
      name: { th: 'พิมพ์ชนก กู้ภัยเหนือ', en: 'Pimchanok the Medic' },
      age: 34,
      portrait: 'DOCTOR',
      background: {
        th: 'อาสาสมัครกู้ภัยที่เคยร่วมค้นหาสมพงษ์ในลำห้วยหลังคืนเกิดเหตุและมาหลบหมอกในสถานีคืนนี้',
        en: 'Search-and-rescue medic who searched the ravine in 2014 and sheltered from tonight’s fog.',
      },
      personality: {
        th: 'สุขุม มีสติ รับมือภาวะวิกฤตได้ดี',
        en: 'Steady under pressure, focused on keeping everyone alive.',
      },
      knownInformation: {
        th: 'จำได้ว่ากระแสน้ำในลำห้วยใต้สะพานหินคืนปี 2014 เชี่ยวกรากมากจนพัดพาทุกอย่างลงหุบเขา',
        en: 'Recalls the flooded ravine beneath the stone bridge was raging violently that October night.',
      },
      specialAbility: {
        name: { th: 'ดึงสติกลางภาวะวิกฤต', en: 'Crisis Stabilization' },
        description: {
          th: 'ปกป้องเพื่อนร่วมทีมจากผลกระทบของปรากฏการณ์เหนือธรรมชาติ',
          en: 'Protects allies from acoustic anomaly disruption.',
        },
        preferredAction: 'PROTECT',
      },
      characterStory: {
        th: 'พิมพ์ชนกพบไฟฉายสัญญาณสีเขียวที่แตกอยู่บนโขดหินริมห้วยแต่ถูกสั่งไม่ให้บันทึกในรายงาน',
        en: 'Pimchanok found a cracked green signal lantern along the ravine bank in 2014.',
      },
      secret: {
        id: 'da-sec-medic',
        title: { th: 'เก็บตะเกียงสัญญาณสีเขียวจากริมลำห้วยไว้', en: 'Kept the Cracked Green Signal Lantern' },
        description: {
          th: 'เธอเก็บตะเกียงสีเขียวสลักชื่อสมพงษ์ไว้เป็นหลักฐานว่าเขาไม่ได้หนีออกทางถนน แต่ตกลงไปจากสะพานประแจราง',
          en: 'She kept Sompong’s engraved green lantern recovered from the ravine — proving he fell from the switch bridge.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_PIM_REVEALED',
        revealImpact: {
          th: 'ปิดข้อสงสัยเรื่องการหลบหนีโดยสิ้นเชิง',
          en: 'Completely disproves the claim that Sompong fled down the highway.',
        },
      },
      hiddenCondition: {
        type: 'UNKNOWN_INFLUENCE',
        playerVisibleTitle: { th: 'เสียงน้ำไหลใต้พื้นไม้', en: 'Sound of Rushing Water' },
        playerVisibleDescription: {
          th: 'ทุกครั้งที่หมอกหนาขึ้น คุณได้ยินเสียงน้ำเชี่ยวจากสะพานหินดังชัดราวกับยืนอยู่ริมตลิ่ง',
          en: 'Whenever the fog thickens, the roar of the 2014 ravine echoes beneath the floorboards.',
        },
        truthExplanation: {
          th: 'เสียงสะท้อนผูกโยงกับจุดที่สมพงษ์เสียชีวิตใต้สะพานประแจราง',
          en: 'The Echo links the signal box to the stone bridge where Sompong fell.',
        },
        mechanicalEffect: {
          th: 'ปกป้องผู้เล่นที่อาจถูกผลกระทบจากเสียงโทรศัพท์ในรอบที่ 2–3',
          en: 'Protect teammates vulnerable to premature phone rings.',
        },
      },
      objective: {
        id: 'da-obj-medic',
        title: { th: 'พาทุกคนรอดพ้นคืนหมอกอย่างปลอดภัย', en: 'Bring Everyone Out Alive' },
        description: {
          th: 'หลีกเลี่ยงโศกนาฏกรรมและพาทีมสู่ฉากจบที่ปลอดภัย',
          en: 'Reach True Revelation or Survival.',
        },
        requiredEndingTypes: ['TRUE_REVELATION', 'SURVIVAL'],
      },
      fallbackPostIncidentRole: 'OBSERVER',
      npcSummary: {
        th: 'บันทึกพิมพ์ชนก: พบตะเกียงสัญญาณสีเขียวของสมพงษ์แตกอยู่ริมลำห้วยใต้สะพานประแจราง',
        en: 'Pimchanok’s File: Recovered Sompong’s cracked green signal lantern in the ravine under the switch bridge.',
      },
    },
  ],
  cards: [
    {
      id: 'da-evt-1',
      scenarioId: 'dont-answer',
      type: 'ANOMALY',
      title: { th: 'กริ่งโทรศัพท์ที่ไร้สายเชื่อมต่อ', en: 'The Severed Phone Rings' },
      description: {
        th: 'เวลา 00:00 น. โทรศัพท์หมุนสีดำบนโต๊ะควบคุมส่งเสียงกริ่งกังวานทั้งที่สายทองแดงด้านหลังขาดห้อยอยู่กลางอากาศ เข็มนาฬิกาผนังกระตุกหยุดที่ 00:17 น.',
        en: 'At midnight, the black rotary telephone rings clearly despite its severed copper cord dangling loose. The wall clock jerks forward to 00:17.',
      },
      artwork: '/artwork/scenario-dont-answer.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 1,
      archiveCode: 'ANM-01',
      effect: { tensionDelta: 10 },
      relatedEvidenceIds: ['da-ev-coil'],
      relatedTimelineEventIds: ['da-tl-5'],
      isCriticalClue: true,
    },
    {
      id: 'da-ev-coil',
      scenarioId: 'dont-answer',
      type: 'EVIDENCE',
      title: { th: 'แผงขดลวดรีเลย์สัญญาณที่ยังมีไฟสถิต', en: 'Charged Signal Relay Coil' },
      description: {
        th: 'แม้ตัดไฟทั้งสถานีแล้ว แต่ขดลวดรีเลย์ช่อง "รางเบี่ยง 109" ยังสั่นเป็นจังหวะสม่ำเสมอพร้อมรอยสลักรหัส "00:17 — CLEAR?"',
        en: 'Despite dead mains power, Relay Channel "Siding 109" vibrates rhythmically beside an etched inspection tag: "00:17 — CLEAR?"',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 1,
      archiveCode: 'EV-01',
      relatedEvidenceIds: ['da-ev-logbook'],
      relatedTimelineEventIds: ['da-tl-5'],
      isCriticalClue: true,
    },
    {
      id: 'da-ev-telegraph',
      scenarioId: 'dont-answer',
      type: 'EVIDENCE',
      title: { th: 'ม้วนแถบโทรเลขเตือนรางเสีย (23:55 น. ปี 2014)', en: 'Hidden Fault Telegraph Tape (23:55, 2014)' },
      description: {
        th: 'แถบกระดาษโทรเลขที่ถูกซ่อนในตู้เหล็ก: "ถึงศูนย์ควบคุม — ประแจไฟฟ้ารางหลักขัดข้อง ขบวนสินค้าจอดเสียขวางทาง โปรดหยุดขบวน 109 ด่วน!" แต่ศูนย์ควบคุมตอบกลับว่า "เดินรถต่อ"',
        en: 'Suppressed telegraph strip from the iron cabinet: "TO HQ — Electric switch jammed, stalled freight blocking main track. HALT EXPRESS 109!" HQ replied: "PROCEED."',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'LOCKED',
      roundAvailability: 1,
      archiveCode: 'EV-02',
      relatedEvidenceIds: ['da-ev-lever'],
      relatedTimelineEventIds: ['da-tl-1', 'da-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'da-ev-lever',
      scenarioId: 'dont-answer',
      type: 'EVIDENCE',
      title: { th: 'คันโยกประแจเหล็กและเศษผ้าเครื่องแบบบนสะพานหิน', en: 'Manual Switch Lever & Torn Uniform Cuff' },
      description: {
        th: 'คันโยกเหล็กหนักบนสะพานหินยังคงค้างอยู่ในตำแหน่ง "รางเบี่ยงฉุกเฉิน" พร้อมเศษผ้าเครื่องแบบนายสถานีและรอยลื่นลงสู่ตลิ่งลำห้วยด้านล่าง',
        en: 'The heavy iron lever on the foggy stone bridge remains locked in "Emergency Siding" position, snagging a torn dispatcher’s uniform thread above the slick ravine.',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'LOCKED',
      roundAvailability: 1,
      archiveCode: 'EV-03',
      relatedEvidenceIds: ['da-ev-telegraph'],
      relatedTimelineEventIds: ['da-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'da-ev-logbook',
      scenarioId: 'dont-answer',
      type: 'EVIDENCE',
      title: { th: 'สมุดเวรสถานีบ้านหิน หน้าสุดท้าย', en: 'Ban Hin Station Duty Log — Final Page' },
      description: {
        th: 'ลายมือหวัดของสมพงษ์เวลา 00:12 น.: "สายตัดแล้ว ไม่มีใครรับสาย จะวิ่งลงไปสับคันโยกเอง หากใครได้ยินสายนี้ ช่วยยืนยันทีว่า ขบวน 109 ผ่านปลอดภัย 00:17"',
        en: 'Sompong’s hurried 00:12 entry: "Line dead, no answer. Running to pull manual switch myself. If anyone hears the bell, confirm: Express 109 Clear at 00:17."',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'LOCKED',
      roundAvailability: 2,
      archiveCode: 'EV-04',
      relatedEvidenceIds: ['da-ev-coil'],
      relatedTimelineEventIds: ['da-tl-2', 'da-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'da-ev-lantern',
      scenarioId: 'dont-answer',
      type: 'EVIDENCE',
      title: { th: 'ตะเกียงสัญญาณสีเขียวที่แตกร้าว', en: 'Cracked Green Signal Lantern' },
      description: {
        th: 'ตะเกียงไฟเขียวสลักชื่อ "สมพงษ์ — สถานีบ้านหิน" ที่พบใต้สะพานหิน พิสูจน์ว่าเขาตกลงไปหลังสับราง ไม่เคยหลบหนีความผิด',
        en: 'Engraved "Sompong — Ban Hin Station," recovered from the ravine beneath the switch bridge — clearing him of desertion forever.',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'LOCKED',
      roundAvailability: 2,
      archiveCode: 'EV-05',
      relatedEvidenceIds: ['da-ev-lever'],
      relatedTimelineEventIds: ['da-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'da-evt-2',
      scenarioId: 'dont-answer',
      type: 'ANOMALY',
      title: { th: 'เสียงกระซิบจากหูฟังที่ไม่มีใครยก', en: 'Whispers From an Unlifted Receiver' },
      description: {
        th: 'โทรศัพท์ดังขึ้นเป็นครั้งที่สอง แม้ไม่มีใครแตะต้อง เสียงซ่ากลับเล็ดลอดออกมาถามคำเดิม: "สายตัดหรือยัง... ขบวน 109 ผ่านไปได้ไหม..."',
        en: 'The phone rings a second time. Even unlifted, faint static leaks from the earpiece: "Is the line dead... did Express 109 make it through..."',
      },
      artwork: '/artwork/card-anomaly.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 2,
      archiveCode: 'ANM-02',
      effect: { tensionDelta: 8 },
      relatedEvidenceIds: ['da-ev-logbook'],
      relatedTimelineEventIds: ['da-tl-2', 'da-tl-5'],
    },
    {
      id: 'da-crisis-3',
      scenarioId: 'dont-answer',
      type: 'CRISIS',
      title: { th: 'หมอกขาวกลืนประตูสถานี — เสียงสะท้อนตัดการสื่อสาร', en: 'White Fog Seals the Doors — Private Comms Silenced' },
      description: {
        th: 'หมอกหนาทึบปกคลุมกระจกทุกบานจนมองไม่เห็นด้านนอก คลื่นเสียงสะท้อนรบกวนจนไม่อาจส่งข้อความส่วนตัวหรือข้อความนิรนามได้ในรอบนี้',
        en: 'Wall-to-wall fog blanks every window while echoing static drowns out private whispers — private and anonymous messages are blocked this round.',
      },
      artwork: '/artwork/card-anomaly.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 3,
      archiveCode: 'CRS-01',
      effect: {
        tensionDelta: 12,
        crisisRule: 'BLOCK_PRIVATE_MESSAGES',
      },
      relatedEvidenceIds: [],
      relatedTimelineEventIds: ['da-tl-5'],
    },
    {
      id: 'da-evt-4',
      scenarioId: 'dont-answer',
      type: 'EVENT',
      title: { th: 'เวลา 00:17 น. — เสียงกริ่งครั้งสุดท้าย', en: '00:17 — The Final Ring' },
      description: {
        th: 'หลอดไฟทังสเตนเหนือโต๊ะสว่างวาบ โทรศัพท์หมุนสีดำส่งเสียงกริ่งยาวครั้งสุดท้าย ทุกคนต้องตัดสินใจร่วมกันว่าจะยกหูตอบรับด้วยข้อความใด หรือปล่อยให้เสียงดับไปในหมอก',
        en: 'The overhead tungsten bulb flares as the rotary phone begins its final prolonged ring. Decide together how to answer — or whether to stay silent.',
      },
      artwork: '/artwork/scenario-dont-answer.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 4,
      archiveCode: 'EVT-04',
      relatedEvidenceIds: ['da-ev-logbook', 'da-ev-telegraph'],
      relatedTimelineEventIds: ['da-tl-5'],
    },
    // Private Memories & Messages
    {
      id: 'da-mem-daughter',
      scenarioId: 'dont-answer',
      type: 'MEMORY',
      memorySubtype: 'DISTORTED',
      title: { th: 'ความทรงจำ: คำนินทาเรื่องพ่อทิ้งสถานี', en: 'Memory: Rumors of Abandonment' },
      description: {
        th: 'คุณจำภาพผู้ใหญ่ที่โรงเรียนซุบซิบว่าพ่อของคุณทิ้งป้อมสัญญาณหนีไปในคืนพายุ — แต่ในใจคุณรู้ดีว่าพ่อไม่เคยละทิ้งหน้าที่แม้แต่วันเดียว',
        en: 'You remember childhood whispers claiming your father fled his post — yet deep down you never believed he would abandon passengers.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-daughter',
      roundAvailability: 1,
      archiveCode: 'MEM-01',
      relatedEvidenceIds: ['da-ev-logbook', 'da-ev-telegraph'],
      relatedTimelineEventIds: ['da-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'da-mem-supervisor',
      scenarioId: 'dont-answer',
      type: 'MEMORY',
      memorySubtype: 'TRUE',
      title: { th: 'ความทรงจำ: ตู้เหล็กที่ล็อกแถบโทรเลขไว้', en: 'Memory: Locking Away the Telegraph Tape' },
      description: {
        th: 'ตีสองคืนปี 2014 คุณหยิบม้วนแถบโทรเลขเตือนรางเสียของสมพงษ์ซ่อนไว้ในตู้เหล็กใต้แผงควบคุมเพื่อไม่ให้ฝ่ายบริหารต้องรับผิด',
        en: 'At 02:00 in 2014, you locked Sompong’s switch-fault telegraph inside the lower iron cabinet to shield railway management.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-supervisor',
      roundAvailability: 1,
      archiveCode: 'MEM-02',
      relatedEvidenceIds: ['da-ev-telegraph'],
      relatedTimelineEventIds: ['da-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'da-mem-passenger',
      scenarioId: 'dont-answer',
      type: 'MEMORY',
      memorySubtype: 'DISTORTED',
      title: { th: 'ความทรงจำ: แรงกระชากกลางม่านหมอก', en: 'Memory: Violent Jolt in the Mist' },
      description: {
        th: 'คืนนั้นขบวน 109 กระชากเลี้ยวอย่างรุนแรงตอน 00:17 น. จนคุณนึกว่าคนสับรางทำพลาด — แต่ผ่านหน้าต่างคุณเห็นแสงตะเกียงสีเขียวและคนโหนคันโยกอยู่กลางฝน',
        en: 'Express 109 lurched violently at 00:17; you thought the switchman blundered, yet through the window you glimpsed a green lantern at the manual lever.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-passenger',
      roundAvailability: 1,
      archiveCode: 'MEM-03',
      relatedEvidenceIds: ['da-ev-lever', 'da-ev-lantern'],
      relatedTimelineEventIds: ['da-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'da-mem-medium',
      scenarioId: 'dont-answer',
      type: 'MEMORY',
      memorySubtype: 'DISTORTED',
      title: { th: 'ความทรงจำ: คำเตือนเรื่องสายลวง', en: 'Memory: Dread of the Phantom Call' },
      description: {
        th: 'นิทานท้องถิ่นบอกว่าใครรับสายโทรศัพท์ร้างตอนเที่ยงคืนจะเสียเสียงพูดไป — แต่เมื่อฟังเทปเก่าซ้ำ เสียงปลายสายกลับเต็มไปด้วยความห่วงใยไม่ใช่ความอาฆาต',
        en: 'Folklore warns answering a dead station phone steals your voice — yet replaying your old tape reveals anxious care, not hatred.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-medium',
      roundAvailability: 2,
      archiveCode: 'MEM-04',
      relatedEvidenceIds: ['da-ev-coil'],
      relatedTimelineEventIds: ['da-tl-5'],
    },
    {
      id: 'da-msg-morse',
      scenarioId: 'dont-answer',
      type: 'MESSAGE',
      messageSubtype: 'PRIVATE',
      title: { th: 'ถอดรหัสมอร์สจากแผงรีเลย์', en: 'Decoded Relay Morse Pulse' },
      description: {
        th: 'รหัสที่ขดลวดย้ำทุก 17 นาทีคือ: "EXP-109 // 00:17 // WAIT CONFIRMATION"',
        en: 'The relay static repeats every 17 minutes: "EXP-109 // 00:17 // WAIT CONFIRMATION."',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-engineer',
      roundAvailability: 1,
      archiveCode: 'MSG-01',
      relatedEvidenceIds: ['da-ev-coil', 'da-ev-logbook'],
      relatedTimelineEventIds: ['da-tl-5'],
      isCriticalClue: true,
    },
    {
      id: 'da-msg-freight',
      scenarioId: 'dont-answer',
      type: 'MESSAGE',
      messageSubtype: 'PRIVATE',
      title: { th: 'บันทึกเดินรถสินค้าที่จอดเสีย', en: 'Stalled Freight Train Dispatch Note' },
      description: {
        th: 'ลุงเจริญยืนยันว่ามีรถสินค้าบรรทุกหินจอดเครื่องดับอยู่บนรางหลักห่างจากป้อม 400 เมตร การเปลี่ยนรางตอน 00:17 น. ช่วยชีวิตผู้โดยสาร 312 คนไว้',
        en: 'Conductor Charoen confirms a dead stone-freight train sat 400m ahead on the main line; the 00:17 switch saved 312 lives.',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-conductor',
      roundAvailability: 2,
      archiveCode: 'MSG-02',
      relatedEvidenceIds: ['da-ev-telegraph', 'da-ev-lever'],
      relatedTimelineEventIds: ['da-tl-1', 'da-tl-3'],
    },
    {
      id: 'da-msg-press',
      scenarioId: 'dont-answer',
      type: 'MESSAGE',
      messageSubtype: 'UNVERIFIED',
      title: { th: 'สำเนาข่าวปี 2014 ที่ตัดช่วงเวลาหายไป', en: 'Redacted 2014 Inquiry Excerpt' },
      description: {
        th: 'ในแฟ้มสอบสวนอย่างเป็นทางการ บันทึกตั้งแต่ 23:50 ถึง 00:20 น. ถูกขีดฆ่าว่า "ไม่พบข้อมูล" ทั้งที่สมุดเวรสถานีต้องลงเวลาทุก 15 นาที',
        en: 'In the official 2014 report, every log from 23:50 to 00:20 was redacted as "Unavailable" despite mandatory 15-minute entries.',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-historian',
      roundAvailability: 2,
      archiveCode: 'MSG-03',
      relatedEvidenceIds: ['da-ev-telegraph', 'da-ev-logbook'],
      relatedTimelineEventIds: ['da-tl-4'],
    },
    {
      id: 'da-msg-ravine',
      scenarioId: 'dont-answer',
      type: 'MESSAGE',
      messageSubtype: 'PRIVATE',
      title: { th: 'แผนที่จุดพบตะเกียงใต้สะพานหิน', en: 'Ravine Recovery Map' },
      description: {
        th: 'พิมพ์ชนกเก็บพิกัดจุดพบตะเกียงสีเขียวของสมพงษ์ใต้ตลิ่งสะพานประแจราง ซึ่งตรงกับจุดที่เขาตกลงไปหลังสับคันโยกสำเร็จ',
        en: 'Pimchanok marked the exact ravine bend where Sompong’s green lantern was recovered below the manual switch.',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-medic',
      roundAvailability: 2,
      archiveCode: 'MSG-04',
      relatedEvidenceIds: ['da-ev-lantern', 'da-ev-lever'],
      relatedTimelineEventIds: ['da-tl-3'],
    },
    {
      id: 'da-msg-echo-last',
      scenarioId: 'dont-answer',
      type: 'MESSAGE',
      messageSubtype: 'LAST_MESSAGE',
      title: { th: 'เสียงชัดถ้อยคำจากขดลวดรีเลย์', en: 'Clear Voice Through the Relay' },
      description: {
        th: 'ท่ามกลางความเงียบ เสียงอ่อนโยนของนายสถานีดังขึ้นชัดเจน: "ขอเพียงใครสักคนบอกที... ลูกสาวฉันกับผู้โดยสารขบวน 109 ปลอดภัยดีใช่ไหม?"',
        en: 'Through the silence, a gentle voice breaks clearly: "Just tell me... my daughter and the passengers on Express 109 — are they safe?"',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'da-daughter',
      roundAvailability: 3,
      archiveCode: 'MSG-05',
      relatedEvidenceIds: ['da-ev-logbook'],
      relatedTimelineEventIds: ['da-tl-5'],
      isCriticalClue: true,
    },
  ],
  leads: [
    {
      id: 'da-lead-iron-box',
      title: { th: 'งัดเปิดตู้เหล็กใต้แผงควบคุมโทรเลข', en: 'Open the Lower Iron Telegraph Cabinet' },
      description: {
        th: 'ตรวจหาเอกสารและแถบโทรเลขที่หายไปจากรายงานปี 2014',
        en: 'Search for the missing 2014 telegraph tapes.',
      },
      availableFromRound: 1,
      unlocksCardId: 'da-ev-telegraph',
      setsFlag: 'FOUND_TELEGRAPH_TAPE',
      requiredAction: 'INVESTIGATE',
    },
    {
      id: 'da-lead-bridge',
      title: { th: 'เดินฝ่าหมอกออกไปตรวจคันโยกประแจเหล็กบนสะพานหิน', en: 'Inspect the Manual Lever on the Stone Bridge' },
      description: {
        th: 'ตรวจสอบตำแหน่งคันโยกรางและร่องรอยคืนวันที่ 19 ตุลาคม 2014',
        en: 'Check the manual switch position and physical traces on the bridge.',
      },
      availableFromRound: 1,
      unlocksCardId: 'da-ev-lever',
      setsFlag: 'FOUND_MANUAL_LEVER',
      requiredAction: 'FOLLOW_LEAD',
    },
    {
      id: 'da-lead-locker',
      title: { th: 'ไขตู้เวรนายสถานีด้วยกุญแจเก่าของสมพงษ์', en: 'Unlock Sompong’s Duty Locker' },
      description: {
        th: 'อ่านบันทึกหน้าสุดท้ายก่อนสัญญาณโทรศัพท์ถูกตัด',
        en: 'Read the final station logbook entry before the line went dead.',
      },
      availableFromRound: 2,
      unlocksCardId: 'da-ev-logbook',
      setsFlag: 'FOUND_STATION_LOGBOOK',
      requiredAction: 'INVESTIGATE',
    },
    {
      id: 'da-lead-ravine',
      title: { th: 'ตรวจกล่องหลักฐานกู้ภัยจากลำห้วยใต้สะพาน', en: 'Examine the Ravine Recovery Box' },
      description: {
        th: 'ตรวจสอบตะเกียงสัญญาณสีเขียวที่พบใต้สะพานหิน',
        en: 'Verify the green signal lantern found beneath the bridge.',
      },
      availableFromRound: 2,
      unlocksCardId: 'da-ev-lantern',
      setsFlag: 'FOUND_SIGNAL_LANTERN',
      requiredAction: 'INVESTIGATE',
    },
  ],
  rounds: [
    {
      roundNumber: 1,
      title: { th: 'รอบที่ 1 — กริ่งแรกตอนเที่ยงคืน', en: 'Round 1 — First Ring at Midnight' },
      narrativeIntro: {
        th: 'หมอกขาวปิดล้อมสถานีบ้านหิน โทรศัพท์หมุนที่สายขาดดังขึ้นเป็นครั้งแรก ทุกคนต้องเลือกว่าจะรีบรับสายหรือค้นหาความจริงของปี 2014 ก่อน',
        en: 'White fog encircles Ban Hin Station as the severed phone rings. Decide whether to lift the receiver blindly or investigate 2014 first.',
      },
      publicEventCardIds: ['da-evt-1', 'da-ev-coil'],
      privateCardIds: ['da-mem-daughter', 'da-mem-supervisor', 'da-mem-passenger', 'da-msg-morse'],
      allowedActions: ['INVESTIGATE', 'FOLLOW_LEAD', 'REVEAL', 'OBSERVE', 'CONNECT_EVIDENCE'],
      baseDiscussionSeconds: 180,
      votePrompt: {
        id: 'da-vote-1',
        type: 'DECISION',
        title: { th: 'มติรอบที่ 1 — รับสายหรือรอฟัง?', en: 'Round 1 Decision — Lift the Receiver?' },
        question: {
          th: 'เสียงกริ่งโทรศัพท์ดังไม่หยุด ทุกคนจะทำอย่างไรกับสายแรกนี้?',
          en: 'The disconnected bell won’t stop. How does the group react?',
        },
        revealMode: 'SIMULTANEOUS',
        allowAbstain: true,
        options: [
          {
            id: 'opt-hold-line',
            label: { th: 'อย่ารับสาย — ค้นหาบันทึกปี 2014 ให้เข้าใจกฎของมันก่อน', en: 'Do Not Answer — Investigate the 2014 Records First' },
            setsFlag: 'RESPECTED_ECHO_RULE',
            trustDelta: 8,
          },
          {
            id: 'opt-answer-blind',
            label: { th: 'ลองยกหูรับสายทันทีเพื่อถามว่าปลายสายคือใคร', en: 'Lift the Receiver Immediately Without the Code' },
            setsFlag: 'ANSWERED_PREMATURELY',
            tensionDelta: 15,
            sidelinesCharacterId: 'da-passenger',
          },
        ],
        tieBreakerRule: 'FIRST_LEADING_OPTION',
        consequenceSummary: {
          th: 'กฎแห่งเสียงสะท้อนตอบสนองต่อความระมัดระวังของทุกคน',
          en: 'The Echo reacts directly to whether you respected its warning.',
        },
      },
    },
    {
      roundNumber: 2,
      title: { th: 'รอบที่ 2 — เสียงกระซิบในแผงรีเลย์', en: 'Round 2 — Whispers in the Relay' },
      narrativeIntro: {
        th: 'เสียงกระซิบถามถึงขบวนรถด่วน 109 ลอยออกมาจากโทรศัพท์ที่ยังวางอยู่บนแท่น หลักฐานจากตู้เหล็กและสะพานหินเริ่มเปิดเผยความจริง',
        en: 'Anxious whispers about Express 109 drift from the cradled receiver as clues from the iron cabinet and bridge surface.',
      },
      publicEventCardIds: ['da-evt-2'],
      privateCardIds: ['da-mem-medium', 'da-msg-freight', 'da-msg-press', 'da-msg-ravine'],
      allowedActions: ['INVESTIGATE', 'FOLLOW_LEAD', 'REVEAL', 'CONNECT_EVIDENCE', 'PROTECT', 'OBSERVE'],
      baseDiscussionSeconds: 200,
      votePrompt: {
        id: 'da-vote-2',
        type: 'COOPERATION',
        title: { th: 'มติรอบที่ 2 — กล้าเปิดเผยความผิดพลาดปี 2014 หรือไม่?', en: 'Round 2 Cooperation — Confront the 2014 Cover-Up?' },
        question: {
          th: 'ทุกคนจะร่วมมือกันรื้อฟื้นความจริงเรื่องรายงานเท็จปี 2014 หรือเพียงหาทางหนีออกจากสถานี?',
          en: 'Will the group confront the 2014 cover-up together or merely try to flee the fog?',
        },
        revealMode: 'SIMULTANEOUS',
        allowAbstain: true,
        options: [
          {
            id: 'opt-face-2014',
            label: { th: 'ร่วมกันเปิดเผยความจริงปี 2014 ให้ครบทุกด้าน', en: 'Stand Together & Uncover the Full 2014 Truth' },
            setsFlag: 'UNITED_FOR_TRUTH',
            trustDelta: 12,
            tensionDelta: -8,
          },
          {
            id: 'opt-force-escape',
            label: { th: 'พยายามฝ่าหมอกออกจากสถานีโดยไม่สนอดีต', en: 'Attempt to Force Our Way Out Through the Fog' },
            setsFlag: 'ATTEMPTED_FLIGHT',
            tensionDelta: 12,
          },
        ],
        tieBreakerRule: 'FIRST_LEADING_OPTION',
        consequenceSummary: {
          th: 'สถานีบ้านหินตอบรับความจริงใจของกลุ่มมากกว่าความกลัว',
          en: 'Ban Hin Station yields to honesty rather than flight.',
        },
      },
    },
    {
      roundNumber: 3,
      title: { th: 'รอบที่ 3 — หมอกขาวกลืนหน้าต่าง', en: 'Round 3 — White Fog Against the Glass' },
      narrativeIntro: {
        th: 'หมอกขาวปิดทึบทุกบานหน้าต่างจนเหลือเพียงแสงไฟสีอำพันกลางป้อม เสียงของนายสถานีเอ่ยถามถึงลูกสาวและผู้โดยสารขบวน 109 อย่างชัดเจน',
        en: 'Solid white mist seals every pane while Sompong’s unmistakable voice asks whether his daughter and Express 109 survived.',
      },
      publicEventCardIds: ['da-crisis-3'],
      privateCardIds: ['da-msg-echo-last'],
      allowedActions: ['INVESTIGATE', 'FOLLOW_LEAD', 'REVEAL', 'CONNECT_EVIDENCE', 'PROTECT', 'OBSERVE'],
      baseDiscussionSeconds: 180,
      votePrompt: {
        id: 'da-vote-3',
        type: 'TRUTH',
        title: { th: 'มติรอบที่ 3 — ธรรมชาติที่แท้จริงของเสียงสะท้อน', en: 'Round 3 Truth — What Is Calling Us?' },
        question: {
          th: 'ทีมเห็นพ้องกันว่าปรากฏการณ์ในสถานีนี้คืออะไร?',
          en: 'What has the team concluded about the station’s ringing phone?',
        },
        revealMode: 'IMMEDIATE',
        allowAbstain: true,
        options: [
          {
            id: 'opt-echo-hero',
            label: { th: 'เสียงสะท้อนของนายสถานีสมพงษ์ที่รอการยืนยันว่าขบวน 109 ปลอดภัย', en: 'Sompong’s Acoustic Echo Awaiting Confirmation That Express 109 Survived' },
            setsFlag: 'UNDERSTOOD_ECHO',
            trustDelta: 10,
          },
          {
            id: 'opt-echo-curse',
            label: { th: 'คำสาปมรณะที่ห้ามรับสายไม่ว่ากรณีใด ๆ', en: 'A Deadly Curse That Must Never Be Answered' },
            setsFlag: 'FEARED_CURSE',
            tensionDelta: 10,
          },
        ],
        tieBreakerRule: 'FIRST_LEADING_OPTION',
        consequenceSummary: {
          th: 'ความเข้าใจต่อกฎของปรากฏการณ์จะตัดสินชะตาในเสียงกริ่งสุดท้าย',
          en: 'Your grasp of the Echo’s law determines the final ring.',
        },
      },
    },
    {
      roundNumber: 4,
      title: { th: 'รอบที่ 4 — 00:17 น. สายสุดท้าย', en: 'Round 4 — 00:17, The Final Call' },
      narrativeIntro: {
        th: 'เข็มนาฬิกาหยุดที่ 00:17 น. โทรศัพท์หมุนส่งเสียงกริ่งยาวครั้งสุดท้าย ถึงเวลาตัดสินใจร่วมกันทั้งห้อง',
        en: 'The clock strikes 00:17 and the rotary bell rings one last time. Make your collective final choice.',
      },
      publicEventCardIds: ['da-evt-4'],
      privateCardIds: [],
      allowedActions: ['REVEAL', 'CONNECT_EVIDENCE', 'INVESTIGATE', 'OBSERVE'],
      baseDiscussionSeconds: 160,
      votePrompt: {
        id: 'da-vote-4',
        type: 'SCENARIO_SPECIFIC',
        title: { th: 'คำตัดสินสุดท้าย — ตอบรับสายเวลา 00:17 น.', en: 'Final Choice — Answering 00:17' },
        question: {
          th: 'ทุกคนจะทำอย่างไรกับเสียงกริ่งสุดท้ายของโทรศัพท์เครื่องนี้?',
          en: 'How will the group respond to the final ring?',
        },
        revealMode: 'SIMULTANEOUS',
        allowAbstain: false,
        options: [
          {
            id: 'verdict-answer-clearance',
            label: { th: 'ยกหูรับสายและยืนยันรหัส: "ขบวน 109 ผ่านปลอดภัยเวลา 00:17 น. ขอบคุณครับนายสถานี"', en: 'Answer & Confirm: "Express 109 Cleared Safely at 00:17. Thank You, Dispatcher."' },
            setsFlag: 'DELIVERED_TRUE_CLEARANCE',
            trustDelta: 15,
            tensionDelta: -20,
          },
          {
            id: 'verdict-smash-phone',
            label: { th: 'ทุบทำลายโทรศัพท์และแผงรีเลย์แล้ววิ่งฝ่าหมอกออกไป', en: 'Smash the Phone & Relay Board and Run Into the Fog' },
            setsFlag: 'DESTROYED_RELAY',
            tensionDelta: 15,
          },
          {
            id: 'verdict-stay-silent',
            label: { th: 'ไม่รับสายและรอจนหมอกจางไปเองในตอนเช้า', en: 'Never Answer — Wait in Silence Until Sunrise' },
            setsFlag: 'STAYED_SILENT_UNTIL_DAWN',
          },
        ],
        tieBreakerRule: 'ABSTAIN_STATUS_QUO',
        consequenceSummary: {
          th: 'เสียงกริ่งสุดท้ายสิ้นสุดลง และความจริงแห่งสถานีบ้านหินถูกเปิดผนึก',
          en: 'The final ring ceases, opening THE TRUTH FILE of Ban Hin Station.',
        },
      },
    },
  ],
  endings: [
    {
      id: 'da-end-true',
      type: 'TRUE_REVELATION',
      priority: 1,
      title: { th: 'สัญญาณไฟเขียวสู่รุ่งสาง', en: 'Green Signal Into Dawn' },
      subtitle: { th: 'TRUE REVELATION · คืนความจริงให้นายสถานีและปลดปล่อยเสียงสะท้อน 12 ปี', en: 'TRUE REVELATION · Twelve Years of Silence Answered With Truth' },
      summary: {
        th: 'เมื่อแพรวาและทุกคนยกหูยืนยันว่า "ขบวน 109 ผ่านปลอดภัยเวลา 00:17 น." เสียงถอนหายใจอันอบอุ่นดังผ่านสายที่ขาดอยู่ ก่อนที่เสียงกริ่งจะเงียบลงตลอดกาลและหมอกขาวเปิดออกสู่แสงดาว',
        en: 'As Praewa and the group confirm "Express 109 cleared safely at 00:17," a quiet sigh of relief breathes through the severed receiver. The bell falls silent forever and the fog parts to reveal stars.',
      },
      epilogue: {
        th: 'แถบโทรเลขปี 2014 ถูกเปิดเผยต่อสาธารณะ ชื่อของนายสถานีสมพงษ์ได้รับการจารึกใหม่ในฐานะผู้ช่วยชีวิต 312 ชีวิต และโทรศัพท์สีดำเครื่องนั้นไม่เคยส่งเสียงดังขึ้นอีกเลย',
        en: 'The suppressed 2014 telegraph enters public record, restoring Sompong’s honor as the savior of 312 passengers. The black rotary phone never rings again.',
      },
      isGroupVictory: true,
      condition: {
        requiredFlags: ['DELIVERED_TRUE_CLEARANCE', 'VERIFIED_HEROIC_SWITCH'],
      },
    },
    {
      id: 'da-end-survival',
      type: 'SURVIVAL',
      priority: 2,
      title: { th: 'รอดพ้นคืนหมอกอย่างเงียบงัน', en: 'Survived Until First Light' },
      subtitle: { th: 'SURVIVAL · ทุกคนปลอดภัยจนรุ่งเช้า แต่คำถามของปี 2014 ยังรอคำตอบ', en: 'SURVIVAL · Everyone Walked Out Alive, Yet the Line Still Waits' },
      summary: {
        th: 'ทุกคนปฏิบัติตามคำเตือน "อย่ารับสาย" และรอจนแสงอาทิตย์สลายหมอกในยามเช้า ไม่มีใครเป็นอันตราย แต่ความจริงของสมพงษ์ยังไม่ได้รับการปลดปล่อย',
        en: 'Obeying the warning never to answer, everyone survived until dawn cleared the mist — yet Sompong’s unanswered question lingers.',
      },
      epilogue: {
        th: 'เมื่อเดินหันหลังให้ป้อมสัญญาณในยามเช้า คุณยังคงได้ยินเสียงกริ่งแผ่วเบาดังแว่วตามสายลมมาจากสถานีร้างข้างหลัง',
        en: 'Walking away down the sunlit tracks, you still hear a faint rotary bell ringing behind you in the empty box.',
      },
      isGroupVictory: true,
      condition: {
        requiredFlags: ['STAYED_SILENT_UNTIL_DAWN'],
      },
    },
    {
      id: 'da-end-alternate',
      type: 'ALTERNATE_ENDING',
      priority: 3,
      title: { th: 'ขดลวดที่แตกสลายกับเสียงที่ตามกลับบ้าน', en: 'Shattered Coils, Following Echo' },
      subtitle: { th: 'ALTERNATE ENDING · ทำลายแผงสัญญาณแต่ไม่อาจลบเสียงสะท้อนแห่งความทรงจำ', en: 'ALTERNATE ENDING · The Hardware Broke, Yet the Echo Followed' },
      summary: {
        th: 'แม้โทรศัพท์หมุนและแผงรีเลย์จะถูกทุบทำลายจนทุกคนวิ่งฝ่าหมอกออกมาได้ แต่เมื่อกลับมาถึงบ้าน นาฬิกาของทุกคนกลับหยุดชั่วขณะเวลา 00:17 น.',
        en: 'Smashing the relay let everyone break into the mist — yet back home, every phone in your pockets briefly buzzes at 00:17 with an unknown caller.',
      },
      epilogue: {
        th: 'ความจริงที่ไม่ได้รับการรับฟังไม่เคยหายไปจากการทำลายวัตถุ มันเพียงเปลี่ยนสถานที่ส่งเสียงเท่านั้น',
        en: 'An unheard truth cannot be silenced by breaking copper wire; it merely finds another line.',
      },
      isGroupVictory: false,
      condition: {
        requiredFlags: ['DESTROYED_RELAY'],
      },
    },
    {
      id: 'da-end-unknown',
      type: 'UNKNOWN_ENDING',
      priority: 4,
      title: { th: 'สายที่หลุดไปกลางหมอก', en: 'Lost in the Midnight Static' },
      subtitle: { th: 'UNKNOWN ENDING · คำตอบยังไม่ครบถ้วนเมื่อสัญญาณขาดหายไป', en: 'UNKNOWN ENDING · The Signal Faded Before Full Resolution' },
      summary: {
        th: 'คำตอบถูกส่งออกไปก่อนที่หลักฐานสำคัญของปี 2014 จะถูกยืนยันครบถ้วน เสียงปลายสายเงียบลงอย่างไม่อาจรู้ได้ว่าสงบสุขแล้วหรือเพียงรอครบรอบปีหน้า',
        en: 'The call ended before all 2014 proofs were linked, leaving the group uncertain whether the Echo found peace or merely retreated until next October.',
      },
      epilogue: {
        th: 'เปิดอ่าน THE TRUTH FILE เพื่อดูบันทึกทั้งหมดของคืนวันที่ 19 ตุลาคม 2014',
        en: 'Open THE TRUTH FILE to read the complete October 19, 2014 record.',
      },
      isGroupVictory: false,
      condition: {},
    },
  ],
};

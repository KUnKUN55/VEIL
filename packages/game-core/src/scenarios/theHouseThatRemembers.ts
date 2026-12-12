import type { ScenarioDefinition } from '../types/index.js';

/**
 * SCENARIO 4: THE HOUSE THAT REMEMBERS (บ้านที่ยังคงจดจำ)
 * Category: MEMORY_FRAGMENTATION + PSYCHOLOGICAL_MYSTERY — TYPE_E_MULTIPLE_CONNECTIONS
 * Cooperative: No crime at all! Eight former friends & caretakers reunite before demolition
 * of a heritage glass conservatory to reconcile wildly conflicting memories of the 2011 fire.
 */
export const scenarioTheHouseThatRemembers: ScenarioDefinition = {
  schemaVersion: '1.0',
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
  tagline: {
    th: 'สิบห้าปีผ่านไป เรือนกระจกยังคงเก็บทุกภาพถ่ายไว้ — แต่หัวใจของแต่ละคนกลับจำไม่ตรงกัน',
    en: 'Fifteen years later the glass house still keeps its photographs — yet no two hearts remember the same night.',
  },
  shortDescription: {
    th: 'หนึ่งคืนก่อนวันรื้อถอนเรือนกระจกเก่า กล่องทองเหลืองจากสิบห้าปีก่อนถูกขุดขึ้นมา — และความทรงจำของคนแปดคนกลับไม่ตรงกันแม้แต่เรื่องเดียว',
    en: 'On the eve of tearing down an overgrown glass conservatory, a fifteen-year-old brass capsule is unearthed — and eight witnesses recall that night completely differently.',
  },
  fullBackground: {
    th: 'ฤดูฝนปี 2011 เกิดเหตุเพลิงไหม้ภายในเรือนกระจกของบ้านพักเยาวชน แม้ทุกคนรอดชีวิตออกมาได้ แต่มิตรภาพของกลุ่มแตกสลายไปตั้งแต่วันนั้น สิบห้าปีต่อมาก่อนรถรื้อถอนจะมาถึง กล่องทองเหลืองที่ฝังใต้แผ่นหินถูกเปิดออกพร้อมภาพถ่ายซีเปียที่ขัดแย้งกับคำบอกเล่าของทุกคน',
    en: 'During the 2011 rains, a fire swept the old youth conservatory. Everyone survived, yet friendships dissolved overnight in quiet estrangement. Fifteen years later, the unearthed brass capsule reveals sepia prints that contradict every memory in the room.',
  },
  category: 'MEMORY_FRAGMENTATION',
  secondaryCategories: ['PSYCHOLOGICAL_MYSTERY', 'TRAGIC_MYSTERY'],
  coopMode: 'COOPERATIVE',
  difficulty: 'PSYCHOLOGICAL',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedMinutes: 30,
  totalRounds: 4,
  coverArtwork: '/artwork/case-004.jpg',
  ambientTrack: 'glass-conservatory',
  contentWarnings: [
    {
      th: 'ความทรงจำที่คลาดเคลื่อน ความสัมพันธ์ในอดีต และความรู้สึกผิดในใจ',
      en: 'Altered memories, estranged friendships, and emotional conflict',
    },
  ],
  truth: {
    scenarioId: 'case-004',
    mainIncident: {
      th: 'ไม่มีการลอบวางเพลิงและไม่มีใครทรยศใคร ไฟปี 2011 เกิดจากสายไฟเครื่องทำความร้อนเพาะพันธุ์กล้วยไม้ลัดวงจรหลังน้ำฝนรั่ว และเพื่อนที่ทุกคนคิดว่า "วิ่งหนีทิ้งกัน" แท้จริงแล้ววิ่งกลับเข้าไปคว้าสมุดภาพความทรงจำออกมาจนควันลวกมือ',
      en: 'There was neither arson nor betrayal. The 2011 fire sparked from rainwater dripping onto an old orchid-incubator wire, and the friend everyone believed fled first actually ran back inside to rescue the group’s portrait album.',
    },
    causeOfIncident: {
      th: 'คืนนั้นมืดและควันหนา เพื่อนแต่ละคนเห็นเพียงเสี้ยววินาทีผ่านกระจกที่มีไอน้ำและเงาสะท้อน ทำให้สมองเติมเรื่องราวด้วยความรู้สึกผิดของตัวเอง: คนที่ทำเทียนหล่นคิดว่าตัวเองทำไฟไหม้ คนที่ประตูล็อกคิดว่าเพื่อนขังไว้ และผู้ดูแลที่ปิดข่าวไฟฟ้าชำรุดทำให้ทุกคนไม่เคยรู้ความจริงของสายไฟเก่า',
      en: 'Through steam-clouded glass and smoke, each teenager glimpsed a split second and let guilt fill in the blanks: the one who dropped a wax candle assumed they sparked the fire; the one stuck behind a swollen iron door thought friends locked them in; and the caretaker hid the faulty wiring inspection to avoid closing the sanctuary.',
    },
    hasKiller: false,
    culpritCharacterId: null,
    unconsciousKillerType: 'TYPE_E_MULTIPLE_CONNECTIONS',
    trueTimeline: [
      {
        id: 'hr-tl-1',
        timestamp: '19:40',
        order: 1,
        title: { th: 'ซ่อนสมุดภาพในกล่องทองเหลืองก่อนพายุเข้า', en: 'Sealing the Brass Time Capsule' },
        description: {
          th: 'เมษาและต้นกล้าบรรจุภาพถ่ายกลุ่มและคำสัญญาวัยเด็กใส่กล่องทองเหลืองใต้แผ่นหินเรือนกระจก ขณะฝนเริ่มรั่วลงแผงปลั๊กเครื่องทำความร้อน',
          en: 'Mesa and Tonkla bury group photographs inside the brass capsule beneath conservatory stones as rainwater leaks onto the incubator socket.',
        },
        involvedCharacterIds: ['hr-mesa', 'hr-tonkla'],
        isCritical: true,
      },
      {
        id: 'hr-tl-2',
        timestamp: '20:05',
        order: 2,
        title: { th: 'ไฟฟ้าลัดวงจรจากน้ำฝนรั่ว ไม่ใช่เทียน', en: 'Rain-Induced Short Circuit (Not the Candle)' },
        description: {
          th: 'แผงไฟเครื่องอบกล้วยไม้เกิดประกายไฟลุกติดม่านปอเก่า ในจังหวะเดียวกับที่รินทำเทียนหอมหล่นลงพื้นเปียกจนดับสนิท',
          en: 'The waterlogged orchid heater arcs and ignites dry burlap shades at the exact instant Rin drops an unlit wax candle onto wet stone.',
        },
        involvedCharacterIds: ['hr-rin', 'hr-caretaker'],
        isCritical: true,
      },
      {
        id: 'hr-tl-3',
        timestamp: '20:10',
        order: 3,
        title: { th: 'ประตูเหล็กบวมน้ำ ไม่ได้ถูกล็อกแกล้ง', en: 'Swollen Iron Door Latch — Not Betrayal' },
        description: {
          th: 'ประตูเรือนกระจกฝั่งตะวันออกขัดติดเพราะสนิมและความร้อน ทำให้ฟ้าใสติดอยู่ข้างใน 40 วินาที ก่อนที่ต้นกล้าจะวิ่งอ้อมไปทุบกระจกบานข้างช่วยออกมา',
          en: 'The rusted east conservatory door jams from heat expansion, trapping Fasai for forty seconds before Tonkla smashes a side pane to pull her free.',
        },
        involvedCharacterIds: ['hr-fasai', 'hr-tonkla', 'hr-krit'],
        isCritical: true,
      },
      {
        id: 'hr-tl-4',
        timestamp: '20:15',
        order: 4,
        title: { th: 'การวิ่งฝ่าควันกลับไปคว้ากล่องความทรงจำ', en: 'Running Back for the Portrait Box' },
        description: {
          th: 'เมษาวิ่งย้อนกลับเข้าไปหยิบฟิล์มภาพถ่ายและสมุดบันทึกของกลุ่มออกมาวางไว้ที่รากไม้ด้านนอก ทำให้คนอื่นมองผ่านกระจกเห็นเพียงเงาคนถือไฟฉายวิ่งหนีไปอีกด้าน',
          en: 'Mesa dashes back inside to rescue the film negatives and group journal — through smoky glass, others mistake the silhouette for fleeing.',
        },
        involvedCharacterIds: ['hr-mesa', 'hr-pleng'],
        isCritical: true,
      },
      {
        id: 'hr-tl-5',
        timestamp: '20:30',
        order: 5,
        title: { th: 'ความเงียบสิบห้าปีหลังฝนดับไฟ', en: 'Fifteen Years of Protective Silence' },
        description: {
          th: 'สายฝนดับไฟจนมอดก่อนลุกลาม ทุกคนแยกย้ายกันไปพร้อมความรู้สึกผิดคนละเรื่องโดยไม่เคยหันมาเทียบความทรงจำกันเลยจนคืนนี้',
          en: 'Heavy rain douses the blaze before structural collapse. Every teenager departs carrying a solitary false burden until tonight.',
        },
        involvedCharacterIds: ['hr-caretaker', 'hr-doctor', 'hr-krit'],
        isCritical: true,
      },
    ],
    reconciliationNotes: [
      {
        cardId: 'hr-mem-rin',
        perceivedDetail: {
          th: 'รินจำฝังใจมา 15 ปีว่าเทียนที่เธอทำหล่นคือต้นเหตุของไฟไหม้ทั้งหมด',
          en: 'Rin spent fifteen years believing the candle she dropped sparked the entire fire.',
        },
        actualTruth: {
          th: 'เทียนหล่นลงแอ่งน้ำและดับทันที ต้นเพลิงจริงคือแผงสายไฟเครื่องอบกล้วยไม้ฝั่งตรงข้าม',
          en: 'The candle fell into a puddle and went out instantly; the real ignition point was the opposite heater circuit.',
        },
        causeOfDiscrepancy: {
          th: 'ประกายไฟจากแผงสายไฟสว่างวาบพร้อมกับวินาทีที่รินทำเทียนหลุดมือพอดี',
          en: 'The electrical arc flashed at the exact heartbeat Rin fumbled the candle.',
        },
      },
      {
        cardId: 'hr-mem-fasai',
        perceivedDetail: {
          th: 'ฟ้าใสจำได้ว่ามีคนผลักประตูเหล็กปิดใส่หน้าเธอแล้ววิ่งหนีไป',
          en: 'Fasai remembers someone slamming the iron conservatory door in her face and fleeing.',
        },
        actualTruth: {
          th: 'ลมกรรโชกพัดประตูเหล็กสนิมกระแทกปิดจนกลอนขัดเอง และเงาที่วิ่งห่างออกไปคือต้นกล้าที่รีบอ้อมไปหยิบพลั่วมาทุบกระจกช่วยเธอ',
          en: 'A storm gust slammed the rusted door shut; the running silhouette was Tonkla sprinting for a spade to smash the side glass and free her.',
        },
        causeOfDiscrepancy: {
          th: 'ควันไฟบังสายตาและเสียงฝนกลบเสียงตะโกนเรียกของต้นกล้า',
          en: 'Smoke obscured visibility and rain drowned out Tonkla’s shouts.',
        },
      },
      {
        cardId: 'hr-mem-pleng',
        perceivedDetail: {
          th: 'เพลงจำได้ว่าเห็นเมษาถือกล่องวิ่งหนีออกจากเรือนกระจกเป็นคนแรกโดยไม่ช่วยใคร',
          en: 'Pleng recalls seeing Mesa sprint out clutching a box first without helping anyone.',
        },
        actualTruth: {
          th: 'เมษาวิ่งกลับเข้าไปเป็นคนสุดท้ายหลังทุกคนออกหมดแล้ว เพื่อช่วยสมุดภาพความทรงจำของเพลงและเพื่อน ๆ',
          en: 'Mesa ran back inside AFTER everyone escaped specifically to rescue Pleng’s and the group’s photo journal.',
        },
        causeOfDiscrepancy: {
          th: 'เพลงมองย้อนจากถนนหน้าเรือนกระจกหลังเหตุการณ์ผ่านไป 5 นาที โดยสับสนลำดับเวลาก่อน-หลังในความตื่นตระหนก',
          en: 'Panic inverted before-and-after sequencing in Pleng’s memory while looking back from the driveway.',
        },
      },
    ],
    hiddenConnections: [
      {
        id: 'hr-hc-wiring',
        evidenceIds: ['hr-ev-wiring', 'hr-ev-candle'],
        title: { th: 'ต้นเพลิงที่แท้จริง — แผงไฟไม่ใช่เทียน', en: 'True Ignition Source — Wiring, Not Wax' },
        insight: {
          th: 'ใบตรวจสายไฟชำรุดปี 2011 + แท่งเทียนเปียกที่ยังไม่ละลาย พิสูจน์ว่ารินไม่ได้ทำไฟไหม้เลยตลอด 15 ปีที่ผ่านมา!',
          en: 'The 2011 electrical fault report plus the intact unmelted wax candle completely absolve Rin after fifteen years!',
        },
        unlocksFlag: 'VERIFIED_ELECTRICAL_ORIGIN',
      },
      {
        id: 'hr-hc-rescue',
        evidenceIds: ['hr-ev-photo', 'hr-ev-hinge'],
        title: { th: 'ความจริงของการช่วยเหลือผ่านม่านควัน', en: 'Truth of the Rescue Through Smoke' },
        insight: {
          th: 'ภาพถ่ายซีเปียที่ขอบไหม้เพียงฝั่งซ้าย + กลอนประตูเหล็กขึ้นสนิมที่บิดงอจากความร้อน พิสูจน์ว่าไม่มีใครขังใคร และเมษาเสี่ยงชีวิตช่วยสมุดภาพของทุกคนไว้!',
          en: 'The scorched sepia print and heat-warped rusted latch prove nobody locked Fasai in — and Mesa risked burns to save everyone’s memories!',
        },
        unlocksFlag: 'VERIFIED_NO_BETRAYAL',
      },
    ],
    relationships: [
      {
        fromCharacterId: 'hr-mesa',
        toCharacterId: 'hr-pleng',
        label: { th: 'เพื่อนรักวัยเด็กที่ไม่คุยกันมา 15 ปี', en: 'Childhood best friends estranged for 15 years' },
        isHidden: false,
      },
      {
        fromCharacterId: 'hr-fasai',
        toCharacterId: 'hr-tonkla',
        label: { th: 'เคยเข้าใจผิดกันเรื่องประตูเหล็ก', en: 'Painful misunderstanding over the jammed iron door' },
        isHidden: true,
      },
    ],
    fullExplanation: {
      th: 'เรือนกระจกหลังนี้ไม่ได้เก็บความลับของคนร้าย แต่มันเก็บ "ความเงียบ" ของคนแปดคนที่ต่างกล่าวโทษตัวเองหรือเพื่อนรักมานานสิบห้าปี เมื่อหลักฐานสายไฟ เทียนที่ไม่ละลาย กลอนประตูขึ้นสนิม และภาพถ่ายในกล่องทองเหลืองถูกเรียงต่อกันเป็น Timeline เดียว ความเจ็บปวดจากความเข้าใจผิดจึงได้รับการเยียวยาก่อนที่เรือนกระจกจะถูกรื้อถอนในเช้าวันพรุ่งนี้',
      en: 'This conservatory hid no villain — only fifteen years of silent self-blame and misread silhouettes. Once the electrical notice, intact candle, warped latch, and scorched photographs align onto one shared Timeline, eight estranged hearts finally remember the truth together before tomorrow’s demolition.',
    },
    unresolvedQuestions: [
      {
        th: 'หากพวกเรากล้าคุยกันตรง ๆ ตั้งแต่สัปดาห์หลังไฟไหม้ ชีวิตตลอดสิบห้าปีที่ผ่านมาจะเปลี่ยนไปอย่างไร?',
        en: 'Had everyone spoken honestly the week after the fire, how different would the last fifteen years have been?',
      },
    ],
    alternativeInterpretations: [
      {
        th: 'บ้านไม่เคยจำเรื่องราวผิดพลาด — มีเพียงหัวใจมนุษย์ที่สร้างกำแพงความทรงจำขึ้นมาเพื่อปกป้องตัวเองจากความเจ็บปวด',
        en: 'The house never misremembered — only human hearts rewrote the dark to shield themselves from hurt.',
      },
    ],
  },
  characters: [
    {
      id: 'hr-mesa',
      priority: 1,
      archetype: { th: 'ผู้กลับมาขุดกล่องความทรงจำ', en: 'The Keeper of the Capsule' },
      name: { th: 'เมษา ฤดูฝน', en: 'Mesa of the Rain' },
      age: 29,
      portrait: 'HEIR',
      background: {
        th: 'สถาปนิกผู้รับงานสำรวจเรือนกระจกก่อนรื้อถอนและเป็นคนขุดกล่องทองเหลืองขึ้นมา',
        en: 'Architect surveying the conservatory before demolition who unearthed the brass capsule.',
      },
      personality: {
        th: 'อบอุ่น เก็บงำบาดแผลไว้ในรอยยิ้ม',
        en: 'Warm, hides old scars behind quiet composure.',
      },
      knownInformation: {
        th: 'ยังมีรอยแผลเป็นเล็ก ๆ ที่ข้อมือจากคืนปี 2011 และจำตำแหน่งซ่อนกล่องได้แม่นยำ',
        en: 'Still carries a small 2011 burn scar on her wrist and remembered the capsule’s exact stone.',
      },
      specialAbility: {
        name: { th: 'อ่านผังสถาปัตยกรรมเรือนกระจก', en: 'Architectural Layout' },
        description: {
          th: 'ตรวจสอบโครงสร้าง ประตู และตำแหน่งแผงไฟในเรือนกระจกได้ชัดเจน',
          en: 'Inspects conservatory structure, doors, and wiring leads cleanly.',
        },
        preferredAction: 'INVESTIGATE',
      },
      characterStory: {
        th: 'เมษาเคยโกรธเพื่อน ๆ ที่ไม่เคยขอบคุณเธอที่วิ่งกลับไปช่วยสมุดภาพ จนไม่กล้าเอ่ยปากถามใครอีกเลย',
        en: 'Hurt that nobody spoke to her after the fire, Mesa hid her wrist scar and never told anyone why she ran back inside.',
      },
      secret: {
        id: 'hr-sec-mesa',
        title: { th: 'รอยแผลเป็นจากการวิ่งกลับไปช่วยสมุดภาพของทุกคน', en: 'Wrist Burn From Rescuing the Group Journal' },
        description: {
          th: 'เมษาวิ่งกลับเข้าไปหลังทุกคนหนีออกหมดแล้วเพื่อหยิบสมุดภาพและฟิล์มของกลุ่มออกมา ไม่ได้หนีเอาตัวรอดก่อนใครเลย',
          en: 'Mesa ran back in AFTER everyone escaped solely to rescue the group’s photo album, burning her wrist on the brass clasp.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_MESA_REVEALED',
        revealImpact: {
          th: 'ปลดล็อกความเข้าใจผิดที่เพลงเก็บมา 15 ปี!',
          en: 'Heals Pleng’s fifteen-year misunderstanding immediately!',
        },
      },
      hiddenCondition: {
        type: 'EMOTIONAL_CONFLICT',
        playerVisibleTitle: { th: 'ความน้อยใจที่กลืนลงคอ', en: 'Swallowed Hurt' },
        playerVisibleDescription: {
          th: 'คุณรู้สึกเหมือนทุกคนหันหลังให้คุณหลังไฟไหม้ จึงลังเลที่จะเปิดเผยรอยแผลเป็นบนข้อมือ',
          en: 'You felt abandoned by the group after the fire and hesitate to show your scarred wrist.',
        },
        truthExplanation: {
          th: 'ทุกคนต่างเข้าใจผิดเรื่องลำดับเวลาในคืนนั้น ไม่ได้เกลียดชังเมษาเลย',
          en: 'Everyone misremembered the sequence in panic; nobody ever hated Mesa.',
        },
        mechanicalEffect: {
          th: 'การเปิดเผยความลับช่วยเชื่อมโยง Timeline ช่วง 20:15 น.',
          en: 'Sharing your secret anchors the 20:15 timeline event.',
        },
      },
      objective: {
        id: 'hr-obj-mesa',
        title: { th: 'ประกอบความทรงจำของกลุ่มให้สมบูรณ์ก่อนวันรื้อถอน', en: 'Reunite the True Timeline Before Demolition' },
        description: {
          th: 'พิสูจน์ว่าไม่มีการทรยศในคืนปี 2011',
          en: 'Verify both the electrical origin and no-betrayal connections.',
        },
        requiredFlag: 'VERIFIED_NO_BETRAYAL',
      },
      fallbackPostIncidentRole: 'EVIDENCE_HOLDER',
      npcSummary: {
        th: 'แฟ้มเมษา: วิ่งกลับเข้าเรือนกระจกเวลา 20:15 น. หลังทุกคนปลอดภัยแล้ว เพื่อช่วยสมุดภาพของกลุ่มจนข้อมือพอง',
        en: 'Mesa’s File: Ran back inside at 20:15 after everyone was clear to save the group photo journal.',
      },
    },
    {
      id: 'hr-rin',
      priority: 2,
      archetype: { th: 'นักพฤกษศาสตร์ผู้แบกความผิด', en: 'The Guilt-Ridden Botanist' },
      name: { th: 'ริน ใบเฟิร์น', en: 'Rin the Botanist' },
      age: 28,
      portrait: 'DOCTOR',
      background: {
        th: 'อดีตสมาชิกชมรมปลูกกล้วยไม้ในเรือนกระจกที่หายหน้าไปจากกลุ่มนานที่สุด',
        en: 'Former orchid club caretaker who drifted farthest from the group.',
      },
      personality: {
        th: 'อ่อนโยน ขี้เกรงใจ และชอบกล่าวโทษตัวเองก่อนเสมอ',
        en: 'Gentle, apologetic, quick to blame herself.',
      },
      knownInformation: {
        th: 'จำได้ว่ากลิ่นไม้เปียกและเสียงเปรี๊ยะของไฟฟ้าดังมาจากมุมตู้เพาะกล้วยไม้',
        en: 'Remembers a sharp electrical crackle near the orchid incubator shelf.',
      },
      specialAbility: {
        name: { th: 'ตรวจซากพื้นที่เพาะปลูก', en: 'Botanical Forensics' },
        description: {
          th: 'เชื่อมโยงร่องรอยไฟไหม้กับวัตถุในเรือนกระจกได้ละเอียด',
          en: 'Connects burn patterns and physical objects accurately.',
        },
        preferredAction: 'CONNECT_EVIDENCE',
      },
      characterStory: {
        th: 'คืนนั้นรินแอบจุดเทียนหอมเพื่อฉลองวันเกิดให้ฟ้าใสแล้วทำหล่น จึงเชื่อมาตลอดว่าตัวเองคือคนเผาเรือนกระจก',
        en: 'Rin secretly lit a birthday candle for Fasai and dropped it — spending fifteen years certain she burned the sanctuary.',
      },
      secret: {
        id: 'hr-sec-rin',
        title: { th: 'ทำเทียนวันเกิดหล่นในวินาทีที่เกิดประกายไฟ', en: 'Dropped a Secret Birthday Candle as Sparks Flew' },
        description: {
          th: 'รินแอบเตรียมเทียนวันเกิดให้ฟ้าใสแล้วทำหล่นลงพื้นตอนไฟลุกพอดี จึงหนีหายไปจากเพื่อนทุกคนเพราะความละอาย',
          en: 'Rin dropped a surprise birthday candle at the exact second the heater arced, fleeing the friendship out of crushing guilt.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_RIN_REVEALED',
        revealImpact: {
          th: 'นำไปสู่การตรวจสอบเทียนที่ยังไม่ละลายและพิสูจน์ความบริสุทธิ์ของริน!',
          en: 'Leads straight to testing the unmelted candle and absolving Rin!',
        },
      },
      hiddenCondition: {
        type: 'FALSE_MEMORY',
        playerVisibleTitle: { th: 'แสงเทียนในความมืดที่หลอกหลอน', en: 'The Haunted Candle Flame' },
        playerVisibleDescription: {
          th: 'คุณจำได้ชัดว่าทันทีที่เทียนหลุดมือ แสงไฟสีส้มก็ลุกพรึ่บขึ้นรอบห้อง — คุณมั่นใจว่าเป็นความผิดของตัวเอง',
          en: 'You vividly remember orange flames flaring the split-second the candle left your fingers — convinced it was your fault.',
        },
        truthExplanation: {
          th: 'เทียนดับลงในแอ่งน้ำทันที ต้นเพลิงคือสายไฟลัดวงจรอีกฟากหนึ่งของห้อง',
          en: 'The candle died in a rainwater puddle; the fire began at the short-circuited wiring across the room.',
        },
        mechanicalEffect: {
          th: 'เทียบตำแหน่งเทียนกับแผงสายไฟเพื่อปลดเปลื้องความผิด 15 ปี',
          en: 'Compare the candle evidence against the wiring inspection report.',
        },
      },
      objective: {
        id: 'hr-obj-rin',
        title: { th: 'ปลดปล่อยตัวเองจากความผิดที่ไม่ได้ก่อ', en: 'Discover You Did Not Start the Fire' },
        description: {
          th: 'พิสูจน์ต้นเพลิงจากสายไฟชำรุดบนกระดานสืบสวน',
          en: 'Verify the electrical origin connection.',
        },
        requiredFlag: 'VERIFIED_ELECTRICAL_ORIGIN',
      },
      fallbackPostIncidentRole: 'MEMORY_CONTRIBUTOR',
      npcSummary: {
        th: 'แฟ้มริน: ทำเทียนวันเกิดหล่นตอน 20:05 น. พร้อมเสียงไฟฟ้าช็อต ทำให้เข้าใจผิดว่าตัวเองเป็นต้นเหตุไฟไหม้',
        en: 'Rin’s File: Dropped a candle at 20:05 simultaneously with an electrical arc, blaming herself ever since.',
      },
    },
    {
      id: 'hr-fasai',
      priority: 3,
      archetype: { th: 'ศิลปินสีน้ำผู้ติดอยู่ในความทรงจำ', en: 'The Watercolorist' },
      name: { th: 'ฟ้าใส ริมกระจก', en: 'Fasai the Painter' },
      age: 29,
      portrait: 'WITNESS',
      background: {
        th: 'อดีตเด็กสาวที่ติดอยู่หลังประตูเหล็กฝั่งตะวันออกในคืนไฟไหม้',
        en: 'The girl who was briefly trapped behind the rusted east iron door.',
      },
      personality: {
        th: 'ละเอียดอ่อน หวาดกลัวห้องปิดทึบ และระแวงการถูกทอดทิ้ง',
        en: 'Sensitive, claustrophobic, guarded against abandonment.',
      },
      knownInformation: {
        th: 'จำได้ว่าลูกบิดประตูเหล็กหมุนไม่ออกและเห็นเงาคนวิ่งออกไปจากหน้ากระจก',
        en: 'Remembers the iron door handle refusing to budge while a figure sprinted away from the glass.',
      },
      specialAbility: {
        name: { th: 'วาดภาพความทรงจำเทียบตำแหน่ง', en: 'Spatial Sketching' },
        description: {
          th: 'สังเกตรายละเอียดมุมมองและทิศทางของเงาสะท้อนได้ดี',
          en: 'Spots reflections and perspective clues clearly.',
        },
        preferredAction: 'OBSERVE',
      },
      characterStory: {
        th: 'ฟ้าใสเก็บความเจ็บปวดไว้ว่ามีเพื่อนคนหนึ่งจงใจดึงประตูขังเธอไว้ข้างใน',
        en: 'Fasai quietly believed a friend pulled the iron door shut on her.',
      },
      secret: {
        id: 'hr-sec-fasai',
        title: { th: 'เก็บเศษกระจกที่ถูกทุบช่วยชีวิตไว้โดยไม่รู้ว่าใครเป็นคนทุบ', en: 'Kept a Glass Shard From the Rescue Window' },
        description: {
          th: 'ตอนควันคละคลุ้งมีมือหนึ่งเอื้อมผ่านกระจกที่ถูกทุบแตกเข้ามาดึงเธอออก แต่เธอมองไม่เห็นหน้าและไม่เคยรู้ว่าเป็นต้นกล้า',
          en: 'Through thick smoke a hand reached through a smashed pane to pull her out — she never saw whose hand it was.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_FASAI_REVEALED',
        revealImpact: {
          th: 'เชื่อมโยงเข้ากับเรื่องราวของต้นกล้าและล้างความระแวงเรื่องการถูกขัง!',
          en: 'Connects directly to Tonkla’s rescue and erases the betrayal myth!',
        },
      },
      hiddenCondition: {
        type: 'FRAGMENTED_MEMORY',
        playerVisibleTitle: { th: 'เงาสะท้อนบนกระจกที่มีไอน้ำ', en: 'Shadow on Steamed Glass' },
        playerVisibleDescription: {
          th: 'คุณจำได้ว่าเห็นคนวิ่งหนีออกจากหน้าประตูตอนคุณทุบกระจกขอความช่วยเหลือ',
          en: 'You remember someone running away from the jammed door as you pounded on the glass.',
        },
        truthExplanation: {
          th: 'ต้นกล้าวิ่งไปหยิบพลั่วเหล็กข้างโรงเก็บอุปกรณ์เพื่อกลับมาทุบกระจกช่วยฟ้าใส',
          en: 'Tonkla sprinted to grab a garden spade to smash the glass and pull Fasai out.',
        },
        mechanicalEffect: {
          th: 'ซักถามเรื่องประตูเหล็กและผู้ที่ช่วยคุณออกมาจากควันไฟ',
          en: 'Compare notes on the iron door and the smashed rescue pane.',
        },
      },
      objective: {
        id: 'hr-obj-fasai',
        title: { th: 'รู้ความจริงว่าไม่มีใครทิ้งคุณไว้ข้างหลัง', en: 'Learn Nobody Abandoned You' },
        description: {
          th: 'พิสูจน์ความจริงเรื่องประตูเหล็กและการช่วยเหลือ',
          en: 'Verify the no-betrayal connection.',
        },
        requiredFlag: 'VERIFIED_NO_BETRAYAL',
      },
      fallbackPostIncidentRole: 'WITNESS',
      npcSummary: {
        th: 'แฟ้มฟ้าใส: ติดอยู่หลังประตูเหล็กฝั่งตะวันออก 40 วินาที ก่อนมีคนทุบกระจกข้างช่วยออกมาท่ามกลางควันหนา',
        en: 'Fasai’s File: Trapped 40 seconds behind the east door until someone smashed a side pane to pull her out.',
      },
    },
    {
      id: 'hr-tonkla',
      priority: 4,
      archetype: { th: 'ช่างไม้ผู้พูดน้อย', en: 'The Quiet Carpenter' },
      name: { th: 'ต้นกล้า สวนหิน', en: 'Tonkla the Carpenter' },
      age: 30,
      portrait: 'CARETAKER',
      background: {
        th: 'คนที่วิ่งไปคว้าพลั่วเหล็กมาทุบกระจกช่วยฟ้าใสในคืนปี 2011 จนมือถูกกระจกบาด',
        en: 'The teenager who grabbed a spade to smash the glass and rescue Fasai, cutting his palm.',
      },
      personality: {
        th: 'ใจเย็น ซื่อสัตย์ แต่ไม่ถนัดอธิบายความรู้สึก',
        en: 'Steady, loyal, struggles to put feelings into words.',
      },
      knownInformation: {
        th: 'รู้ดีว่าบานพับประตูเหล็กฝั่งตะวันออกขึ้นสนิมและฝืดมาตั้งแต่ฤดูฝนปี 2011',
        en: 'Knows the east iron door hinge had been rusted and warped all rainy season.',
      },
      specialAbility: {
        name: { th: 'ซ่อมและตรวจกลไกประตู', en: 'Craftsman’s Eye' },
        description: {
          th: 'ตรวจสอบกลอนประตูและร่องรอยความเสียหายของเรือนกระจกได้ทันที',
          en: 'Inspects hinges, latches, and physical damage cleanly.',
        },
        preferredAction: 'INVESTIGATE',
      },
      characterStory: {
        th: 'ต้นกล้าไม่เคยบอกฟ้าใสว่าเขาเป็นคนทุบกระจกช่วยเธอ เพราะกลัวผู้ดูแลจะดุด่าเรื่องทำกระจกโบราณแตก',
        en: 'Tonkla stayed silent about breaking the antique pane out of fear the caretaker would punish him.',
      },
      secret: {
        id: 'hr-sec-tonkla',
        title: { th: 'เป็นคนวิ่งไปหยิบพลั่วทุบกระจกช่วยฟ้าใส', en: 'Smashed the Conservatory Glass to Rescue Fasai' },
        description: {
          th: 'ต้นกล้าไม่ได้วิ่งหนี — เขารีบวิ่งไปโรงเก็บอุปกรณ์คว้าพลั่วมาทุบกระจกข้างช่วยดึงฟ้าใสออกจากควัน',
          en: 'Tonkla did not flee — he sprinted for a spade and shattered the side window to drag Fasai out of the smoke.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_TONKLA_REVEALED',
        revealImpact: {
          th: 'คลี่คลายบาดแผลในใจของฟ้าใสได้ในทันที!',
          en: 'Instantly resolves Fasai’s deepest wound from 2011!',
        },
      },
      hiddenCondition: {
        type: 'SECRET_OBLIGATION',
        playerVisibleTitle: { th: 'คำพูดที่ช้าไปสิบห้าปี', en: 'Words Fifteen Years Late' },
        playerVisibleDescription: {
          th: 'คุณเห็นฟ้าใสหลบหน้าคุณมาหลายปีโดยไม่รู้เลยว่าเธอเข้าใจผิดว่าคุณวิ่งหนีทิ้งเธอไว้',
          en: 'You never realized Fasai avoided you because she thought the shadow running from the door abandoned her.',
        },
        truthExplanation: {
          th: 'การบอกความจริงเรื่องพลั่วและรอยแผลที่มือเชื่อมความทรงจำทั้งสองเข้าด้วยกัน',
          en: 'Revealing the spade rescue unites both fractured memories.',
        },
        mechanicalEffect: {
          th: 'เปิดเผยความลับและเชื่อมโยงหลักฐานกลอนประตูเหล็ก',
          en: 'Reveal your secret and link the rusted latch evidence.',
        },
      },
      objective: {
        id: 'hr-obj-tonkla',
        title: { th: 'ซ่อมแซมความไว้วางใจที่ขาดหายไป', en: 'Mend the Broken Trust' },
        description: {
          th: 'นำกลุ่มไปสู่ความจริงร่วมกัน (Collective Truth)',
          en: 'Guide the group to Collective Truth.',
        },
        requiredEndingTypes: ['COLLECTIVE_TRUTH'],
      },
      fallbackPostIncidentRole: 'EVIDENCE_HOLDER',
      npcSummary: {
        th: 'แฟ้มต้นกล้า: ยืนยันว่าวิ่งไปหยิบพลั่วมาทุบกระจกช่วยฟ้าใสเมื่อประตูเหล็กขัดตัวเพราะสนิม',
        en: 'Tonkla’s File: Confirms sprinting for a spade to break the glass and rescue Fasai from the rusted jammed door.',
      },
    },
    {
      id: 'hr-caretaker',
      priority: 5,
      archetype: { th: 'อดีตผู้ดูแลบ้านพักเยาวชน', en: 'The Former Sanctuary Caretaker' },
      name: { th: 'ครูนที เรือนกระจก', en: 'Caretaker Natee' },
      age: 59,
      portrait: 'CARETAKER',
      background: {
        th: 'ผู้ดูแลบ้านพักเยาวชนในปี 2011 ที่พยายามประคองสถานที่นี้ด้วยงบประมาณอันน้อยนิด',
        en: 'Sanctuary caretaker in 2011 who struggled to maintain the conservatory on minimal funds.',
      },
      personality: {
        th: 'ใจดีแต่ขี้กังวล ปกปิดปัญหาซ่อมบำรุงเพราะกลัวบ้านพักถูกปิดเร็วกว่ากำหนด',
        en: 'Kind yet anxious; hid maintenance warnings hoping to keep the youth house open.',
      },
      knownInformation: {
        th: 'รู้ดีว่าหลังคาเรือนกระจกรั่วตรงแผงปลั๊กไฟเครื่องอบกล้วยไม้ตั้งแต่หนึ่งเดือนก่อนเกิดเหตุ',
        en: 'Knew the glass roof leaked directly over the orchid heater circuit a month before the fire.',
      },
      specialAbility: {
        name: { th: 'แฟ้มบำรุงรักษาปี 2011', en: 'Maintenance Archive' },
        description: {
          th: 'เปิดเผยเอกสารตรวจสอบอาคารที่ถูกเก็บเงียบไว้',
          en: 'Unlocks buried building inspection records.',
        },
        preferredAction: 'INVESTIGATE',
      },
      characterStory: {
        th: 'ครูนทีเก็บใบเตือนช่างไฟฟ้าใส่ลิ้นชักไว้เงียบ ๆ เพราะไม่มีงบซ่อม และไม่เคยรู้เลยว่าเด็ก ๆ ต่างกล่าวโทษกันเองมาตลอด 15 ปี',
        en: 'Natee hid the electrician’s warning note out of financial panic, never realizing the teenagers blamed one another for fifteen years.',
      },
      secret: {
        id: 'hr-sec-caretaker',
        title: { th: 'ซ่อนใบเตือนสายไฟชำรุดจากช่างไฟฟ้าปี 2011', en: 'Hid the 2011 Faulty Wiring Notice' },
        description: {
          th: 'ช่างไฟฟ้าเตือนไว้แล้วว่าปลั๊กเครื่องอบกล้วยไม้เสื่อมและเสี่ยงช็อตเมื่อฝนรั่ว แต่ครูนทีเก็บซ่อนไว้เพราะกลัวบ้านพักถูกสั่งปิด',
          en: 'An electrician warned the water-exposed incubator wire could spark; Natee hid the memo fearing immediate closure.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_NATEE_REVEALED',
        revealImpact: {
          th: 'พิสูจน์ได้ทันทีว่าไม่มีเด็กคนไหนเป็นคนจุดไฟเลย!',
          en: 'Immediately proves none of the friends started the fire!',
        },
      },
      hiddenCondition: {
        type: 'EMOTIONAL_CONFLICT',
        playerVisibleTitle: { th: 'ความเงียบของผู้ใหญ่', en: 'An Elder’s Silence' },
        playerVisibleDescription: {
          th: 'คุณเพิ่งตระหนักในคืนนี้ว่าการเงียบเรื่องสายไฟของคุณทำให้เด็กทั้งกลุ่มต้องทนทุกข์กับความรู้สึกผิดมา 15 ปี',
          en: 'Tonight you realize hiding the wiring notice condemned the teenagers to fifteen years of needless guilt.',
        },
        truthExplanation: {
          th: 'การสารภาพของครูนทีคือจุดเริ่มต้นของการเยียวยาทั้งกลุ่ม',
          en: 'Natee’s confession unlocks healing for the entire circle.',
        },
        mechanicalEffect: {
          th: 'เปิดเผยใบเตือนสายไฟเพื่อให้รินและเพื่อน ๆ เป็นอิสระจากอดีต',
          en: 'Reveal the wiring notice to free Rin and the group from guilt.',
        },
      },
      objective: {
        id: 'hr-obj-caretaker',
        title: { th: 'ปลดเปลื้องความผิดให้เด็ก ๆ ทุกคน', en: 'Absolve Every Former Resident' },
        description: {
          th: 'ยืนยันสาเหตุไฟฟ้าลัดวงจรและพาทุกคนสู่ความจริงร่วมกัน',
          en: 'Verify the electrical origin and reach Collective Truth.',
        },
        requiredFlag: 'VERIFIED_ELECTRICAL_ORIGIN',
      },
      fallbackPostIncidentRole: 'OBSERVER',
      npcSummary: {
        th: 'บันทึกครูนที: เก็บใบเตือนสายไฟเครื่องอบกล้วยไม้รั่วปี 2011 ไว้ในตู้เครื่องมือโดยไม่เคยบอกใคร',
        en: 'Caretaker Natee’s File: Kept the 2011 faulty-wiring electrician warning hidden inside the tool drawer.',
      },
    },
    {
      id: 'hr-pleng',
      priority: 6,
      archetype: { th: 'นักดนตรีผู้จำลำดับเวลาสลับกัน', en: 'The Violinist' },
      name: { th: 'เพลง พิรุณ', en: 'Pleng the Musician' },
      age: 29,
      portrait: 'JOURNALIST',
      background: {
        th: 'เพื่อนสนิทที่สุดของเมษาในวัยเยาว์ที่เลิกติดต่อกันไปหลังคืนไฟไหม้',
        en: 'Mesa’s closest childhood friend who cut all contact after the fire.',
      },
      personality: {
        th: 'อ่อนไหว จดจำภาพเหตุการณ์เป็นท่อน ๆ เหมือนโน้ตเพลงที่ขาดหาย',
        en: 'Expressive, remembers events as vivid out-of-order fragments.',
      },
      knownInformation: {
        th: 'จำได้ว่าเห็นเมษาถือกล่องวิ่งออกไปข้างนอกโดยมีควันลอยอยู่ด้านหลัง',
        en: 'Vividly remembers seeing Mesa sprint outside clutching a box with smoke billowing behind.',
      },
      specialAbility: {
        name: { th: 'เรียงลำดับเสียงและจังหวะเหตุการณ์', en: 'Rhythmic Recall' },
        description: {
          th: 'เชื่อมโยงลำดับเหตุการณ์บน Timeline ได้อย่างมีระบบ',
          en: 'Cross-checks event sequencing across the board.',
        },
        preferredAction: 'CONNECT_EVIDENCE',
      },
      characterStory: {
        th: 'เพลงเข้าใจผิดมาตลอดว่าเมษาทิ้งเธอไว้เพื่อรีบหอบกล่องของตัวเองหนีออกมาก่อน',
        en: 'Pleng spent fifteen years thinking Mesa abandoned her to flee with her own box first.',
      },
      secret: {
        id: 'hr-sec-pleng',
        title: { th: 'เก็บจดหมายตัดเพื่อนที่ไม่เคยส่งให้เมษา', en: 'Unsent Farewell Letter to Mesa' },
        description: {
          th: 'เพลงเขียนจดหมายต่อว่าเมษาหลังไฟไหม้แต่ไม่เคยกล้าส่ง และเก็บไว้จนถึงคืนนี้',
          en: 'Pleng wrote an angry letter blaming Mesa for running first, never mailed it, and carried it back tonight.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_PLENG_REVEALED',
        revealImpact: {
          th: 'เปิดบทสนทนาที่ทำให้เมษาและเพลงเทียบเวลา 20:15 น. ได้ตรงกัน',
          en: 'Opens the conversation allowing Mesa and Pleng to align the 20:15 timestamp.',
        },
      },
      hiddenCondition: {
        type: 'FALSE_MEMORY',
        playerVisibleTitle: { th: 'ลำดับภาพที่สลับหน้าหลัง', en: 'Inverted Memory Sequence' },
        playerVisibleDescription: {
          th: 'ในความทรงจำของคุณ ภาพเมษาถือกล่องวิ่งออกมากลายเป็นภาพแรกของคืนนั้น',
          en: 'In your memory, Mesa running out with a box plays as the opening scene of the fire.',
        },
        truthExplanation: {
          th: 'ภาพนั้นเกิดขึ้นเป็นฉากสุดท้ายตอน 20:15 น. หลังจากเมษาวิ่งกลับเข้าไปช่วยสมุดภาพของทุกคน',
          en: 'That moment actually occurred LAST at 20:15 after Mesa dashed back to rescue everyone’s journal.',
        },
        mechanicalEffect: {
          th: 'ตรวจสอบภาพถ่ายซีเปียที่ขอบไหม้เพื่อยืนยันลำดับเวลาก่อน-หลัง',
          en: 'Inspect the scorched sepia photograph to verify the true sequence.',
        },
      },
      objective: {
        id: 'hr-obj-pleng',
        title: { th: 'คืนดีกับความจริงและเพื่อนเก่า', en: 'Reconcile Memory & Friendship' },
        description: {
          th: 'พิสูจน์ว่าไม่มีใครทรยศกันในคืนนั้น',
          en: 'Verify the no-betrayal connection.',
        },
        requiredFlag: 'VERIFIED_NO_BETRAYAL',
      },
      fallbackPostIncidentRole: 'MESSAGE_SENDER',
      npcSummary: {
        th: 'แฟ้มเพลง: จำภาพเมษาถือกล่องวิ่งฝ่าควันได้ติดตา แต่สับสนช่วงเวลากับตอนทุกคนหนีออกจากประตูหน้า',
        en: 'Pleng’s File: Recalls Mesa emerging through smoke with a box, confusing the timestamp with the initial evacuation.',
      },
    },
    {
      id: 'hr-krit',
      priority: 7,
      archetype: { th: 'นักข่าวภาพถ่ายรุ่นพี่', en: 'The Older Photojournalist' },
      name: { th: 'กฤต กล้องฟิล์ม', en: 'Krit the Shutterbug' },
      age: 32,
      portrait: 'DETECTIVE',
      background: {
        th: 'รุ่นพี่ที่ถ่ายภาพกลุ่มในเรือนกระจกเมื่อปี 2011 ก่อนกลับไปเอาขาตั้งกล้องที่หอพัก',
        en: 'Senior resident who photographed the group in 2011 right before rain started.',
      },
      personality: {
        th: 'รอบคอบ ชอบพิสูจน์ทุกอย่างด้วยหลักฐานภาพถ่าย',
        en: 'Methodical, trusts photographic artifacts over nostalgia.',
      },
      knownInformation: {
        th: 'รู้ว่าภาพถ่ายซีเปียในกล่องทองเหลืองมีรอยนาฬิกาติดผนังด้านหลังชี้เวลา 19:40 น.',
        en: 'Knows the sepia print inside the capsule shows the conservatory wall clock reading 19:40.',
      },
      specialAbility: {
        name: { th: 'พิสูจน์เวลาจากภาพฟิล์ม', en: 'Photographic Chronology' },
        description: {
          th: 'เทียบหลักฐานภาพถ่ายเพื่อยืนยันลำดับเหตุการณ์ได้แม่นยำ',
          en: 'Matches photographic timestamps against memories.',
        },
        preferredAction: 'OBSERVE',
      },
      characterStory: {
        th: 'กฤตเคยถ่ายรูปมุมแผงไฟที่มีน้ำหยดไว้ในม้วนฟิล์มสำรองโดยบังเอิญ',
        en: 'Krit accidentally caught the leaking ceiling above the orchid socket on a spare film frame.',
      },
      secret: {
        id: 'hr-sec-krit',
        title: { th: 'ภาพฟิล์มสำรองที่เห็นน้ำรั่วลงแผงปลั๊กไฟ', en: 'Spare Negative Showing Ceiling Leak Over Outlet' },
        description: {
          th: 'ภาพฟิล์มที่กฤตถ่ายเวลา 19:45 น. เห็นหยดน้ำไหลลงแผงปลั๊กเครื่องอบกล้วยไม้ชัดเจน',
          en: 'Krit’s 19:45 film frame clearly shows rainwater trickling directly onto the orchid heater socket.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_KRIT_REVEALED',
        revealImpact: {
          th: 'เสริมหลักฐานไฟฟ้าลัดวงจรให้สมบูรณ์แบบ!',
          en: 'Cements photographic proof of the electrical short circuit!',
        },
      },
      hiddenCondition: {
        type: 'HIDDEN_MESSAGE',
        playerVisibleTitle: { th: 'รายละเอียดมุมภาพที่เพิ่งสังเกตเห็น', en: 'Background Detail in Print #7' },
        playerVisibleDescription: {
          th: 'เมื่อส่องภาพปี 2011 ใกล้ ๆ คุณเพิ่งสังเกตเห็นคราบน้ำไหลยาวบนผนังด้านหลังตู้กล้วยไม้',
          en: 'Zooming into the 2011 print reveals water streaking down the wall right into the orchid socket.',
        },
        truthExplanation: {
          th: 'ยืนยันต้นเพลิงจากความชื้นและสายไฟชำรุด',
          en: 'Confirms moisture-driven electrical ignition.',
        },
        mechanicalEffect: {
          th: 'แบ่งปันรายละเอียดภาพถ่ายเพื่อเชื่อมโยงกับใบเตือนช่างไฟ',
          en: 'Pair your print detail with the electrical warning memo.',
        },
      },
      objective: {
        id: 'hr-obj-krit',
        title: { th: 'บันทึกประวัติศาสตร์จริงของบ้านหลังนี้', en: 'Preserve the True Story' },
        description: {
          th: 'พาทุกคนบรรลุฉากจบ Collective Truth',
          en: 'Achieve Collective Truth.',
        },
        requiredEndingTypes: ['COLLECTIVE_TRUTH'],
      },
      fallbackPostIncidentRole: 'OBSERVER',
      npcSummary: {
        th: 'ภาพฟิล์มของกฤต: ฉากหลังเวลา 19:45 น. เห็นน้ำฝนหยดใส่แผงปลั๊กเครื่องทำความร้อนอย่างชัดเจน',
        en: 'Krit’s Negative: Background at 19:45 clearly captures rainwater dripping onto the heater outlet.',
      },
    },
    {
      id: 'hr-doctor',
      priority: 8,
      archetype: { th: 'นักจิตวิทยาผู้คอยประสานใจ', en: 'The Memory Counselor' },
      name: { th: 'หมอปิ่น ความทรงจำ', en: 'Dr. Pin the Counselor' },
      age: 35,
      portrait: 'DOCTOR',
      background: {
        th: 'อดีตรุ่นพี่บ้านพักเยาวชนที่เติบโตเป็นนักจิตวิทยาด้านความทรงจำและกลับมาช่วยดูแลเพื่อนคืนนี้',
        en: 'Former older resident turned memory psychologist accompanying tonight’s reunion.',
      },
      personality: {
        th: 'ใจเย็น อ่อนโยน และมองเห็นรูปแบบการป้องกันตัวของความทรงจำ',
        en: 'Calm, empathetic, recognizes defensive memory rewriting.',
      },
      knownInformation: {
        th: 'รู้ว่าความทรงจำในภาวะตื่นตระหนกมักสลับลำดับเวลาและโทษตัวเองเกินจริง',
        en: 'Knows panic routinely inverts memory chronology and inflates self-blame.',
      },
      specialAbility: {
        name: { th: 'ประคองความไว้วางใจ', en: 'Therapeutic Shield' },
        description: {
          th: 'ปกป้องเพื่อนจากการถูกกล่าวโทษในรอบตึงเครียด',
          en: 'Protects a friend from misdirected blame.',
        },
        preferredAction: 'PROTECT',
      },
      characterStory: {
        th: 'หมอปิ่นเป็นคนช่วยทำแผลลวกให้เมษาและแผลกระจกบาดให้ต้นกล้าในคืนปี 2011 แต่สัญญาว่าจะไม่บอกใคร',
        en: 'Pin bandaged both Mesa’s wrist burn and Tonkla’s glass-cut palm in 2011 under promises of silence.',
      },
      secret: {
        id: 'hr-sec-doctor',
        title: { th: 'สมุดปฐมพยาบาลปี 2011 บันทึกแผลของเมษาและต้นกล้า', en: '2011 First-Aid Log: Mesa’s Burn & Tonkla’s Cut' },
        description: {
          th: 'คืนนั้นหมอปิ่นทำแผลกระจกบาดที่มือให้ต้นกล้า (จากการทุบกระจกช่วยฟ้าใส) และแผลลวกที่ข้อมือให้เมษา (จากการคว้ากล่องทองเหลืองร้อน)',
          en: 'Pin treated Tonkla’s glass-cut palm (from saving Fasai) and Mesa’s brass-burn wrist (from saving the photo box) that night.',
        },
        isGuilty: false,
        revealFlag: 'SECRET_PIN_REVEALED',
        revealImpact: {
          th: 'พิสูจน์การเสียสละของทั้งเมษาและต้นกล้าด้วยบันทึกทางการแพทย์!',
          en: 'Corroborates both Mesa’s and Tonkla’s quiet heroism with physical records!',
        },
      },
      hiddenCondition: {
        type: 'SECRET_OBLIGATION',
        playerVisibleTitle: { th: 'คำสัญญาไม่เปิดเผยบันทึกปฐมพยาบาล', en: 'Pledge of Confidentiality' },
        playerVisibleDescription: {
          th: 'คุณเก็บสมุดทำแผลปี 2011 ไว้ตามคำขอของเพื่อนทั้งสอง แต่คืนนี้อาจถึงเวลาพูดความจริง',
          en: 'You kept the 2011 first-aid log quiet out of loyalty — tonight silence hurts more than truth.',
        },
        truthExplanation: {
          th: 'บันทึกทำแผลยืนยันการช่วยเหลือซึ่งกันและกันอย่างชัดเจน',
          en: 'The medical log confirms both rescues beyond doubt.',
        },
        mechanicalEffect: {
          th: 'เปิดเผยสมุดทำแผลเพื่อช่วยเชื่อมโยงความทรงจำของเพื่อนทุกคน',
          en: 'Share the first-aid log to reconcile everyone’s memories.',
        },
      },
      objective: {
        id: 'hr-obj-doctor',
        title: { th: 'เยียวยาความทรงจำทั้งกลุ่มก่อนเช้า', en: 'Heal the Group Memory Before Dawn' },
        description: {
          th: 'พาทุกคนไปถึง Collective Truth โดยไม่มีความแค้นหลงเหลือ',
          en: 'Guide everyone to Collective Truth.',
        },
        requiredEndingTypes: ['COLLECTIVE_TRUTH'],
      },
      fallbackPostIncidentRole: 'WITNESS',
      npcSummary: {
        th: 'สมุดปฐมพยาบาลหมอปิ่น (ปี 2011): ต้นกล้ามือถูกกระจกบาดจากการทุบหน้าต่าง เมษาข้อมือพองจากโลหะร้อน',
        en: 'Dr. Pin’s 2011 Log: Treated Tonkla for window-glass lacerations and Mesa for a hot-brass wrist burn.',
      },
    },
  ],
  cards: [
    {
      id: 'hr-evt-1',
      scenarioId: 'case-004',
      type: 'EVENT',
      title: { th: 'กล่องทองเหลืองที่ถูกขุดขึ้นก่อนวันรื้อถอน', en: 'The Brass Time Capsule Unearthed' },
      description: {
        th: 'ฝนพรำลงบนหลังคากระจกเก่า เมษาเปิดกล่องทองเหลืองปี 2011 บนโต๊ะหิน ภาพถ่ายซีเปียที่มุมไหม้เกรียมและสมุดผูกริบบิ้นสีเลือดหมูเผยให้เห็นความทรงจำที่แต่ละคนจำไม่ตรงกันเลย',
        en: 'Drizzle taps the cracked glass roof as Mesa opens the 2011 brass box. Inside lie scorched sepia prints and a burgundy-ribbon journal contradicting everyone’s memory of the fire.',
      },
      artwork: '/artwork/case-004.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 1,
      archiveCode: 'EVT-01',
      relatedEvidenceIds: ['hr-ev-photo'],
      relatedTimelineEventIds: ['hr-tl-1', 'hr-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'hr-ev-photo',
      scenarioId: 'case-004',
      type: 'EVIDENCE',
      title: { th: 'ภาพถ่ายซีเปียขอบไหม้และสมุดผูกริบบิ้น', en: 'Scorched Sepia Print & Ribbon Journal' },
      description: {
        th: 'ภาพถ่ายหมู่เวลา 19:40 น. มีคราบเขม่าไหม้เฉพาะมุมซ้าย และสมุดบันทึกมีรอยไหม้รูปฝ่ามือด้านนอก — พิสูจน์ว่ามีคนวิ่งย้อนเข้าไปคว้าออกมาตอนไฟเริ่มลุกแล้ว',
        en: 'The 19:40 group photo bears soot along its left margin while the journal cover shows a scorched grip — proving someone ran back in to save it.',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 1,
      archiveCode: 'EV-01',
      relatedEvidenceIds: ['hr-ev-hinge'],
      relatedTimelineEventIds: ['hr-tl-1', 'hr-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'hr-ev-wiring',
      scenarioId: 'case-004',
      type: 'EVIDENCE',
      title: { th: 'ใบเตือนช่างไฟฟ้าปี 2011 — แผงไฟตู้กล้วยไม้รั่ว', en: '2011 Electrician Warning — Leaking Orchid Circuit' },
      description: {
        th: 'กระดาษแจ้งซ่อมลงวันที่ก่อนไฟไหม้ 10 วัน: "น้ำฝนรั่วลงกล่องไฟเครื่องอบกล้วยไม้ เสี่ยงไฟฟ้าลัดวงจรสูงมาก ห้ามเสียบปลั๊กในวันฝนตก"',
        en: 'Dated ten days before the fire: "Roof leak drips straight onto orchid heater junction box. Severe short-circuit hazard during rain."',
      },
      artwork: '/artwork/ev-ledger.jpg',
      visibility: 'LOCKED',
      roundAvailability: 1,
      archiveCode: 'EV-02',
      relatedEvidenceIds: ['hr-ev-candle'],
      relatedTimelineEventIds: ['hr-tl-2'],
      isCriticalClue: true,
    },
    {
      id: 'hr-ev-candle',
      scenarioId: 'case-004',
      type: 'EVIDENCE',
      title: { th: 'แท่งเทียนวันเกิดที่ยังไม่ละลายใต้รางระบายน้ำ', en: 'Unmelted Birthday Candle in Floor Drain' },
      description: {
        th: 'ใต้แผ่นหินรางระบายน้ำพบแท่งเทียนสีอ่อนของริน ไส้เทียนเปียกดับสนิทและแทบไม่ละลาย อยู่ห่างจากจุดไหม้หลักถึงหกเมตร!',
        en: 'Wedged in the stone floor drain lies Rin’s birthday candle — damp wick snuffed instantly, six meters away from the char origin!',
      },
      artwork: '/artwork/ev-lamp-vial.jpg',
      visibility: 'LOCKED',
      roundAvailability: 1,
      archiveCode: 'EV-03',
      relatedEvidenceIds: ['hr-ev-wiring'],
      relatedTimelineEventIds: ['hr-tl-2'],
      isCriticalClue: true,
    },
    {
      id: 'hr-ev-hinge',
      scenarioId: 'case-004',
      type: 'EVIDENCE',
      title: { th: 'กลอนประตูเหล็กขึ้นสนิมและรอยพลั่วข้างหน้าต่าง', en: 'Heat-Warped Door Latch & Spade Marks' },
      description: {
        th: 'ประตูเหล็กฝั่งตะวันออกไม่ได้มีกลอนล็อกด้านนอกเลย — บานพับขึ้นสนิมและบิดงอจนติดค้างเอง ส่วนหน้าต่างข้าง ๆ มีรอยงัดทุบจากด้านนอกเพื่อช่วยคนข้างใน',
        en: 'The east door had NO exterior lock at all — its rusted hinge jammed shut on its own, while the side pane shows outward spade marks from a rescue.',
      },
      artwork: '/artwork/card-evidence.jpg',
      visibility: 'LOCKED',
      roundAvailability: 2,
      archiveCode: 'EV-04',
      relatedEvidenceIds: ['hr-ev-photo'],
      relatedTimelineEventIds: ['hr-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'hr-ev-firstaid',
      scenarioId: 'case-004',
      type: 'EVIDENCE',
      title: { th: 'สมุดปฐมพยาบาลคืนไฟไหม้ (20:30 น.)', en: '2011 First-Aid Notebook (20:30)' },
      description: {
        th: 'บันทึกทำแผลคืนนั้น: "ต้นกล้า — แผลกระจกบาดฝ่ามือลึก (ทุบกระจกช่วยเพื่อน), เมษา — แผลพองข้อมือจากโลหะร้อน (หยิบกล่องภาพถ่าย)"',
        en: 'Night entry: "Tonkla — deep palm cut from smashing window glass; Mesa — hot-metal wrist burn rescuing portrait box."',
      },
      artwork: '/artwork/ev-ledger.jpg',
      visibility: 'LOCKED',
      roundAvailability: 2,
      archiveCode: 'EV-05',
      relatedEvidenceIds: ['hr-ev-hinge', 'hr-ev-photo'],
      relatedTimelineEventIds: ['hr-tl-3', 'hr-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'hr-evt-2',
      scenarioId: 'case-004',
      type: 'EVENT',
      title: { th: 'พายุฝนหวนคืนเหมือนคืนปี 2011', en: 'Rain Returns Just Like 2011' },
      description: {
        th: 'เสียงเม็ดฝนกระทบหลังคากระจกดังซ้ำจังหวะเดิมเมื่อสิบห้าปีก่อน กลิ่นดินเปียกและใบเฟิร์นปลุกความทรงจำที่ทุกคนพยายามลืมขึ้นมาพร้อมกัน',
        en: 'Rain drums the glass roof in the exact rhythm of fifteen years ago, stirring every buried memory simultaneously.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 2,
      archiveCode: 'EVT-02',
      effect: { tensionDelta: 6 },
      relatedEvidenceIds: [],
      relatedTimelineEventIds: ['hr-tl-2'],
    },
    {
      id: 'hr-crisis-3',
      scenarioId: 'case-004',
      type: 'CRISIS',
      title: { th: 'เสียงกระทบกระทั่งของอดีต — เวลาที่บีบคั้นก่อนรถรื้อถอนมาถึง', en: 'Collision of Memories — Shortened Dawn Clock' },
      description: {
        th: 'อารมณ์และความเข้าใจผิด 15 ปีปะทุขึ้นกลางเรือนกระจก เหลือเวลาไม่มากก่อนฟ้าสาง เวลาอภิปรายในรอบนี้สั้นลง — ต้องช่วยกันเรียง Timeline ให้ถูกต้อง!',
        en: 'Fifteen years of unspoken hurt collide inside the conservatory. Discussion time shortens — align your timeline before dawn!',
      },
      artwork: '/artwork/card-anomaly.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 3,
      archiveCode: 'CRS-01',
      effect: { tensionDelta: 10, crisisRule: 'SHORTEN_TIMER' },
      relatedEvidenceIds: [],
      relatedTimelineEventIds: ['hr-tl-5'],
    },
    {
      id: 'hr-evt-4',
      scenarioId: 'case-004',
      type: 'EVENT',
      title: { th: 'เช้าวันรื้อถอน — สิ่งที่จะพาออกไปจากบ้านหลังนี้', en: 'Morning of Demolition — What We Carry Out' },
      description: {
        th: 'แสงเช้าส่องผ่านกระจกเปียกฝน รถรื้อถอนกำลังเดินทางมา ทุกคนต้องสรุปความจริงร่วมกันว่าเกิดอะไรขึ้นในปี 2011',
        en: 'Daylight breaks over wet iron arches. Before demolition begins, agree on the true story of the 2011 night.',
      },
      artwork: '/artwork/case-004.jpg',
      visibility: 'PUBLIC',
      roundAvailability: 4,
      archiveCode: 'EVT-04',
      relatedEvidenceIds: ['hr-ev-wiring', 'hr-ev-hinge'],
      relatedTimelineEventIds: ['hr-tl-5'],
    },
    // Private Memories & Messages
    {
      id: 'hr-mem-rin',
      scenarioId: 'case-004',
      type: 'MEMORY',
      memorySubtype: 'FALSE',
      title: { th: 'ความทรงจำ: เทียนที่หลุดมือและเปลวไฟสีส้ม', en: 'Memory: The Dropped Candle & Orange Flash' },
      description: {
        th: 'คุณจำได้ติดตาว่าตัวเองทำเทียนวันเกิดหล่นและวินาทีถัดมาห้องก็สว่างวาบด้วยไฟสีส้ม — คุณปักใจเชื่อมา 15 ปีว่าตัวเองเป็นคนจุดไฟเผาเรือนกระจก',
        en: 'You remember dropping the birthday candle and seeing orange fire explode the very next instant — blaming yourself for fifteen years.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-rin',
      roundAvailability: 1,
      archiveCode: 'MEM-01',
      relatedEvidenceIds: ['hr-ev-candle', 'hr-ev-wiring'],
      relatedTimelineEventIds: ['hr-tl-2'],
      isCriticalClue: true,
    },
    {
      id: 'hr-mem-fasai',
      scenarioId: 'case-004',
      type: 'MEMORY',
      memorySubtype: 'DISTORTED',
      title: { th: 'ความทรงจำ: ประตูเหล็กที่ปิดตายและเงาที่วิ่งห่างออกไป', en: 'Memory: Jammed Door & Retreating Shadow' },
      description: {
        th: 'คุณจำได้ว่าประตูเหล็กกระแทกปิดใส่หน้าคุณ แล้วเห็นเงาเพื่อนวิ่งหนีหายไปในสายฝนท่ามกลางควันไฟ',
        en: 'You remember the iron door slamming in your face and a friend’s shadow bolting away into the rain.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-fasai',
      roundAvailability: 1,
      archiveCode: 'MEM-02',
      relatedEvidenceIds: ['hr-ev-hinge', 'hr-ev-firstaid'],
      relatedTimelineEventIds: ['hr-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'hr-mem-pleng',
      scenarioId: 'case-004',
      type: 'MEMORY',
      memorySubtype: 'DISTORTED',
      title: { th: 'ความทรงจำ: เมษาถือกล่องวิ่งหนีออกมาก่อนใคร', en: 'Memory: Mesa Running Out First With a Box' },
      description: {
        th: 'คุณจำภาพเมษากอดกล่องวิ่งฝ่าควันออกมาเป็นภาพแรกสุดของเหตุการณ์ จนเชื่อว่าเธอห่วงของมากกว่าเพื่อน',
        en: 'You remember Mesa clutching a box through smoke as the very first scene — believing she cared more for objects than friends.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-pleng',
      roundAvailability: 1,
      archiveCode: 'MEM-03',
      relatedEvidenceIds: ['hr-ev-photo', 'hr-ev-firstaid'],
      relatedTimelineEventIds: ['hr-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'hr-mem-mesa',
      scenarioId: 'case-004',
      type: 'MEMORY',
      memorySubtype: 'TRUE',
      title: { th: 'ความทรงจำ: วิ่งย้อนกลับเข้าไปเวลา 20:15 น.', en: 'Memory: Dashing Back Inside at 20:15' },
      description: {
        th: 'หลังทุกคนออกมายืนนอกถนนกันหมดแล้ว คุณวิ่งย้อนกลับเข้าไปหยิบสมุดภาพและฟิล์มกลุ่มออกมาจนกล่องทองเหลืองร้อนลวกข้อมือ',
        en: 'Only after everyone stood safely outside did you sprint back in for the group album, scorching your wrist on the heated brass box.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-mesa',
      roundAvailability: 1,
      archiveCode: 'MEM-04',
      relatedEvidenceIds: ['hr-ev-photo', 'hr-ev-firstaid'],
      relatedTimelineEventIds: ['hr-tl-4'],
      isCriticalClue: true,
    },
    {
      id: 'hr-mem-tonkla',
      scenarioId: 'case-004',
      type: 'MEMORY',
      memorySubtype: 'TRUE',
      title: { th: 'ความทรงจำ: พลั่วเหล็กและกระจกบานข้าง', en: 'Memory: The Garden Spade & Side Pane' },
      description: {
        th: 'ตอนประตูเหล็กสนิมขัดติดเวลา 20:10 น. คุณตะโกนบอกฟ้าใสแต่เสียงฝนกลบหมด จึงรีบวิ่งไปหยิบพลั่วข้างโรงเก็บมาทุบกระจกข้างดึงเธอออกมา',
        en: 'When the rusted door jammed at 20:10, rain drowned your voice — so you sprinted to the shed for a spade to smash the side glass and pull Fasai free.',
      },
      npcDescription: {
        th: 'คำให้การของต้นกล้า (ช่างไม้): ยืนยันว่าตอนประตูเหล็กขัดตัวเวลา 20:10 น. เสียงฝนกลบเสียงเรียกหมด ตนจึงรีบวิ่งไปหยิบพลั่วมาทุบกระจกข้างช่วยฟ้าใสออกมา',
        en: 'Tonkla’s Statement: Confirms sprinting to the shed for a spade when the rusted east door jammed at 20:10 and smashing the side pane to rescue Fasai.',
      },
      artwork: '/artwork/card-memory.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-tonkla',
      roundAvailability: 2,
      archiveCode: 'MEM-05',
      relatedEvidenceIds: ['hr-ev-hinge', 'hr-ev-firstaid'],
      relatedTimelineEventIds: ['hr-tl-3'],
      isCriticalClue: true,
    },
    {
      id: 'hr-msg-caretaker',
      scenarioId: 'case-004',
      type: 'MESSAGE',
      messageSubtype: 'PRIVATE',
      title: { th: 'โน้ตในตู้เครื่องมือครูนที', en: 'Caretaker Natee’s Drawer Note' },
      description: {
        th: 'ใบเตือนเรื่องสายไฟเครื่องอบกล้วยไม้รั่วถูกเก็บไว้ในลิ้นชักล่างของโต๊ะเพาะชำ — ไม่มีเด็กคนไหนรู้เรื่องนี้เลยในปี 2011',
        en: 'The electrician’s faulty-wiring notice stayed hidden inside the potting bench drawer — none of the teenagers ever knew.',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-caretaker',
      roundAvailability: 2,
      archiveCode: 'MSG-01',
      relatedEvidenceIds: ['hr-ev-wiring'],
      relatedTimelineEventIds: ['hr-tl-2'],
    },
    {
      id: 'hr-msg-krit',
      scenarioId: 'case-004',
      type: 'MESSAGE',
      messageSubtype: 'PRIVATE',
      title: { th: 'ฟิล์มเฟรมที่ 7 — รอยน้ำบนผนังปลั๊กไฟ', en: 'Film Frame #7 — Rain Streak Into Outlet' },
      description: {
        th: 'ภาพถ่ายเวลา 19:45 น. ชี้ชัดว่าน้ำฝนไหลลงตรงกล่องไฟตู้กล้วยไม้ก่อนเกิดประกายไฟเพียง 20 นาที',
        en: 'The 19:45 exposure clearly captures rainwater streaming into the orchid heater box twenty minutes before the spark.',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-krit',
      roundAvailability: 2,
      archiveCode: 'MSG-02',
      relatedEvidenceIds: ['hr-ev-wiring'],
      relatedTimelineEventIds: ['hr-tl-1', 'hr-tl-2'],
    },
    {
      id: 'hr-msg-pin',
      scenarioId: 'case-004',
      type: 'MESSAGE',
      messageSubtype: 'PRIVATE',
      title: { th: 'บันทึกทำแผลคืนปี 2011', en: 'First-Aid Record From 2011' },
      description: {
        th: 'หมอปิ่นเก็บหลักฐานการทำแผลที่ยืนยันทั้งบาดแผลกระจกบาดของต้นกล้าและแผลลวกข้อมือของเมษา',
        en: 'Dr. Pin’s log confirms both Tonkla’s rescue laceration and Mesa’s brass-box burn.',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-doctor',
      roundAvailability: 2,
      archiveCode: 'MSG-03',
      relatedEvidenceIds: ['hr-ev-firstaid'],
      relatedTimelineEventIds: ['hr-tl-5'],
    },
    {
      id: 'hr-msg-capsule-note',
      scenarioId: 'case-004',
      type: 'MESSAGE',
      messageSubtype: 'LAST_MESSAGE',
      title: { th: 'กระดาษคำสัญญาใต้ก้นกล่องทองเหลือง', en: 'The Promise Folded at the Bottom of the Box' },
      description: {
        th: 'ข้อความลายมือเด็กทุกคนปี 2011: "ไม่ว่าสิบห้าปีข้างหน้าพวกเราจะเปลี่ยนไปแค่ไหน ถ้ามีเรื่องไม่เข้าใจกัน ห้ามเงียบหายไปโดยไม่ถามความจริง"',
        en: 'Signed by every teenager in 2011: "Fifteen years from now, whatever hurts us, promise never to vanish into silence without asking the truth."',
      },
      artwork: '/artwork/card-message.jpg',
      visibility: 'PRIVATE',
      ownerCharacterId: 'hr-mesa',
      roundAvailability: 3,
      archiveCode: 'MSG-04',
      relatedEvidenceIds: ['hr-ev-photo'],
      relatedTimelineEventIds: ['hr-tl-1'],
      isCriticalClue: true,
    },
  ],
  leads: [
    {
      id: 'hr-lead-bench',
      title: { th: 'เปิดลิ้นชักโต๊ะเพาะชำตรวจเอกสารซ่อมบำรุงปี 2011', en: 'Search Potting Bench for 2011 Maintenance Notes' },
      description: {
        th: 'ตรวจหาสาเหตุของประกายไฟบริเวณตู้เพาะกล้วยไม้',
        en: 'Check what caused the electrical flash by the orchid incubator.',
      },
      availableFromRound: 1,
      unlocksCardId: 'hr-ev-wiring',
      setsFlag: 'FOUND_WIRING_WARNING',
      requiredAction: 'INVESTIGATE',
    },
    {
      id: 'hr-lead-drain',
      title: { th: 'งัดตะแกรงรางระบายน้ำกลางเรือนกระจก', en: 'Lift the Central Stone Floor Drain' },
      description: {
        th: 'ตรวจหาแท่งเทียนที่รินทำหล่นในคืนไฟไหม้',
        en: 'Recover the birthday candle Rin dropped that night.',
      },
      availableFromRound: 1,
      unlocksCardId: 'hr-ev-candle',
      setsFlag: 'FOUND_INTACT_CANDLE',
      requiredAction: 'INVESTIGATE',
    },
    {
      id: 'hr-lead-door',
      title: { th: 'ตรวจสอบบานพับประตูเหล็กฝั่งตะวันออกและขอบหน้าต่าง', en: 'Inspect East Iron Door Hinge & Side Window' },
      description: {
        th: 'ดูว่าประตูถูกล็อกจากด้านนอกจริงหรือไม่ และใครทุบกระจกช่วยฟ้าใส',
        en: 'Verify whether the east door was locked or jammed, and examine the rescue marks.',
      },
      availableFromRound: 2,
      unlocksCardId: 'hr-ev-hinge',
      setsFlag: 'FOUND_WARPED_HINGE',
      requiredAction: 'FOLLOW_LEAD',
    },
    {
      id: 'hr-lead-kit',
      title: { th: 'เปิดกล่องปฐมพยาบาลเก่าในตู้พยาบาลเรือนกระจก', en: 'Open the 2011 First-Aid Cabinet' },
      description: {
        th: 'อ่านบันทึกบาดแผลคืนวันที่เกิดเพลิงไหม้',
        en: 'Read the injury log recorded at 20:30 on the night of the fire.',
      },
      availableFromRound: 2,
      unlocksCardId: 'hr-ev-firstaid',
      setsFlag: 'FOUND_FIRSTAID_LOG',
      requiredAction: 'INVESTIGATE',
    },
  ],
  rounds: [
    {
      roundNumber: 1,
      title: { th: 'รอบที่ 1 — กล่องความทรงจำที่ขัดแย้ง', en: 'Round 1 — Conflicting Fragments' },
      narrativeIntro: {
        th: 'กล่องทองเหลืองเปิดออกกลางเรือนกระจกเก่า ภาพถ่ายซีเปียชวนให้ทุกคนตั้งคำถามกับสิ่งที่ตัวเองเชื่อมา 15 ปี',
        en: 'The brass capsule opens beneath dripping glass, challenging fifteen years of private blame.',
      },
      publicEventCardIds: ['hr-evt-1', 'hr-ev-photo'],
      privateCardIds: ['hr-mem-rin', 'hr-mem-fasai', 'hr-mem-pleng', 'hr-mem-mesa'],
      allowedActions: ['INVESTIGATE', 'REVEAL', 'QUESTION', 'OBSERVE', 'CONNECT_EVIDENCE'],
      baseDiscussionSeconds: 180,
      votePrompt: {
        id: 'hr-vote-1',
        type: 'TRUTH',
        title: { th: 'มติรอบที่ 1 — ต้นเพลิงเวลา 20:05 น.', en: 'Round 1 Truth — What Sparked the 20:05 Fire?' },
        question: {
          th: 'จากเบาะแสเบื้องต้น ทุกคนคิดว่าไฟไหม้เริ่มจากอะไร?',
          en: 'From initial clues, what does the group believe sparked the 20:05 fire?',
        },
        revealMode: 'IMMEDIATE',
        allowAbstain: true,
        options: [
          {
            id: 'opt-fire-wiring',
            label: { th: 'น้ำฝนรั่วใส่สายไฟเครื่องอบกล้วยไม้ (อุบัติเหตุทางไฟฟ้า)', en: 'Rainwater Short-Circuit on the Orchid Heater' },
            setsFlag: 'TIMELINE_SLOT1_CORRECT',
            trustDelta: 8,
          },
          {
            id: 'opt-fire-candle',
            label: { th: 'เทียนวันเกิดที่ทำหล่นบนพื้น', en: 'The Dropped Birthday Candle' },
            setsFlag: 'TIMELINE_SLOT1_WRONG',
            tensionDelta: 8,
          },
          {
            id: 'opt-fire-arson',
            label: { th: 'มีใครบางคนตั้งใจจุดไฟ', en: 'Deliberate Arson by Someone Present' },
            setsFlag: 'TIMELINE_SLOT1_BLAME',
            tensionDelta: 12,
          },
        ],
        tieBreakerRule: 'FIRST_LEADING_OPTION',
        consequenceSummary: {
          th: 'การเทียบความทรงจำชิ้นแรกช่วยคลายปมความผิดในใจ',
          en: 'Reconciling the first timeline slot loosens fifteen years of silence.',
        },
      },
    },
    {
      roundNumber: 2,
      title: { th: 'รอบที่ 2 — เสียงฝนบนกระจกเก่า', en: 'Round 2 — Rain on Old Glass' },
      narrativeIntro: {
        th: 'ฝนตกหนักขึ้นจนเสียงเหมือนคืนปี 2011 ความทรงจำเรื่องประตูเหล็กและผู้ที่วิ่งฝ่าควันเริ่มปรากฏชัดเจน',
        en: 'Rain intensifies, echoing 2011 as memories of the rusted east door and smoky silhouettes collide.',
      },
      publicEventCardIds: ['hr-evt-2'],
      privateCardIds: ['hr-mem-tonkla', 'hr-msg-caretaker', 'hr-msg-krit', 'hr-msg-pin'],
      allowedActions: ['INVESTIGATE', 'FOLLOW_LEAD', 'REVEAL', 'CONNECT_EVIDENCE', 'PROTECT', 'OBSERVE'],
      baseDiscussionSeconds: 200,
      votePrompt: {
        id: 'hr-vote-2',
        type: 'TRUTH',
        title: { th: 'มติรอบที่ 2 — ความจริงของประตูเหล็กเวลา 20:10 น.', en: 'Round 2 Truth — The East Door at 20:10' },
        question: {
          th: 'เกิดอะไรขึ้นจริง ๆ ตอนที่ฟ้าใสติดอยู่หลังประตูเหล็ก?',
          en: 'What truly happened while Fasai stood behind the jammed east door?',
        },
        revealMode: 'SIMULTANEOUS',
        allowAbstain: true,
        options: [
          {
            id: 'opt-door-rescue',
            label: { th: 'บานพับสนิมติดขัดเอง และต้นกล้าวิ่งไปคว้าพลั่วมาทุบกระจกช่วย', en: 'Rusted Hinge Jammed — Tonkla Sprinted for a Spade to Rescue Her' },
            setsFlag: 'TIMELINE_SLOT2_CORRECT',
            trustDelta: 10,
          },
          {
            id: 'opt-door-betrayal',
            label: { th: 'มีคนผลักประตูขังไว้ในความตื่นตระหนก', en: 'Someone Panicked and Shut Her Inside' },
            setsFlag: 'TIMELINE_SLOT2_WRONG',
            tensionDelta: 10,
          },
        ],
        tieBreakerRule: 'ABSTAIN_STATUS_QUO',
        consequenceSummary: {
          th: 'ภาพเหตุการณ์เวลา 20:10 น. ถูกบันทึกลงบน Timeline ร่วมกัน',
          en: 'The 20:10 slot is locked into the shared reconstruction.',
        },
      },
    },
    {
      roundNumber: 3,
      title: { th: 'รอบที่ 3 — คำสัญญาที่ก้นกล่อง', en: 'Round 3 — The Promise at the Bottom' },
      narrativeIntro: {
        th: 'กระดาษคำสัญญาปี 2011 ถูกคลี่ออกท่ามกลางเวลาที่เหลือน้อยลงก่อนรุ่งสาง ทุกคนต้องทบทวนลำดับเวลาก่อน-หลังให้ตรงกัน',
        en: 'The 2011 promise unfolds as dawn nears. Reconcile the inverted memory sequence before morning.',
      },
      publicEventCardIds: ['hr-crisis-3'],
      privateCardIds: ['hr-msg-capsule-note'],
      allowedActions: ['INVESTIGATE', 'FOLLOW_LEAD', 'REVEAL', 'CONNECT_EVIDENCE', 'PROTECT', 'OBSERVE'],
      baseDiscussionSeconds: 180,
      votePrompt: {
        id: 'hr-vote-3',
        type: 'COOPERATION',
        title: { th: 'มติรอบที่ 3 — ให้อภัยความเงียบ 15 ปีหรือไม่?', en: 'Round 3 Cooperation — Forgive Fifteen Years of Silence?' },
        question: {
          th: 'ทุกคนพร้อมเปิดเผยความลับส่วนตัวที่เหลืออยู่เพื่อคืนความจริงให้เพื่อนร่วมรุ่นหรือไม่?',
          en: 'Will the circle release its last guarded secrets to heal the 2011 timeline?',
        },
        revealMode: 'IMMEDIATE',
        allowAbstain: true,
        options: [
          {
            id: 'opt-heal-circle',
            label: { th: 'เปิดใจรับฟังทุกความทรงจำโดยไม่กล่าวโทษกันอีก', en: 'Listen Without Blame & Reconcile Every Fragment' },
            setsFlag: 'HEALING_PACT',
            trustDelta: 12,
            tensionDelta: -10,
          },
          {
            id: 'opt-keep-distance',
            label: { th: 'หาข้อเท็จจริงเฉพาะส่วนที่พิสูจน์ได้ทางวัตถุเท่านั้น', en: 'Stick Strictly to Physical Facts, Keep Feelings Out' },
            setsFlag: 'DISTANT_INQUIRY',
          },
        ],
        tieBreakerRule: 'FIRST_LEADING_OPTION',
        consequenceSummary: {
          th: 'เรือนกระจกเงียบสงบลงเมื่อเสียงฝนค่อย ๆ ซา',
          en: 'Rain softens over the glass roof as the final hour approaches.',
        },
      },
    },
    {
      roundNumber: 4,
      title: { th: 'รอบที่ 4 — เรียงร้อยความทรงจำก่อนรื้อถอน', en: 'Round 4 — The Complete Timeline at Dawn' },
      narrativeIntro: {
        th: 'แสงอาทิตย์สาดผ่านหยดน้ำบนหลังคากระจก ถึงเวลาลงมติข้อสรุปสุดท้ายของคืนปี 2011',
        en: 'Morning light shines through rain-beaded glass. Seal your shared conclusion of the 2011 night.',
      },
      publicEventCardIds: ['hr-evt-4'],
      privateCardIds: [],
      allowedActions: ['REVEAL', 'CONNECT_EVIDENCE', 'INVESTIGATE', 'OBSERVE'],
      baseDiscussionSeconds: 160,
      votePrompt: {
        id: 'hr-vote-4',
        type: 'TRUTH',
        title: { th: 'คำตัดสินสุดท้าย — ความจริงของคืนปี 2011', en: 'Final Truth Vote — The True 2011 Story' },
        question: {
          th: 'Timeline ที่แท้จริงของคืนไฟไหม้เรือนกระจกคือข้อใด?',
          en: 'Which reconstructed timeline represents the true night of 2011?',
        },
        revealMode: 'SIMULTANEOUS',
        allowAbstain: false,
        options: [
          {
            id: 'verdict-true-timeline',
            label: { th: 'สายไฟรั่วทำให้เกิดไฟ (20:05) · ต้นกล้าทุบกระจกช่วยฟ้าใส (20:10) · เมษาวิ่งกลับไปช่วยสมุดภาพ (20:15) — ไม่มีใครทรยศใครเลย', en: 'Faulty Wire Sparked Fire (20:05) · Tonkla Rescued Fasai (20:10) · Mesa Rescued the Photo Box (20:15) — Zero Betrayal' },
            setsFlag: 'RECONSTRUCTED_TRUE_TIMELINE',
            trustDelta: 16,
          },
          {
            id: 'verdict-blame-caretaker',
            label: { th: 'โทษครูนทีและปล่อยให้เพื่อน ๆ แยกย้ายกันโดยไม่พูดถึงอดีตอีก', en: 'Blame Caretaker Natee & Walk Away Without Reconciling' },
            setsFlag: 'BITTER_SEPARATION',
            tensionDelta: 12,
          },
          {
            id: 'verdict-keep-sealed',
            label: { th: 'ปิดกล่องทองเหลืองไว้เหมือนเดิม ปล่อยให้ความทรงจำอยู่กับแต่ละคน', en: 'Close the Brass Box & Leave Each Memory Untouched' },
            setsFlag: 'SEALED_MEMORIES',
          },
        ],
        tieBreakerRule: 'ABSTAIN_STATUS_QUO',
        consequenceSummary: {
          th: 'ความจริงแห่งเรือนกระจกถูกบันทึกไว้ใน THE TRUTH FILE ตลอดกาล',
          en: 'The memory of the conservatory is archived forever in THE TRUTH FILE.',
        },
      },
    },
  ],
  endings: [
    {
      id: 'hr-end-collective',
      type: 'COLLECTIVE_TRUTH',
      priority: 1,
      title: { th: 'บ้านที่ยังคงจดจำ — และหัวใจที่กลับมาพบกัน', en: 'The House Remembered — And So Did We' },
      subtitle: { th: 'COLLECTIVE TRUTH · เรียงร้อย Timeline 2011 ได้ครบถ้วนและปลดเปลื้องความผิดให้ทุกคน', en: 'COLLECTIVE TRUTH · Every Fractured Memory Reconciled Before Demolition' },
      summary: {
        th: 'รินพ้นจากความรู้สึกผิด 15 ปี ฟ้าใสได้รู้ว่าต้นกล้าช่วยชีวิตเธอ และเพลงได้รู้ว่าเมษาเสี่ยงมือพองเพื่อรักษาสมุดภาพของทุกคนไว้ ไม่มีอาชญากรรมและไม่มีการทรยศในบ้านหลังนี้เลย',
        en: 'Rin is freed from fifteen years of false guilt, Fasai learns Tonkla rescued her, and Pleng discovers Mesa burned her wrist saving their shared album. There was never any betrayal inside these walls.',
      },
      epilogue: {
        th: 'แม้เรือนกระจกจะถูกรื้อถอนในตอนสาย แต่ทุกคนเดินออกมาพร้อมกันพร้อมกล่องทองเหลืองและมิตรภาพที่กลับคืนมาอย่างสมบูรณ์',
        en: 'Though the glass arches come down by noon, eight friends walk out together carrying the brass capsule and a healed past.',
      },
      isGroupVictory: true,
      condition: {
        requiredFlags: ['RECONSTRUCTED_TRUE_TIMELINE'],
        minDiscoveredEvidence: 3,
      },
    },
    {
      id: 'hr-end-bittersweet',
      type: 'BITTERSWEET_ENDING',
      priority: 2,
      title: { th: 'ความจริงที่มาถึงช้าไปหนึ่งก้าว', en: 'Truth Arriving a Step Too Late' },
      subtitle: { th: 'BITTERSWEET ENDING · รู้ต้นเพลิงแล้ว แต่รอยร้าวระหว่างคนยังไม่ได้รับการเยียวยา', en: 'BITTERSWEET ENDING · Facts Uncovered, Yet Distance Remains' },
      summary: {
        th: 'กลุ่มรู้สาเหตุของสายไฟชำรุด แต่เลือกกล่าวโทษผู้ดูแลและแยกย้ายกันไปโดยไม่เปิดใจคลี่คลายความเข้าใจผิดทั้งหมด',
        en: 'The faulty wire was exposed, yet bitterness kept the friends from healing every misunderstanding.',
      },
      epilogue: {
        th: 'เรือนกระจกหายไปในวันรุ่งขึ้น ทิ้งไว้เพียงความโล่งใจครึ่งหนึ่งและคำขอโทษที่ยังไม่ถูกเอ่ย',
        en: 'The conservatory vanishes the next day, leaving half-relief and unspoken apologies.',
      },
      isGroupVictory: false,
      condition: {
        requiredFlags: ['BITTER_SEPARATION'],
      },
    },
    {
      id: 'hr-end-secret',
      type: 'SECRET_REVEALED',
      priority: 3,
      title: { th: 'กล่องที่ปิดลงอีกครั้ง', en: 'The Capsule Closed Once More' },
      subtitle: { th: 'SECRET REVEALED · เลือกเก็บอดีตไว้ในกล่องทองเหลืองแทนการเปิดเผยทั้งหมด', en: 'SECRET REVEALED · Some Memories Were Left Safely Sealed' },
      summary: {
        th: 'ทุกคนเห็นความลับบางส่วนของกันและกัน แต่ตกลงปิดกล่องทองเหลืองลงโดยปล่อยให้เวลาเยียวยาเอง',
        en: 'Partial truths surfaced, yet the group chose to close the brass clasp and leave the rest to time.',
      },
      epilogue: {
        th: 'เปิดอ่าน THE TRUTH FILE เพื่อดูลำดับเหตุการณ์ฉบับสมบูรณ์ของคืนปี 2011',
        en: 'Open THE TRUTH FILE to inspect the complete 2011 chronology.',
      },
      isGroupVictory: true,
      condition: {
        requiredFlags: ['SEALED_MEMORIES'],
      },
    },
    {
      id: 'hr-end-unresolved',
      type: 'UNRESOLVED',
      priority: 4,
      title: { th: 'เศษกระจกที่ยังต่อไม่เต็มภาพ', en: 'Unfinished Mosaic of 2011' },
      subtitle: { th: 'UNRESOLVED · หลักฐานยังไม่พอเชื่อมความทรงจำทั้งหมดก่อนรุ่งสาง', en: 'UNRESOLVED · Missing Clues Left the 2011 Timeline Incomplete' },
      summary: {
        th: 'รุ่งสางมาถึงก่อนที่ทุกคนจะเชื่อมโยงหลักฐานทุกชิ้นได้ทัน ความทรงจำที่แตกต่างกันยังคงค้างคาอยู่',
        en: 'Dawn broke before every fragment could be verified on the board.',
      },
      epilogue: {
        th: 'ตรวจสอบ THE TRUTH FILE เพื่อเปรียบเทียบความทรงจำที่คลาดเคลื่อนของแต่ละคน',
        en: 'Inspect THE TRUTH FILE to compare each character’s memory against reality.',
      },
      isGroupVictory: false,
      condition: {},
    },
  ],
};

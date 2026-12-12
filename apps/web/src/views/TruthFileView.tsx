import React, { useEffect } from 'react';
import {
  t,
  type Locale,
  type TruthFileReport,
} from '@veil/game-core/public';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Link2,
  FileWarning,
  Users,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { soundEngine } from '../audio/SoundEngine';
import { UI_TEXT, pickText } from '../i18n/translations';

interface TruthFileViewProps {
  locale: Locale;
  truthFile: TruthFileReport;
  mode: 'LOCAL' | 'ONLINE';
  isHost: boolean;
  onPlayAgain: () => void;
  onExitToLibrary: () => void;
}

export const TruthFileView: React.FC<TruthFileViewProps> = ({
  locale,
  truthFile,
  mode,
  isHost,
  onPlayAgain,
  onExitToLibrary,
}) => {
  useEffect(() => {
    soundEngine.playTruthReveal();
  }, []);

  const caseInfo = truthFile.caseInfo;
  const cardById = (id: string) => truthFile.allCards.find((c) => c.id === id);

  return (
    <div className="min-h-screen bg-[#0B0B0D] pb-20 text-[#E5DEC9]">
      {/* Classified Header Banner */}
      <section className="relative overflow-hidden border-b border-[#A98C57]/35 bg-[#121115]">
        <div className="absolute inset-0 opacity-25">
          <img
            src={caseInfo.coverArtwork}
            alt={t(caseInfo.title, locale)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/80 to-[#0B0B0D]/60" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="border border-[#942A36] bg-[#6E1F28] px-3 py-1 font-archive text-[11px] tracking-[0.25em] text-[#E5DEC9] uppercase">
              DECLASSIFIED // THE TRUTH FILE
            </span>
            <span className="border border-[#A98C57]/40 bg-[#0B0B0D]/80 px-3 py-1 font-archive text-[11px] tracking-widest text-[#C7AB74]">
              {caseInfo.code} · {truthFile.ending.type}
            </span>
            <span className="border border-[#C7AB74]/60 bg-[#1B1810]/90 px-3 py-1 font-archive text-[11px] tracking-wider text-[#E5DEC9]">
              {locale === 'th' ? 'ประเภทจริง: ' : 'TRUE CLASSIFICATION: '}
              {pickText(UI_TEXT.postGameCategories[truthFile.trueCategory], locale)} ·{' '}
              {pickText(UI_TEXT.postGameCoopModes[truthFile.trueCoopMode], locale)}
            </span>
          </div>

          <h1 className="mt-5 font-editorial text-4xl text-[#E5DEC9] sm:text-5xl">
            {t(truthFile.ending.title, locale)}
          </h1>
          <p className="mt-2 font-archive text-xs tracking-widest text-[#C7AB74] uppercase">
            {t(truthFile.ending.subtitle, locale)}
          </p>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#E5DEC9]/95">
            {t(truthFile.ending.summary, locale)}
          </p>
          <p className="mt-3 max-w-3xl border-l-2 border-[#A98C57] pl-4 text-sm leading-relaxed text-[#CFC5AB] italic">
            {t(truthFile.ending.epilogue, locale)}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {(mode === 'LOCAL' || isHost) && (
              <button
                type="button"
                onClick={onPlayAgain}
                className="veil-btn-primary cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 font-archive text-xs tracking-[0.2em] uppercase"
              >
                <RotateCcw className="h-4 w-4" />
                <span>
                  {mode === 'ONLINE'
                    ? locale === 'th'
                      ? 'กลับสู่ห้อง Lobby เพื่อเล่นเรื่องอื่น'
                      : 'Return Room to Lobby'
                    : locale === 'th'
                      ? 'เริ่มคดีใหม่'
                      : 'Start Another Case'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitToLibrary}
              className="veil-btn-secondary cursor-pointer px-5 py-2.5 font-archive text-xs tracking-[0.2em] uppercase"
            >
              {locale === 'th' ? 'กลับสู่คลังแฟ้มคดี' : 'Back to Case Archive'}
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 pt-10 sm:px-6">
        {/* 1. Original Truth Dossier (Antique Paper contrast block) */}
        <section className="dossier-paper p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141417]/20 pb-3">
            <span className="font-archive text-xs font-semibold tracking-[0.24em] text-[#6E1F28] uppercase">
              SECTION 01 // THE ORIGINAL TRUTH
            </span>
            <span className="font-archive text-xs text-[#141417]/70">
              {truthFile.truth.hasKiller
                ? locale === 'th'
                  ? 'มีผู้ก่อเหตุจริง'
                  : 'PERPETRATOR PRESENT'
                : locale === 'th'
                  ? 'ไม่มีฆาตกรในคดีนี้'
                  : 'NO KILLER IN THIS CASE'}
            </span>
          </div>

          <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#0B0B0D] sm:text-3xl">
            {t(truthFile.truth.mainIncident, locale)}
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-archive text-xs font-semibold tracking-wider text-[#6E1F28] uppercase">
                {locale === 'th' ? 'กลไกและสาเหตุที่แท้จริง' : 'CAUSE & MECHANISM'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#141417]/90">
                {t(truthFile.truth.causeOfIncident, locale)}
              </p>
            </div>
            <div>
              <h3 className="font-archive text-xs font-semibold tracking-wider text-[#6E1F28] uppercase">
                {locale === 'th' ? 'คำอธิบายภาพรวมทั้งหมด' : 'COMPLETE CASE RESOLUTION'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#141417]/90">
                {t(truthFile.truth.fullExplanation, locale)}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Canonical True Timeline */}
        <section className="dossier-sheet p-6 sm:p-8">
          <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
            <Clock className="h-4 w-4" />
            SECTION 02 // {locale === 'th' ? 'ลำดับเวลาที่แท้จริง (TRUE TIMELINE)' : 'CANONICAL TRUE TIMELINE'}
          </h2>

          <div className="mt-6 space-y-4 border-l border-[#A98C57]/40 pl-6">
            {truthFile.allTimelineEvents.map((ev) => (
              <div key={ev.id} className="relative">
                <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 border border-[#C7AB74] bg-[#6E1F28]" />
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-archive text-sm font-semibold text-[#C7AB74]">
                    {ev.timestamp}
                  </span>
                  <h3 className="font-editorial text-xl text-[#E5DEC9]">
                    {t(ev.title, locale)}
                  </h3>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CFC5AB]">
                  {t(ev.description, locale)}
                </p>
              </div>
            ))}
          </div>

          {truthFile.playerPins.length > 0 && (
            <div className="mt-6 border-t border-[#A98C57]/20 pt-4">
              <p className="font-archive text-xs text-[#8A857C] uppercase">
                {locale === 'th' ? 'หมุดเวลาที่ผู้เล่นปักไว้ระหว่างสืบสวน' : 'TIMELINE PINS PLACED BY PLAYERS'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {truthFile.playerPins.map((pin) => {
                  const card = cardById(pin.cardId);
                  return (
                    <span
                      key={pin.id}
                      className="border border-[#A98C57]/25 bg-[#0F0E12] px-3 py-1.5 font-archive text-xs text-[#CFC5AB]"
                    >
                      [{pin.slotTimestamp}] {card ? t(card.title, locale) : pin.cardId} — {pin.pinnedByName}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* 3. Memory Reconciliation Matrix */}
        <section className="dossier-sheet p-6 sm:p-8">
          <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
            <FileWarning className="h-4 w-4" />
            SECTION 03 // {locale === 'th' ? 'เหตุผลเบื้องหลังความทรงจำที่ขัดแย้งกัน' : 'MEMORY RECONCILIATION MATRIX'}
          </h2>
          <p className="mt-2 text-xs text-[#8A857C]">
            {locale === 'th'
              ? 'ใน VEIL ไม่มีข้อขัดแย้งใดที่ไร้คำอธิบาย — นี่คือสาเหตุที่ความทรงจำแต่ละคนไม่ตรงกับความจริง'
              : 'Every perceptual discrepancy in VEIL has a concrete diegetic cause:'}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {truthFile.memoryReconciliations.map((rec) => {
              const memCard = cardById(rec.cardId);
              return (
                <div
                  key={rec.cardId}
                  className="border border-[#A98C57]/20 bg-[#0E0D11] p-4"
                >
                  <span className="font-archive text-[10px] tracking-widest text-[#A98C57]">
                    {memCard?.archiveCode ?? rec.cardId} · {memCard?.memorySubtype ?? 'MEMORY'}
                  </span>
                  <h3 className="mt-1 font-editorial text-lg text-[#E5DEC9]">
                    {memCard ? t(memCard.title, locale) : rec.cardId}
                  </h3>
                  <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
                    <div>
                      <span className="font-archive text-[#D48A92] uppercase">
                        {locale === 'th' ? 'สิ่งที่จำได้:' : 'Perceived:'}
                      </span>
                      <p className="mt-0.5 text-[#CFC5AB]">{t(rec.perceivedDetail, locale)}</p>
                    </div>
                    <div>
                      <span className="font-archive text-emerald-400/90 uppercase">
                        {locale === 'th' ? 'ความจริง:' : 'Actual Truth:'}
                      </span>
                      <p className="mt-0.5 text-[#E5DEC9]">{t(rec.actualTruth, locale)}</p>
                    </div>
                    <div className="border-t border-[#A98C57]/15 pt-2">
                      <span className="font-archive text-[#C7AB74] uppercase">
                        {locale === 'th' ? 'สาเหตุความคลาดเคลื่อน:' : 'Cause:'}
                      </span>
                      <p className="mt-0.5 text-[#CFC5AB]/85">{t(rec.causeOfDiscrepancy, locale)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Characters, Secrets & Hidden Conditions */}
        <section className="dossier-sheet p-6 sm:p-8">
          <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
            <Users className="h-4 w-4" />
            SECTION 04 // {locale === 'th' ? 'ตัวละคร ความลับ และเงื่อนไขที่ซ่อนอยู่' : 'CAST SECRETS & HIDDEN CONDITIONS'}
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {truthFile.characterSummaries.map((item) => (
              <div
                key={item.character.id}
                className={`border p-4 ${
                  item.wasCulprit
                    ? 'border-[#942A36] bg-[#1D1013]'
                    : 'border-[#A98C57]/20 bg-[#0E0D11]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-xl text-[#E5DEC9]">
                      {t(item.character.name, locale)}
                    </h3>
                    <p className="font-archive text-[11px] text-[#A98C57]">
                      {t(item.character.archetype, locale)} ·{' '}
                      {item.playerName
                        ? `${locale === 'th' ? 'ผู้เล่น' : 'Player'}: ${item.playerName}`
                        : 'NPC Case File'}
                    </p>
                  </div>
                  {item.wasCulprit && (
                    <span className="border border-[#942A36] bg-[#6E1F28] px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
                      {item.character.hiddenCondition.isUnconsciousCulprit
                        ? locale === 'th'
                          ? 'ผู้ก่อเหตุที่ไม่รู้ตัว'
                          : 'UNCONSCIOUS CULPRIT'
                        : locale === 'th'
                          ? 'ฆาตกรตัวจริง'
                          : 'CULPRIT'}
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-2 text-xs leading-relaxed">
                  <p className="text-[#CFC5AB]">
                    <span className="font-archive text-[#C7AB74]">
                      {locale === 'th' ? 'ความลับ: ' : 'Secret: '}
                    </span>
                    {t(item.character.secret.title, locale)} —{' '}
                    {t(item.character.secret.description, locale)}
                  </p>
                  <p className="text-[#CFC5AB]/85">
                    <span className="font-archive text-[#A98C57]">
                      {locale === 'th' ? 'เงื่อนไขซ่อนเร้น: ' : 'Hidden Condition: '}
                    </span>
                    {t(item.character.hiddenCondition.truthExplanation, locale)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Evidence Audit, Connections & Personal Objectives */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="dossier-sheet p-6">
            <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
              <Link2 className="h-4 w-4" />
              SECTION 05 // {locale === 'th' ? 'หลักฐานที่ค้นพบและความเชื่อมโยง' : 'EVIDENCE & CONNECTIONS'}
            </h2>
            <p className="mt-2 font-archive text-xs text-[#8A857C]">
              {locale === 'th' ? 'ค้นพบหลักฐาน' : 'Evidence Discovered'}:{' '}
              {truthFile.discoveredEvidenceIds.length} /{' '}
              {truthFile.discoveredEvidenceIds.length + truthFile.missedEvidenceIds.length} ·{' '}
              {locale === 'th' ? 'เชื่อมโยงสำเร็จ' : 'Verified Links'}:{' '}
              {truthFile.verifiedConnections.length} / {truthFile.allHiddenConnections.length}
            </p>

            <div className="mt-4 space-y-2">
              {truthFile.allHiddenConnections.map((hc) => {
                const found = truthFile.verifiedConnections.some((v) => v.id === hc.id);
                return (
                  <div
                    key={hc.id}
                    className={`border p-3 text-xs ${
                      found
                        ? 'border-[#A98C57]/50 bg-[#171611]'
                        : 'border-[#A98C57]/15 bg-[#0E0D11] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#E5DEC9]">{t(hc.title, locale)}</span>
                      <span className="font-archive text-[10px] text-[#C7AB74]">
                        {found
                          ? locale === 'th'
                            ? 'เชื่อมโยงแล้ว'
                            : 'VERIFIED'
                          : locale === 'th'
                            ? 'ยังไม่ถูกเชื่อม'
                            : 'MISSED'}
                      </span>
                    </div>
                    <p className="mt-1 text-[#CFC5AB]/85">{t(hc.insight, locale)}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="dossier-sheet p-6">
            <h2 className="font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
              SECTION 06 // {locale === 'th' ? 'เป้าหมายส่วนตัวและประวัติมติโหวต' : 'OBJECTIVES & VOTING RECORD'}
            </h2>

            <div className="mt-4 space-y-2">
              {truthFile.objectiveEvaluations.map((obj) => (
                <div
                  key={obj.playerId}
                  className="flex items-center justify-between border border-[#A98C57]/15 bg-[#0E0D11] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-medium text-[#E5DEC9]">{obj.playerName}</span>
                    <span className="block text-[#8A857C]">{t(obj.objectiveTitle, locale)}</span>
                  </div>
                  {obj.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-[#8A857C]" />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-[#A98C57]/20 pt-4 space-y-2">
              {truthFile.decisionsAndVotes.map((log) => (
                <p key={log.roundNumber} className="text-xs text-[#CFC5AB]">
                  <span className="font-archive text-[#A98C57]">R{log.roundNumber}:</span>{' '}
                  {t(log.voteSummary, locale)}
                </p>
              ))}
            </div>
          </section>
        </div>

        {/* 6. Unresolved Questions & Alternative Interpretations */}
        <section className="dossier-sheet p-6 sm:p-8">
          <h2 className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.22em] text-[#C7AB74] uppercase">
            <HelpCircle className="h-4 w-4" />
            SECTION 07 // {locale === 'th' ? 'คำถามที่ยังค้างคาและการตีความทางเลือก' : 'UNRESOLVED QUESTIONS & INTERPRETATIONS'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 text-sm text-[#CFC5AB]">
            <div>
              <h3 className="font-archive text-xs text-[#A98C57] uppercase">
                {locale === 'th' ? 'คำถามที่เหลือไว้หลังม่าน' : 'Lingering Questions'}
              </h3>
              <ul className="mt-2 space-y-2 list-disc pl-5">
                {truthFile.truth.unresolvedQuestions.map((q, i) => (
                  <li key={i}>{t(q, locale)}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-archive text-xs text-[#A98C57] uppercase">
                {locale === 'th' ? 'มุมมองตีความอื่น' : 'Alternative Perspectives'}
              </h3>
              <ul className="mt-2 space-y-2 list-disc pl-5">
                {truthFile.truth.alternativeInterpretations.map((a, i) => (
                  <li key={i}>{t(a, locale)}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

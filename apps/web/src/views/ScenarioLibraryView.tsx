import React, { useEffect, useMemo, useState } from 'react';
import {
  PUBLIC_CASE_CATALOG,
  t,
  type Locale,
  type PublicCaseSummary,
} from '@veil/game-core/public';
import {
  Users,
  Clock,
  AlertTriangle,
  Upload,
  X,
  CheckCircle2,
  Lock,
  Shuffle,
  Shield,
} from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';
import { soundEngine } from '../audio/SoundEngine';
import { localGameController } from '../controllers/LocalGameController';
import { onlineGameController } from '../controllers/OnlineGameController';

interface ScenarioLibraryViewProps {
  locale: Locale;
  onLaunchScenario: (
    scenarioId: string | 'RANDOM',
    mode: 'ONLINE' | 'LOCAL'
  ) => void;
}

export const ScenarioLibraryView: React.FC<ScenarioLibraryViewProps> = ({
  locale,
  onLaunchScenario,
}) => {
  const [cases, setCases] = useState<PublicCaseSummary[]>(PUBLIC_CASE_CATALOG);
  const [playerFilter, setPlayerFilter] = useState<number>(0);
  const [difficultyFilter, setDifficultyFilter] = useState<
    'ALL' | PublicCaseSummary['difficulty']
  >('ALL');
  const [durationFilter, setDurationFilter] = useState<'ALL' | 'SHORT' | 'LONG'>('ALL');
  const [selected, setSelected] = useState<PublicCaseSummary | null>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    void onlineGameController.fetchPublicCases().then((fetched) => {
      if (fetched.length > 0) setCases(fetched);
    });
  }, []);

  /**
   * STRICTLY SPOILER-FREE FILTERING (Section 3):
   * Filters ONLY by player count, duration, and difficulty — NEVER by hidden genre or truth category!
   */
  const filteredCases = useMemo(() => {
    return cases.filter((item) => {
      if (
        playerFilter > 0 &&
        (playerFilter < item.minPlayers || playerFilter > item.maxPlayers)
      ) {
        return false;
      }
      if (difficultyFilter !== 'ALL' && item.difficulty !== difficultyFilter) {
        return false;
      }
      if (durationFilter === 'SHORT' && item.estimatedMinutes > 30) {
        return false;
      }
      if (durationFilter === 'LONG' && item.estimatedMinutes <= 30) {
        return false;
      }
      return true;
    });
  }, [cases, playerFilter, difficultyFilter, durationFilter]);

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await localGameController.importCustomScenarioJson(text);
      if (result.ok && result.summary) {
        setCases((prev) => [
          ...prev.filter((c) => c.id !== result.summary!.id),
          result.summary!,
        ]);
        setImportStatus({
          ok: true,
          msg:
            locale === 'th'
              ? `นำเข้าแฟ้ม "${result.summary.code} — ${t(result.summary.title, locale)}" สำเร็จและผ่าน Spoiler Audit แล้ว`
              : `Imported "${result.summary.code} — ${t(result.summary.title, locale)}" — passed Spoiler Audit.`,
        });
      } else {
        setImportStatus({
          ok: false,
          msg: result.errorMessage || 'Scenario failed validation or Spoiler Audit',
        });
      }
    } catch (err) {
      setImportStatus({
        ok: false,
        msg: err instanceof Error ? err.message : 'Invalid JSON file',
      });
    }
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#A98C57]/25 pb-6 md:flex-row md:items-end">
        <div>
          <p className="inline-flex items-center gap-2 font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
            <Lock className="h-3.5 w-3.5 text-[#C7AB74]" />
            BLIND CASE ARCHIVE // CLASSIFICATION SEALED
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
            {locale === 'th' ? 'คลังแฟ้มคดีลับ VEIL' : 'VEIL Classified Case Archive'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#CFC5AB]/85">
            {locale === 'th'
              ? 'ทุกแฟ้มคดีปกปิดประเภทและสาเหตุที่แท้จริงไว้ทั้งหมด — ไม่มีใครรู้ล่วงหน้าว่าจะเผชิญหน้ากับอะไร จนกว่าการสืบสวนจะจบลงและเปิดผนึก THE TRUTH FILE'
              : 'Every case file seals its true classification and underlying cause. Nobody knows what truly awaits until THE TRUTH FILE unseals at game end.'}
          </p>
        </div>

        <label className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-2 font-archive text-xs tracking-wider uppercase">
          <Upload className="h-3.5 w-3.5 text-[#C7AB74]" />
          <span>{locale === 'th' ? 'นำเข้าแฟ้ม JSON (Local)' : 'Import JSON (Local)'}</span>
          <input
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
        </label>
      </div>

      {/* Blind Random Case Highlight Banner */}
      <div className="dossier-sheet mb-8 flex flex-col justify-between gap-5 border-[#8C2733]/70 bg-[#171114] p-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="border border-[#942A36] bg-[#6E1F28] px-2.5 py-0.5 font-archive text-[10px] tracking-[0.22em] text-[#E5DEC9] uppercase">
              BLIND RANDOM SELECTION
            </span>
            <span className="font-archive text-[11px] text-[#A98C57]">
              ZERO FOREKNOWLEDGE
            </span>
          </div>
          <h2 className="mt-2 font-editorial text-2xl text-[#E5DEC9]">
            {locale === 'th'
              ? 'สุ่มแฟ้มปริศนาโดยไม่เปิดเผยชื่อแฟ้มและแนวเรื่อง'
              : 'Draw a Random Classified File'}
          </h2>
          <p className="mt-1 text-sm text-[#CFC5AB]/85">
            {locale === 'th'
              ? 'ระบบสุ่มแฟ้มที่รองรับจำนวนผู้เล่นในห้องโดยอัตโนมัติ — แม้แต่ Host ก็ไม่ทราบว่าจะได้เปิดแฟ้มใดจนกว่าจะเริ่มสืบสวน'
              : 'Automatically draws a case matching your player count — not even the Host knows which file opens until play begins.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playDocumentTurn();
              onLaunchScenario('RANDOM', 'LOCAL');
            }}
            className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 font-archive text-xs tracking-wider uppercase"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#C7AB74]" />
            <span>{locale === 'th' ? 'สุ่มเล่นเครื่องเดียว' : 'Random Local'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playDocumentTurn();
              onLaunchScenario('RANDOM', 'ONLINE');
            }}
            className="veil-btn-primary cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 font-archive text-xs tracking-wider uppercase"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>{locale === 'th' ? 'สุ่มสร้างห้องออนไลน์' : 'Random Online'}</span>
          </button>
        </div>
      </div>

      {importStatus && (
        <div
          className={`mb-6 flex items-center justify-between border px-4 py-3 text-sm ${
            importStatus.ok
              ? 'border-[#A98C57] bg-[#191812] text-[#E5DEC9]'
              : 'border-[#942A36] bg-[#211013] text-[#F4C4C9]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {importStatus.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#C7AB74]" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-[#D96B77]" />
            )}
            {importStatus.msg}
          </span>
          <button
            type="button"
            onClick={() => setImportStatus(null)}
            aria-label={locale === 'th' ? 'ปิดแถบแจ้งเตือน' : 'Dismiss notice'}
            className="cursor-pointer p-1 text-[#8A857C] hover:text-[#E5DEC9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Spoiler-Free Archive Filters ONLY: Difficulty, Duration, Player Count */}
      <div className="mb-8 flex flex-col gap-4 border border-[#A98C57]/20 bg-[#121115] p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-archive text-[11px] text-[#8A857C] uppercase">
            {locale === 'th' ? 'ความยาก:' : 'Difficulty:'}
          </span>
          {(['ALL', 'STANDARD', 'INTRICATE', 'PSYCHOLOGICAL'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`cursor-pointer border px-3 py-1.5 font-archive text-xs transition-colors ${
                difficultyFilter === diff
                  ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                  : 'border-[#A98C57]/25 bg-[#16151A] text-[#CFC5AB] hover:border-[#A98C57]'
              }`}
            >
              {diff === 'ALL'
                ? locale === 'th'
                  ? 'ทุกระดับ'
                  : 'All'
                : pickText(UI_TEXT.difficulties[diff], locale)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-archive text-xs text-[#8A857C]">
              {locale === 'th' ? 'ระยะเวลา:' : 'Duration:'}
            </span>
            <select
              value={durationFilter}
              onChange={(e) =>
                setDurationFilter(e.target.value as 'ALL' | 'SHORT' | 'LONG')
              }
              className="border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-1.5 font-archive text-xs text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
            >
              <option value="ALL">{locale === 'th' ? 'ทุกช่วงเวลา' : 'Any Duration'}</option>
              <option value="SHORT">{locale === 'th' ? '≤ 30 นาที' : '≤ 30 min'}</option>
              <option value="LONG">{locale === 'th' ? '35–45 นาที' : '35+ min'}</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-archive text-xs text-[#8A857C]">
              {locale === 'th' ? 'ผู้เล่น:' : 'Players:'}
            </span>
            <select
              value={playerFilter}
              onChange={(e) => setPlayerFilter(Number(e.target.value))}
              className="border border-[#A98C57]/35 bg-[#0B0B0D] px-3 py-1.5 font-archive text-xs text-[#E5DEC9] focus:border-[#C7AB74] focus:outline-none"
            >
              <option value={0}>{locale === 'th' ? 'ทั้งหมด (2–8)' : 'Any (2–8)'}</option>
              {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {locale === 'th' ? 'คน' : 'Players'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Blind Case Files Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCases.map((item) => (
          <article
            key={item.id}
            className="dossier-sheet group flex flex-col overflow-hidden transition-all hover:border-[#C7AB74]/60"
          >
            <div className="relative h-52 overflow-hidden border-b border-[#A98C57]/20">
              <img
                src={item.coverArtwork}
                alt={t(item.title, locale)}
                loading="lazy"
                className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121115] via-[#121115]/25 to-transparent" />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="border border-[#A98C57]/60 bg-[#0B0B0D]/90 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#C7AB74]">
                  {item.code}
                </span>
                <span className="inline-flex items-center gap-1 border border-[#942A36] bg-[#6E1F28]/90 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
                  <Lock className="h-2.5 w-2.5" />
                  {item.classification}
                </span>
              </div>
              <span className="absolute bottom-3 left-3 font-archive text-[10px] tracking-widest text-[#C7AB74] uppercase">
                {pickText(UI_TEXT.difficulties[item.difficulty], locale)} ·{' '}
                {item.unlocked
                  ? locale === 'th'
                    ? 'ปลดล็อกแล้ว'
                    : 'UNLOCKED'
                  : 'SEALED'}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h2 className="font-editorial text-2xl text-[#E5DEC9]">
                {t(item.title, locale)}
              </h2>
              <p className="mt-1 font-archive text-[11px] text-[#8A857C]">
                {t(item.subtitle, locale)}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#CFC5AB]/85">
                {t(item.atmosphericTeaser, locale)}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-[#A98C57]/15 pt-3 font-archive text-xs text-[#8A857C]">
                <span className="inline-flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {item.minPlayers}–{item.maxPlayers}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    ~{item.estimatedMinutes}m
                  </span>
                </span>
                <span className="text-[#A98C57]">
                  {locale === 'th' ? 'ข้อมูลเบื้องหลัง: ลับ' : 'TRUTH: SEALED'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playDocumentTurn();
                    setSelected(item);
                  }}
                  className="veil-btn-secondary cursor-pointer py-2 font-archive text-[11px] uppercase"
                >
                  {locale === 'th' ? 'เปิดแฟ้ม' : 'Inspect'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCardOpen();
                    onLaunchScenario(item.id, 'LOCAL');
                  }}
                  className="veil-btn-secondary cursor-pointer py-2 font-archive text-[11px] uppercase"
                >
                  {locale === 'th' ? 'เครื่องเดียว' : 'Local'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCardOpen();
                    onLaunchScenario(item.id, 'ONLINE');
                  }}
                  className="veil-btn-primary cursor-pointer py-2 font-archive text-[11px] uppercase"
                >
                  {locale === 'th' ? 'ออนไลน์' : 'Online'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Spoiler-Free Classified Dossier Preview Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="dossier-sheet max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <div className="relative h-56 overflow-hidden border-b border-[#A98C57]/25">
              <img
                src={selected.coverArtwork}
                alt={t(selected.title, locale)}
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121115] via-[#121115]/40 to-transparent" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer absolute right-4 top-4 border border-[#A98C57]/40 bg-[#0B0B0D]/80 p-1.5 text-[#E5DEC9] hover:border-[#C7AB74]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <div className="flex items-center gap-2">
                  <span className="font-archive text-xs tracking-[0.22em] text-[#C7AB74]">
                    {selected.code}
                  </span>
                  <span className="border border-[#942A36] bg-[#6E1F28] px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
                    CLASSIFIED
                  </span>
                </div>
                <h2 className="mt-1 font-editorial text-3xl text-[#E5DEC9]">
                  {t(selected.title, locale)}
                </h2>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <h3 className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                  {locale === 'th'
                    ? 'บันทึกเบื้องต้นก่อนเข้าพื้นที่ (ไม่มีการสปอยล์)'
                    : 'PRE-ENTRY ARCHIVE BRIEFING (SPOILER-FREE)'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
                  {t(selected.publicBriefing, locale)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-y border-[#A98C57]/20 py-4 text-xs sm:grid-cols-4">
                <div>
                  <span className="block font-archive text-[#8A857C]">
                    {locale === 'th' ? 'ข้อมูลเบื้องหลัง' : 'CLASSIFICATION'}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 font-archive text-[#E39AA2]">
                    <Lock className="h-3 w-3" />
                    CLASSIFIED
                  </span>
                </div>
                <div>
                  <span className="block font-archive text-[#8A857C]">
                    {locale === 'th' ? 'จำนวนผู้เล่น' : 'PLAYERS'}
                  </span>
                  <span className="mt-1 block text-[#E5DEC9]">
                    {selected.minPlayers}–{selected.maxPlayers}
                  </span>
                </div>
                <div>
                  <span className="block font-archive text-[#8A857C]">
                    {locale === 'th' ? 'ระยะเวลา' : 'DURATION'}
                  </span>
                  <span className="mt-1 block text-[#E5DEC9]">
                    ~{selected.estimatedMinutes}m ({selected.totalRounds}{' '}
                    {locale === 'th' ? 'รอบ' : 'Rounds'})
                  </span>
                </div>
                <div>
                  <span className="block font-archive text-[#8A857C]">
                    {locale === 'th' ? 'ระดับความยาก' : 'DIFFICULTY'}
                  </span>
                  <span className="mt-1 block text-[#E5DEC9]">
                    {pickText(UI_TEXT.difficulties[selected.difficulty], locale)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border border-[#A98C57]/25 bg-[#111014] p-3.5 text-xs text-[#CFC5AB]">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#C7AB74]" />
                <span>
                  {locale === 'th'
                    ? 'ประเภทที่แท้จริงของเหตุการณ์ บทบาทลับ และลำดับเวลาจริงถูกปิดผนึกไว้บนเซิร์ฟเวอร์และจะเปิดเผยเฉพาะใน THE TRUTH FILE หลังจบเกมเท่านั้น'
                    : 'True case classification, hidden roles, and the canonical timeline remain sealed until THE TRUTH FILE unlocks after game end.'}
                </span>
              </div>

              {selected.contentWarnings.length > 0 && (
                <div className="border border-[#8C2733]/40 bg-[#1B1012] p-3 text-xs text-[#E5B8BE]">
                  <span className="inline-flex items-center gap-1.5 font-archive uppercase tracking-wider">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {locale === 'th' ? 'คำเตือนเนื้อหา:' : 'Content Advisory:'}
                  </span>{' '}
                  {selected.contentWarnings.map((w) => t(w, locale)).join(' · ')}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onLaunchScenario(selected.id, 'LOCAL')}
                  className="veil-btn-secondary cursor-pointer px-5 py-2.5 font-archive text-xs tracking-wider uppercase"
                >
                  {locale === 'th' ? 'เปิดแฟ้มเล่นเครื่องเดียว' : 'Play Local Pass & Play'}
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchScenario(selected.id, 'ONLINE')}
                  className="veil-btn-primary cursor-pointer px-5 py-2.5 font-archive text-xs tracking-wider uppercase"
                >
                  {locale === 'th' ? 'สร้างห้องออนไลน์ด้วยแฟ้มนี้' : 'Host Online With This File'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

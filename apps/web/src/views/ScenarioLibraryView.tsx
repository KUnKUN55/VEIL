import React, { useMemo, useState } from 'react';
import {
  getAllScenarios,
  registerCustomScenario,
  t,
  type Locale,
  type ScenarioCategory,
  type ScenarioDefinition,
} from '@veil/game-core';
import { Users, Clock, AlertTriangle, Upload, X, CheckCircle2 } from 'lucide-react';
import { UI_TEXT, pickText } from '../i18n/translations';

interface ScenarioLibraryViewProps {
  locale: Locale;
  onLaunchScenario: (scenarioId: string, mode: 'ONLINE' | 'LOCAL') => void;
}

export const ScenarioLibraryView: React.FC<ScenarioLibraryViewProps> = ({
  locale,
  onLaunchScenario,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ScenarioCategory>('ALL');
  const [playerFilter, setPlayerFilter] = useState<number>(0);
  const [selected, setSelected] = useState<ScenarioDefinition | null>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const scenarios = useMemo(() => {
    void refreshTick;
    return getAllScenarios().filter((sc) => {
      if (categoryFilter !== 'ALL' && sc.category !== categoryFilter) return false;
      if (playerFilter > 0 && (playerFilter < sc.minPlayers || playerFilter > sc.maxPlayers)) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, playerFilter, refreshTick]);

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ScenarioDefinition;
      const validation = registerCustomScenario(parsed);
      if (validation.valid) {
        setImportStatus({
          ok: true,
          msg:
            locale === 'th'
              ? `นำเข้า Scenario "${t(parsed.title, locale)}" สำเร็จและผ่านการตรวจสอบความถูกต้อง`
              : `Imported & validated scenario "${t(parsed.title, locale)}".`,
        });
        setRefreshTick((n) => n + 1);
      } else {
        setImportStatus({
          ok: false,
          msg: validation.issues.map((i) => `${i.code}: ${i.message}`).join(' | '),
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

  const categoryChoices: ('ALL' | ScenarioCategory)[] = [
    'ALL',
    'ACCIDENT_MYSTERY',
    'UNCONSCIOUS_KILLER',
    'SUPERNATURAL_MYSTERY',
    'MEMORY_FRAGMENTATION',
    'MURDER_MYSTERY',
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#A98C57]/25 pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-archive text-xs tracking-[0.25em] text-[#A98C57] uppercase">
            CASE ARCHIVE // SCENARIO LIBRARY
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-[#E5DEC9] sm:text-4xl">
            {locale === 'th' ? 'คลังแฟ้มคดี VEIL' : 'VEIL Case Archive'}
          </h1>
          <p className="mt-2 text-sm text-[#CFC5AB]/80">
            {locale === 'th'
              ? 'ทุกแฟ้มคดีรองรับผู้เล่น 2–8 คน พร้อมความทรงจำที่แตกต่าง ระบบเชื่อมโยงหลักฐาน และฉากจบหลายเส้นทาง'
              : 'Every case dynamically scales for 2–8 players with bespoke memories, Evidence Board links, and branching endings.'}
          </p>
        </div>

        <label className="veil-btn-secondary cursor-pointer inline-flex items-center gap-2 px-4 py-2 font-archive text-xs tracking-wider uppercase">
          <Upload className="h-3.5 w-3.5 text-[#C7AB74]" />
          <span>{locale === 'th' ? 'นำเข้า Scenario JSON' : 'Import Scenario JSON'}</span>
          <input
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
        </label>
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
            className="cursor-pointer p-1 text-[#8A857C] hover:text-[#E5DEC9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 border border-[#A98C57]/20 bg-[#121115] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {categoryChoices.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`cursor-pointer border px-3 py-1.5 font-archive text-xs transition-colors ${
                categoryFilter === cat
                  ? 'border-[#C7AB74] bg-[#6E1F28]/65 text-[#E5DEC9]'
                  : 'border-[#A98C57]/25 bg-[#16151A] text-[#CFC5AB] hover:border-[#A98C57]'
              }`}
            >
              {cat === 'ALL'
                ? locale === 'th'
                  ? 'ทุกแนวเรื่อง'
                  : 'All Genres'
                : pickText(UI_TEXT.categories[cat], locale)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-archive text-xs text-[#8A857C]">
            {locale === 'th' ? 'จำนวนผู้เล่น:' : 'Players:'}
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

      {/* Scenario Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {scenarios.map((sc) => (
          <article key={sc.id} className="dossier-sheet flex flex-col overflow-hidden">
            <div className="relative h-52 overflow-hidden border-b border-[#A98C57]/20">
              <img
                src={sc.coverArtwork}
                alt={t(sc.title, locale)}
                loading="lazy"
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121115] via-[#121115]/25 to-transparent" />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="border border-[#A98C57]/50 bg-[#0B0B0D]/90 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#C7AB74]">
                  {sc.code}
                </span>
                <span className="border border-[#E5DEC9]/20 bg-[#0B0B0D]/85 px-2 py-0.5 font-archive text-[10px] text-[#CFC5AB]">
                  {pickText(UI_TEXT.categories[sc.category], locale)}
                </span>
              </div>
              <span className="absolute bottom-3 left-3 font-archive text-[10px] tracking-widest text-[#C7AB74] uppercase">
                {sc.difficulty} · {pickText(UI_TEXT.coopModes[sc.coopMode], locale)}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h2 className="font-editorial text-2xl text-[#E5DEC9]">
                {t(sc.title, locale)}
              </h2>
              <p className="mt-1 text-xs text-[#A98C57] italic">
                "{t(sc.tagline, locale)}"
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#CFC5AB]/85">
                {t(sc.shortDescription, locale)}
              </p>

              <div className="mt-4 flex items-center gap-4 border-t border-[#A98C57]/15 pt-3 font-archive text-xs text-[#8A857C]">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {sc.minPlayers}–{sc.maxPlayers}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {sc.estimatedMinutes}m
                </span>
                <span>
                  {sc.totalRounds} {locale === 'th' ? 'รอบ' : 'Rounds'} · {sc.cards.length}{' '}
                  {locale === 'th' ? 'การ์ด' : 'Cards'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(sc)}
                  className="veil-btn-secondary cursor-pointer py-2 font-archive text-[11px] uppercase"
                >
                  {locale === 'th' ? 'รายละเอียด' : 'Dossier'}
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchScenario(sc.id, 'LOCAL')}
                  className="veil-btn-secondary cursor-pointer py-2 font-archive text-[11px] uppercase"
                >
                  {locale === 'th' ? 'เครื่องเดียว' : 'Local'}
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchScenario(sc.id, 'ONLINE')}
                  className="veil-btn-primary cursor-pointer py-2 font-archive text-[11px] uppercase"
                >
                  {locale === 'th' ? 'ออนไลน์' : 'Online'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Case Detail Modal */}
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
                <span className="font-archive text-xs tracking-[0.22em] text-[#C7AB74]">
                  {selected.code} · {pickText(UI_TEXT.categories[selected.category], locale)}
                </span>
                <h2 className="mt-1 font-editorial text-3xl text-[#E5DEC9]">
                  {t(selected.title, locale)}
                </h2>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <h3 className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                  {locale === 'th' ? 'ภูมิหลังของแฟ้มคดี (ปลอดสปอยล์)' : 'CASE BRIEFING (SPOILER-FREE)'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CFC5AB]">
                  {t(selected.fullBackground, locale)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-y border-[#A98C57]/20 py-4 text-xs sm:grid-cols-4">
                <div>
                  <span className="block font-archive text-[#8A857C]">
                    {locale === 'th' ? 'รูปแบบ' : 'MODE'}
                  </span>
                  <span className="mt-1 block text-[#E5DEC9]">
                    {pickText(UI_TEXT.coopModes[selected.coopMode], locale)}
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
                    {locale === 'th' ? 'ความยาว' : 'ROUNDS'}
                  </span>
                  <span className="mt-1 block text-[#E5DEC9]">
                    {selected.totalRounds} ({selected.estimatedMinutes}m)
                  </span>
                </div>
                <div>
                  <span className="block font-archive text-[#8A857C]">
                    {locale === 'th' ? 'การ์ด / ฉากจบ' : 'CARDS / ENDINGS'}
                  </span>
                  <span className="mt-1 block text-[#E5DEC9]">
                    {selected.cards.length} / {selected.endings.length}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
                  {locale === 'th' ? 'ตัวละครในคดี (8 บทบาท ปรับตามจำนวนคนอัตโนมัติ)' : 'CAST OF 8 CHARACTERS (AUTO-SCALED 2–8)'}
                </h3>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selected.characters.map((ch) => (
                    <div
                      key={ch.id}
                      className="border border-[#A98C57]/15 bg-[#0E0D11] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#E5DEC9]">{t(ch.name, locale)}</span>
                      <span className="block text-[#8A857C]">{t(ch.archetype, locale)}</span>
                    </div>
                  ))}
                </div>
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
                  {locale === 'th' ? 'เล่นบนเครื่องเดียว (Local)' : 'Play Local Pass & Play'}
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchScenario(selected.id, 'ONLINE')}
                  className="veil-btn-primary cursor-pointer px-5 py-2.5 font-archive text-xs tracking-wider uppercase"
                >
                  {locale === 'th' ? 'สร้างห้องออนไลน์ (Online)' : 'Host Online Room'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

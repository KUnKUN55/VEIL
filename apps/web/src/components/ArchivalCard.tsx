import React from 'react';
import { t, type CardDefinition, type Locale } from '@veil/game-core/public';

interface ArchivalCardProps {
  card: CardDefinition;
  locale: Locale;
  isPrivate?: boolean;
  compact?: boolean;
  actions?: React.ReactNode;
}

const TYPE_META: Record<
  CardDefinition['type'],
  { th: string; en: string; accent: string }
> = {
  EVIDENCE: { th: 'หลักฐาน', en: 'EVIDENCE', accent: 'border-[#A98C57] text-[#C7AB74]' },
  MEMORY: { th: 'ความทรงจำ', en: 'MEMORY', accent: 'border-[#9B7A54] text-[#D8BE94]' },
  EVENT: { th: 'เหตุการณ์', en: 'INCIDENT', accent: 'border-[#CFC5AB]/50 text-[#E5DEC9]' },
  MESSAGE: { th: 'ข้อความ', en: 'MESSAGE', accent: 'border-[#7E8D9B] text-[#B9C7D4]' },
  ANOMALY: { th: 'สิ่งผิดปกติ', en: 'ANOMALY', accent: 'border-[#8C2733] text-[#E39AA2]' },
  DECISION: { th: 'การตัดสินใจ', en: 'DECISION', accent: 'border-[#C7AB74] text-[#E5DEC9]' },
  CRISIS: { th: 'วิกฤตการณ์', en: 'CRISIS', accent: 'border-[#942A36] bg-[#6E1F28]/40 text-[#F4D0D4]' },
  SPECIAL: { th: 'พิเศษ', en: 'SPECIAL', accent: 'border-[#A98C57] text-[#E5DEC9]' },
};

export const ArchivalCard: React.FC<ArchivalCardProps> = ({
  card,
  locale,
  isPrivate = false,
  compact = false,
  actions,
}) => {
  const meta = TYPE_META[card.type];

  return (
    <article
      className={`dossier-sheet group flex flex-col overflow-hidden transition-colors hover:border-[#A98C57]/55 ${
        isPrivate ? 'border-[#8C2733]/55' : ''
      }`}
    >
      {!compact && (
        <div className="relative h-36 w-full overflow-hidden border-b border-[#A98C57]/20 bg-[#0B0B0D]">
          <img
            src={card.artwork}
            alt={t(card.title, locale)}
            loading="lazy"
            className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121115] via-[#121115]/25 to-transparent" />
          <div className="absolute left-3 top-2.5 flex items-center gap-2">
            <span className="border border-[#A98C57]/40 bg-[#0B0B0D]/85 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#C7AB74]">
              {card.archiveCode}
            </span>
            <span
              className={`border px-2 py-0.5 font-archive text-[10px] tracking-wider bg-[#0B0B0D]/85 ${meta.accent}`}
            >
              {locale === 'th' ? meta.th : meta.en}
            </span>
          </div>
          {isPrivate && (
            <span className="absolute right-3 top-2.5 border border-[#942A36] bg-[#6E1F28]/90 px-2 py-0.5 font-archive text-[10px] tracking-widest text-[#E5DEC9]">
              {locale === 'th' ? 'ความลับส่วนตัว' : 'CONFIDENTIAL'}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        {compact && (
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-archive text-[11px] tracking-widest text-[#C7AB74]">
              {card.archiveCode} · {locale === 'th' ? meta.th : meta.en}
            </span>
            {isPrivate && (
              <span className="font-archive text-[10px] uppercase tracking-widest text-[#D27C85]">
                {locale === 'th' ? 'ส่วนตัว' : 'PRIVATE'}
              </span>
            )}
          </div>
        )}

        <h4 className="font-editorial text-lg font-medium leading-snug text-[#E5DEC9]">
          {t(card.title, locale)}
        </h4>

        {!isPrivate && card.sourceAttribution && (
          <p className="mt-1 font-archive text-[10px] tracking-wider text-[#C7AB74] uppercase">
            {card.sourceAttribution.isNpc
              ? locale === 'th'
                ? `แฟ้มพยาน NPC · ${t(card.sourceAttribution.name, locale)} (${t(card.sourceAttribution.archetype, locale)})`
                : `NPC CASE FILE · ${t(card.sourceAttribution.name, locale)}`
              : locale === 'th'
                ? `เอกสารเปิดเผย · ${t(card.sourceAttribution.name, locale)}`
                : `DISCLOSED BY · ${t(card.sourceAttribution.name, locale)}`}
          </p>
        )}

        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#CFC5AB]/90">
          {t(card.description, locale)}
        </p>

        {actions && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#A98C57]/15 pt-3">
            {actions}
          </div>
        )}
      </div>
    </article>
  );
};

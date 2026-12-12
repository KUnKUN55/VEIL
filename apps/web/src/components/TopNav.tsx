import React from 'react';
import type { Locale } from '@veil/game-core/public';
import { Volume2, VolumeX, Globe, Settings, BookOpen, FolderOpen, Wifi } from 'lucide-react';
import { VeilLogo } from './VeilLogo';
import { UI_TEXT, pickText } from '../i18n/translations';
import type { AudioSettings } from '../audio/SoundEngine';
import { routeToPath, onSpaLinkClick } from '../routing';

export type AppRoute =
  | 'LANDING'
  | 'MENU'
  | 'SCENARIOS'
  | 'ONLINE_LOBBY'
  | 'LOCAL_SETUP'
  | 'GAME_ONLINE'
  | 'GAME_LOCAL'
  | 'HOW_TO_PLAY'
  | 'SETTINGS'
  | 'CREDITS';

interface TopNavProps {
  route: AppRoute;
  onNavigate: (r: AppRoute) => void;
  locale: Locale;
  onToggleLocale: () => void;
  audio: AudioSettings;
  onToggleAudio: () => void;
  activeOnlineRoomCode?: string | null;
  onReturnToOnlineGame?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  route,
  onNavigate,
  locale,
  onToggleLocale,
  audio,
  onToggleAudio,
  activeOnlineRoomCode,
  onReturnToOnlineGame,
}) => {
  const isInGame = route === 'GAME_ONLINE' || route === 'GAME_LOCAL';
  if (isInGame) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-[#A98C57]/20 bg-[#0B0B0D]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <a
          href={routeToPath('LANDING')}
          onClick={(e) => onSpaLinkClick(e, 'LANDING', onNavigate)}
          className="cursor-pointer text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C7AB74]"
          aria-label="VEIL Home"
        >
          <VeilLogo variant="compact" />
        </a>

        <nav className="hidden items-center gap-6 text-sm text-[#CFC5AB] md:flex" aria-label="Main navigation">
          <a
            href={routeToPath('MENU')}
            onClick={(e) => onSpaLinkClick(e, 'MENU', onNavigate)}
            className={`cursor-pointer tracking-wider transition-colors hover:text-[#E5DEC9] ${
              route === 'MENU' ? 'text-[#C7AB74] border-b border-[#C7AB74] pb-0.5' : ''
            }`}
          >
            {pickText(UI_TEXT.nav.playNow, locale)}
          </a>
          <a
            href={routeToPath('SCENARIOS')}
            onClick={(e) => onSpaLinkClick(e, 'SCENARIOS', onNavigate)}
            className={`cursor-pointer inline-flex items-center gap-1.5 tracking-wider transition-colors hover:text-[#E5DEC9] ${
              route === 'SCENARIOS' ? 'text-[#C7AB74] border-b border-[#C7AB74] pb-0.5' : ''
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            {pickText(UI_TEXT.nav.scenarios, locale)}
          </a>
          <a
            href={routeToPath('HOW_TO_PLAY')}
            onClick={(e) => onSpaLinkClick(e, 'HOW_TO_PLAY', onNavigate)}
            className={`cursor-pointer inline-flex items-center gap-1.5 tracking-wider transition-colors hover:text-[#E5DEC9] ${
              route === 'HOW_TO_PLAY' ? 'text-[#C7AB74] border-b border-[#C7AB74] pb-0.5' : ''
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {pickText(UI_TEXT.nav.howToPlay, locale)}
          </a>
          <a
            href={routeToPath('CREDITS')}
            onClick={(e) => onSpaLinkClick(e, 'CREDITS', onNavigate)}
            className={`cursor-pointer tracking-wider transition-colors hover:text-[#E5DEC9] ${
              route === 'CREDITS' ? 'text-[#C7AB74] border-b border-[#C7AB74] pb-0.5' : ''
            }`}
          >
            {pickText(UI_TEXT.nav.credits, locale)}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {activeOnlineRoomCode && onReturnToOnlineGame && (
            <button
              type="button"
              onClick={onReturnToOnlineGame}
              className="veil-btn-primary cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 font-archive text-[11px] uppercase"
            >
              <Wifi className="h-3.5 w-3.5 text-emerald-300" />
              <span>
                {locale === 'th'
                  ? `กลับห้อง ${activeOnlineRoomCode}`
                  : `ROOM ${activeOnlineRoomCode}`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={locale === 'th' ? 'เปิดหรือปิดเสียงบรรยากาศ' : 'Toggle Atmosphere Audio'}
            className="cursor-pointer inline-flex items-center gap-1.5 border border-[#A98C57]/30 bg-[#141417] px-2.5 py-1.5 font-archive text-xs text-[#CFC5AB] transition-colors hover:border-[#C7AB74] hover:text-[#E5DEC9]"
            title={locale === 'th' ? 'เปิด/ปิดเสียงบรรยากาศ' : 'Toggle Atmosphere Audio'}
          >
            {audio.enabled && !audio.muted ? (
              <Volume2 className="h-3.5 w-3.5 text-[#C7AB74]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#8A857C]" />
            )}
            <span className="hidden sm:inline">
              {audio.enabled && !audio.muted
                ? locale === 'th'
                  ? 'เสียงเปิด'
                  : 'SOUND'
                : locale === 'th'
                  ? 'เสียงปิด'
                  : 'MUTED'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            className="cursor-pointer inline-flex items-center gap-1.5 border border-[#A98C57]/30 bg-[#141417] px-2.5 py-1.5 font-archive text-xs text-[#CFC5AB] transition-colors hover:border-[#C7AB74] hover:text-[#E5DEC9]"
            aria-label={locale === 'th' ? 'สลับภาษา ไทย/อังกฤษ' : 'Toggle Language'}
          >
            <Globe className="h-3.5 w-3.5 text-[#A98C57]" />
            <span>{locale.toUpperCase()}</span>
          </button>

          <a
            href={routeToPath('SETTINGS')}
            onClick={(e) => onSpaLinkClick(e, 'SETTINGS', onNavigate)}
            className={`cursor-pointer border border-[#A98C57]/30 bg-[#141417] p-1.5 text-[#CFC5AB] transition-colors hover:border-[#C7AB74] hover:text-[#E5DEC9] ${
              route === 'SETTINGS' ? 'border-[#C7AB74] text-[#C7AB74]' : ''
            }`}
            aria-label={pickText(UI_TEXT.nav.settings, locale)}
          >
            <Settings className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
};

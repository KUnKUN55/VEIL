import type React from 'react';
import type { AppRoute } from './components/TopNav';

export const ROUTE_TO_PATH: Record<AppRoute, string> = {
  LANDING: '/',
  MENU: '/menu',
  SCENARIOS: '/cases',
  ONLINE_LOBBY: '/online',
  LOCAL_SETUP: '/local',
  GAME_ONLINE: '/play/online',
  GAME_LOCAL: '/play/local',
  HOW_TO_PLAY: '/how-to-play',
  SETTINGS: '/settings',
  CREDITS: '/credits',
};

export function routeToPath(route: AppRoute, search?: string): string {
  const base = ROUTE_TO_PATH[route] ?? '/';
  if (!search) return base;
  return search.startsWith('?') ? `${base}${search}` : `${base}?${search}`;
}

export function pathToRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  switch (clean) {
    case '/menu':
      return 'MENU';
    case '/cases':
    case '/scenarios':
      return 'SCENARIOS';
    case '/online':
      return 'ONLINE_LOBBY';
    case '/local':
      return 'LOCAL_SETUP';
    case '/play/online':
      return 'GAME_ONLINE';
    case '/play/local':
      return 'GAME_LOCAL';
    case '/how-to-play':
      return 'HOW_TO_PLAY';
    case '/settings':
      return 'SETTINGS';
    case '/credits':
      return 'CREDITS';
    case '/':
    default:
      return 'LANDING';
  }
}

/**
 * Progressive SPA link click handler: preserves Cmd/Ctrl/Shift/middle-click new-tab behavior
 * while routing normal primary clicks smoothly via History API.
 */
export function onSpaLinkClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  route: AppRoute,
  onNavigate: (r: AppRoute) => void,
  beforeNavigate?: () => void
): void {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  ) {
    return;
  }
  e.preventDefault();
  beforeNavigate?.();
  onNavigate(route);
}

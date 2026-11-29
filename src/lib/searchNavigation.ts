import type { Location } from 'react-router-dom';

export interface SearchOrigin {
  key: string;
  pathname: string;
  search: string;
  hash: string;
  scrollY: number;
}

/** 路由 state 只用于站内搜索，不改变普通页签/目录导航行为。 */
export function makeSearchOrigin(location: Location, scrollY: number): SearchOrigin {
  return { key: location.key, pathname: location.pathname, search: location.search,
    hash: location.hash, scrollY: Math.max(0, Number.isFinite(scrollY) ? scrollY : 0) };
}

export function getSearchOrigin(state: unknown): SearchOrigin | null {
  if (!state || typeof state !== 'object') return null;
  const origin = (state as { searchOrigin?: SearchOrigin }).searchOrigin;
  if (!origin || typeof origin.key !== 'string' || typeof origin.pathname !== 'string' ||
      !origin.pathname.startsWith('/') || origin.pathname.startsWith('//') ||
      typeof origin.search !== 'string' || typeof origin.hash !== 'string' ||
      !Number.isFinite(origin.scrollY) || origin.scrollY < 0) return null;
  return origin;
}

// 独立快照不受页面转场期间 scroll 事件覆盖。按历史条目隔离。
const snapshots = new Map<string, SearchOrigin>();
export function rememberSearchOrigin(origin: SearchOrigin) {
  snapshots.set(origin.key, origin);
  if (snapshots.size > 100) {
    const oldest = snapshots.keys().next().value;
    if (oldest !== undefined) snapshots.delete(oldest);
  }
}

export function takeSearchScroll(location: Location): number | undefined {
  const origin = snapshots.get(location.key);
  if (!origin || origin.pathname !== location.pathname || origin.search !== location.search || origin.hash !== location.hash) return undefined;
  snapshots.delete(location.key);
  return origin.scrollY;
}

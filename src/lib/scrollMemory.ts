import { useEffect } from 'react';
import type { Location, NavigationType } from 'react-router-dom';
import { takeSearchScroll } from './searchNavigation';
import { getResumeReading, resumeScrollTop } from './continueReading';

/** 历史条目的滚动位置：会话内前进 / 后退（POP）时按 location.key 精确恢复 */
const positions = new Map<string, number>();

/** 刷新页面后恢复用：sessionStorage 按「路径 + 查询」持久化 */
const STORAGE_PREFIX = 'hb-scroll:';

const storageKey = (pathname: string, search: string) =>
  `${STORAGE_PREFIX}${pathname}${search}`;

function readPersisted(key: string): number | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null) return null;
    const y = Number(raw);
    return Number.isFinite(y) ? y : null;
  } catch {
    return null; // 隐私模式等禁用存储的场景：只保留内存记忆
  }
}

function persist(key: string, y: number) {
  try {
    sessionStorage.setItem(key, String(y));
  } catch {
    /* 同上，忽略 */
  }
}

/**
 * 顶栏「返回」的信号：目标页正是刚离开的那一页时，恢复**目标页自己**离开时的滚动位置，
 * 而不是像普通导航那样回顶部。
 *
 * 信号本身不携带坐标：恢复值由目标页按「路径 + 查询」从它自己的滚动记录里取。
 * 这是因为点击返回时读到的 window.scrollY 是当前页（详情页）的位置，
 * 拿它去恢复上一级只会把人送回顶部。
 *
 * 走 route state 而不是全局开关：state 跟着这一条历史记录走，刷新或再前进都不会误恢复。
 */
const RESTORE_KEY = 'restoreScroll';

export interface RestoreScrollState {
  /** 占位：恢复值在目标页现取，这里只表达「这是一次原位返回」 */
  restore: true;
}

export function makeRestoreScroll(): Record<typeof RESTORE_KEY, RestoreScrollState> {
  return { [RESTORE_KEY]: { restore: true } };
}

export function getRestoreScroll(state: unknown): RestoreScrollState | null {
  if (!state || typeof state !== 'object') return null;
  const restore = (state as Record<string, unknown>)[RESTORE_KEY];
  if (!restore || typeof restore !== 'object') return null;
  return (restore as RestoreScrollState).restore === true ? { restore: true } : null;
}

/**
 * 课程外壳的滚动记忆。
 *
 * - 滚动时就地记录（内存按 location.key、sessionStorage 按路径），不依赖卸载时机：
 *   AnimatePresence 让旧页在退场动画期间仍然挂着，cleanup 里读 window.scrollY
 *   很可能已经是新页的位置，会把记录覆盖成新页的滚动值。
 * - POP（浏览器前进 / 后退、刷新页面）恢复原位，刷新后按路径从 sessionStorage 恢复。
 * - 普通导航回顶部；带 ?s= 段落锚点时交给章节页自己定位。
 */
export function useScrollMemory(location: Location, navType: NavigationType) {
  const { key, pathname, search } = location;
  const path = storageKey(pathname, search);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        positions.set(key, y);
        persist(path, y);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [key, path]);

  useEffect(() => {
    const resume = navType === 'PUSH' ? getResumeReading(location.state, pathname) : null;
    // 顶栏「返回」：目标页是刚离开的上级页，恢复**它自己**离开时的位置
    // （带 ?s= 的段落锚点仍交给章节页定位）
    const restore = navType === 'PUSH' && !search ? getRestoreScroll(location.state) : null;
    if (navType !== 'POP' && !resume && !restore) {
      if (!search) window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const searchReturnY = resume || restore ? undefined : takeSearchScroll(location);
    if (!resume && !restore && search && searchReturnY === undefined) return; // 普通深链仍由章节页定位
    // 没有记录也回顶部：SPA 换页时 window 会沿用上一页的滚动值（可能被新页高度截断）
    // 原位返回取目标页按路径持久化的记录：点击返回时读到的 scrollY 是详情页的，不能用。
    const saved = searchReturnY ?? positions.get(key) ?? readPersisted(path);
    if (!resume && (saved == null || (saved === 0 && searchReturnY === undefined))) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    // 首帧排版未稳时 scrollTo 会被夹到较小的值：双 rAF + 字体就绪后各校正一次；
    // 用户一旦主动滚动（滚轮 / 触摸 / 按键）就停止校正，避免把人拽回去。
    let cancelled = false;
    const stop = () => {
      cancelled = true;
    };
    const apply = () => {
      // instant：绕开全局 scroll-behavior: smooth，避免恢复过程被肉眼看到
      if (cancelled) return;
      const top = resume ? resumeScrollTop(resume, document.documentElement.scrollHeight - window.innerHeight) : saved ?? 0;
      window.scrollTo({ top, behavior: 'instant' });
    };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchmove', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });
    if (resume) window.addEventListener('pointerdown', stop, { once: true, passive: true });
    const timers: number[] = [];
    requestAnimationFrame(() => {
      if (cancelled) return;
      if (!resume) {
        requestAnimationFrame(apply);
        void document.fonts?.ready.then(() => { if (!cancelled) apply(); });
        timers.push(window.setTimeout(apply, 120));
      } else {
        // 先等待课程退场/入场动画及章节挂载，再按实际页面高度校正。
        timers.push(...[250, 450, 750, 1200, 1800].map(ms => window.setTimeout(apply, ms)));
      }
      // 搜索返回：等待退场动画、新页挂载以及 ?s= 的延迟定位完成，再恢复离开时的原位。
      if (searchReturnY !== undefined) {
        timers.push(window.setTimeout(apply, 320), window.setTimeout(apply, 550));
      }
    });
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchmove', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('pointerdown', stop);
    };
  }, [key, path, pathname, search, navType, location]);
}

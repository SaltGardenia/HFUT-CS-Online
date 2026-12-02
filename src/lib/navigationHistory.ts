import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * 浏览器式后退所需的两个事实：
 *
 * 1. 还能不能退：react-router 把历史条目序号写进 history.state.idx（首条为 0），
 *    序号大于 0 就说明本站还有上一条可退，与浏览器后退按钮的可用状态一致；
 * 2. 上一条是哪个页面：顶栏「返回上一级」据此判断能否直接退历史，
 *    避免把父页面重复压进历史（连点两次后退才回得去）。
 *
 * 路径记录按条目序号保存，刷新后仍然有效（浏览器条目本身在刷新后不会变）。
 */

type PathLocation = { pathname: string; search?: string; hash?: string };

const STORAGE_PREFIX = 'hb-hist-path:';

const paths = new Map<number, string>();

function currentIndex(): number | null {
  const state = window.history.state as { idx?: unknown } | null;
  const idx = state?.idx;
  return typeof idx === 'number' && Number.isFinite(idx) ? idx : null;
}

function fullPath(location: PathLocation): string {
  return location.pathname + (location.search ?? '') + (location.hash ?? '');
}

function readStored(idx: number): string | null {
  try {
    return sessionStorage.getItem(STORAGE_PREFIX + idx);
  } catch {
    return null; // 隐私模式等禁用存储的场景：退回只用内存
  }
}

function writeStored(idx: number, path: string) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + idx, path);
  } catch {
    /* 同上，忽略 */
  }
}

function removeStored(idx: number) {
  try {
    sessionStorage.removeItem(STORAGE_PREFIX + idx);
  } catch {
    /* 同上，忽略 */
  }
}

/** 把当前页记进历史栈；此处之后按下链接会开新条目，旧的前进分支即作废。 */
export function recordHistoryEntry(location: PathLocation) {
  const idx = currentIndex();
  if (idx === null) return;
  const path = fullPath(location);
  paths.set(idx, path);
  writeStored(idx, path);
  for (const key of [...paths.keys()]) {
    if (key > idx) {
      paths.delete(key);
      removeStored(key);
    }
  }
}

/** 上一条历史记录的完整路径；刚打开站点则为 null。 */
export function previousHistoryPath(): string | null {
  const idx = currentIndex();
  if (idx === null || idx <= 0) return null;
  const path = paths.get(idx - 1) ?? readStored(idx - 1);
  return path ?? null;
}

/** 上一条历史记录是不是这一页（只比路径，不比查询串与锚点）。 */
export function previousHistoryIs(pathname: string): boolean {
  const previous = previousHistoryPath();
  return previous !== null && previous.split(/[?#]/, 1)[0] === pathname;
}

/** 浏览器历史里是否还有本站的上一条（不把链接来源的站外条目算进来）。 */
export function canGoBack(state: unknown): boolean {
  if (!state || typeof state !== 'object') return false;
  const idx = (state as { idx?: unknown }).idx;
  return typeof idx === 'number' && Number.isFinite(idx) && idx > 0;
}

/** 每次路由变化重读历史状态，供后退键的可用态使用。 */
export function useCanGoBack(): boolean {
  const location = useLocation();
  const [value, setValue] = useState(() => canGoBack(window.history.state));
  useEffect(() => {
    setValue(canGoBack(window.history.state));
  }, [location.key]);
  return value;
}

/** 全站唯一的记录器（挂在 App 根部）：每次路由变化把当前页写进历史栈。 */
export function useHistoryRecorder() {
  const location = useLocation();
  useEffect(() => {
    recordHistoryEntry(location);
  }, [location]);
}

/** 仅供测试：清空历史路径记录。 */
export function resetHistoryPathMemory() {
  paths.clear();
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => sessionStorage.removeItem(key));
  } catch {
    /* 隐私模式：只剩内存 */
  }
}

import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { findCourseByBase } from '../courses/registry';

/**
 * 浏览器式后退所需的两个事实：
 *
 * 1. 还能不能退：react-router 把历史条目序号写进 history.state.idx（首条为 0），
 *    序号大于 0 就说明本站还有上一条可退，与浏览器后退按钮的可用状态一致；
 * 2. 上一条是哪个页面：顶栏「返回上一级」据此判断能否直接退历史，
 *    避免把父页面重复压进历史（连点两次后退才回得去）。
 *
 * 路径记录按条目序号保存，刷新后仍然有效（浏览器条目本身在刷新后不会变）。
 * 每条还附一个页面标题，供「后退键长按」弹出的最近记录列表使用。
 */

type PathLocation = {
  pathname: string;
  search?: string;
  hash?: string;
  /**
   * 页面标题：路由 state.title（useReportHistoryTitle 写入，未加载数据时会变），
   * 或字符串形式的现成标题；缺省时按路径推出
   */
  state?: unknown;
};

/** 后退键长按菜单最多列几条 */
export const RECENT_LIMIT = 8;

export interface HistoryEntry {
  /** 历史条目序号 */
  idx: number;
  path: string;
  title: string;
}

const STORAGE_PREFIX = 'hb-hist-path:';
const TITLE_PREFIX = 'hb-hist-title:';

const paths = new Map<number, string>();
const titles = new Map<number, string>();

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

function readTitle(idx: number): string | null {
  try {
    return sessionStorage.getItem(TITLE_PREFIX + idx);
  } catch {
    return null; // 同路径：隐私模式只剩内存
  }
}

function writeTitle(idx: number, title: string) {
  try {
    if (sessionStorage.getItem(TITLE_PREFIX + idx) !== title) sessionStorage.setItem(TITLE_PREFIX + idx, title);
  } catch {
    /* 同上，忽略 */
  }
}

function removeTitle(idx: number) {
  try {
    sessionStorage.removeItem(TITLE_PREFIX + idx);
  } catch {
    /* 同上，忽略 */
  }
}

/** 页面标题：字符串原样用，路由 state 取 state.title，其余视为没有 */
function pageTitleOf(state: unknown): string | null {
  if (typeof state === 'string') return state.trim() || null;
  if (!state || typeof state !== 'object') return null;
  const title = (state as { title?: unknown }).title;
  return typeof title === 'string' && title.trim() ? title.trim() : null;
}

/** 把当前页记进历史栈；此处之后按下链接会开新条目，旧的前进分支即作废。 */
export function recordHistoryEntry(location: PathLocation) {
  const idx = currentIndex();
  if (idx === null) return;
  const path = fullPath(location);
  // 标题为空的刷新（旧条目没有标题）不覆盖已有标题
  const title = pageTitleOf(location.state) || titles.get(idx) || readTitle(idx);
  paths.set(idx, path);
  writeStored(idx, path);
  if (title) {
    titles.set(idx, title);
    writeTitle(idx, title);
  }
  for (const key of [...paths.keys()]) {
    if (key > idx) {
      paths.delete(key);
      removeStored(key);
      titles.delete(key);
      removeTitle(key);
    }
  }
}

/**
 * 后退键长按弹出的最近记录：从「上一步」往前的若干条，由近及远，
 * 标题未知的条目（例如站外链接进来的那一条）不给标题，由界面按路径显示。
 */
export function recentHistoryEntries(limit = RECENT_LIMIT): HistoryEntry[] {
  const idx = currentIndex();
  if (idx === null) return [];
  const entries: HistoryEntry[] = [];
  for (let i = idx - 1; i >= 0 && entries.length < limit; i -= 1) {
    const path = paths.get(i) ?? readStored(i);
    if (!path) continue;
    const title = titles.get(i) ?? readTitle(i) ?? '';
    entries.push({ idx: i, path, title });
  }
  return entries;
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

/** 后退键的可用态直接按当前（已提交的）路由取：同一路由内改标题等 state 变化
 *  也不会把可用态重置成 false，后退键不会闪一下变灰。 */
export function useCanGoBack(): boolean {
  useLocation();
  return canGoBack(window.history.state);
}

/**
 * 全站唯一的记录器（挂在 App 根部）：每次路由变化把当前页写进历史栈。
 * 用 layout effect：在提交后、浏览器绘制前执行，后退键长按菜单读到的总是当前页的标题。
 */
export function useHistoryRecorder() {
  const location = useLocation();
  useLayoutEffect(() => {
    recordHistoryEntry(location);
  }, [location]);
}

const CONTENT_CHROME = '.btn, .pq-tag, .quoteblock, .card-meta, blockquote, .h2-no';

/** 取页面主标题文字：内容区的首个一/二/三级标题，跳过按钮、标签等杂项 */
function headingTitle(root: Element): string | null {
  for (const el of root.querySelectorAll('h1, h2, h3')) {
    if (el.closest(CONTENT_CHROME)) continue;
    const text = el.textContent?.replace(/\s+/g, ' ').trim();
    if (text) return text.slice(0, 40);
  }
  return null;
}

const SECTION_NAMES: Record<string, string> = {
  practice: '在线练习',
  attachments: '附件',
  visual: '可视化',
  simulator: '模拟器',
};

/** 路径末段的可读名字：去掉编号、把连字符拆成空格，已知页段换成中文 */
function segmentLabel(segments: string[], path: string): string {
  const last = segments[segments.length - 1] ?? '';
  if (SECTION_NAMES[last]) return SECTION_NAMES[last];
  const label = last
    .replace(/^(deck|chapter)-?/, '')
    .replace(/^paper-/, '试卷 ')
    .replace(/[-_]+/g, ' ')
    .trim();
  return label || path;
}

/**
 * 按路径推出一个能看懂的页面标题，供后退键长按菜单使用。
 * contentRoot 是页面内容区，有就取页面主标题；没有或取不到时按路径推断，
 * 保证每条记录都有标题（站外链接进来的旧条目也能认出来）。
 * courseName 是调用方已知的课程名：按路径查不到课程（如课程只挂在别的前缀下）时用它拼标题。
 */
export function describeHistoryPath(path: string, contentRoot?: Element | null, courseName?: string): string {
  const segments = path.split(/[?#]/, 1)[0].split('/').filter(Boolean);
  const name = findCourseByBase('/' + segments[0])?.name ?? courseName ?? null;
  // 内容区的主标题：章节页是本章标题，课程首页是课程名，其它页可能是「第 3 讲 · 死锁」这类带讲次的标题
  const fromContent = contentRoot ? headingTitle(contentRoot) : null;
  if (segments.length === 0) return fromContent ?? '首页';
  if (segments[0] === 'account') return segments.length === 1 ? '账号设置' : '找回密码';
  if (!name) return segmentLabel(segments, path);

  if (segments.length === 1) return fromContent && fromContent !== name ? `${name} · ${fromContent}` : `${name} · 总目录`;

  if (fromContent && !fromContent.startsWith(name)) return `${name} · ${fromContent}`;
  const section = segments[1];
  if (section === 'practice') {
    return segments.length === 2 ? `${name} · 在线练习` : `${name} · 在线练习 · 试卷`;
  }
  if (section === 'attachments') return `${name} · 附件`;
  if (section === 'deck' || section === 'unit') return `${name} · ${fromContent ?? segmentLabel(segments.slice(1), path)}`;
  if (fromContent) return `${name} · ${fromContent}`;
  return `${name} · ${segmentLabel(segments.slice(1), path)}`;
}

/** 路由 state 里记下当前条目的页面标题（history.replaceState 写进当前条目） */
export function setHistoryEntryTitle(title: string) {
  const state = window.history.state;
  if (!state || typeof state !== 'object') return;
  window.history.replaceState({ ...state, histTitle: title }, '');
}

/**
 * 内容区主标题上报（挂在页面内容根节点上）：先按页面内容推出标题记进历史栈当前条目，
 * 标题随后随数据加载/切换变化时（MutationObserver）再更新一次。
 * 根节点里还没有任何标题的是数据未加载或占满版心的页面（练习 / 附件），标题直接按路径推出。
 */
export function useReportHistoryTitle(ref: React.RefObject<HTMLElement | null>, courseName?: string) {
  const { pathname } = useLocation();
  const nameRef = useRef(courseName);
  nameRef.current = courseName;
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let current = '';
    const report = () => {
      // 页面没标题元素时（数据未加载 / 占满版心）按路径推出
      const content = root.querySelector('h1, h2, h3') ? root : null;
      const title = describeHistoryPath(pathname, content, nameRef.current);
      if (!title || title === current) return;
      current = title;
      setHistoryEntryTitle(title);
      recordHistoryEntry({ pathname, state: title });
    };
    report();
    // 挂在根节点上而不是标题上：数据到了标题才出现、转场时新旧两页短暂并存，都要能收到
    const observer = new MutationObserver(report);
    observer.observe(root, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [ref, pathname]);
}

/** 仅供测试：清空历史路径记录。 */
export function resetHistoryPathMemory() {
  paths.clear();
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX) || key?.startsWith(TITLE_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => sessionStorage.removeItem(key));
  } catch {
    /* 隐私模式：只剩内存 */
  }
  titles.clear();
}

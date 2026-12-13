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

/** 顶栏「最近查看」面板最多列几条 */
export const RECENT_LIMIT = 3;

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
  // 没上报标题的页面（只有部分课程接了 useReportHistoryTitle）按路径推出可读标题，
  // 否则「最近查看」只能显示 /se/practice 这样的裸路径。
  const title = pageTitleOf(location.state)
    || titles.get(idx)
    || readTitle(idx)
    || describeHistoryPath(path);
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
 * 按当前课程可用的权威内容索引，修复 sessionStorage 中旧版本遗留的历史标题。
 * resolver 返回 null 表示该路径不属于当前课程或暂时无法准确识别。
 */
export function refreshHistoryTitles(resolver: (path: string, previousTitle: string) => string | null) {
  const idx = currentIndex();
  if (idx === null) return;
  for (let i = 0; i <= idx; i += 1) {
    const path = paths.get(i) ?? readStored(i);
    if (!path) continue;
    const previousTitle = titles.get(i) ?? readTitle(i) ?? '';
    const nextTitle = resolver(path, previousTitle);
    if (nextTitle && nextTitle !== previousTitle) {
      titles.set(i, nextTitle);
      writeTitle(i, nextTitle);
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
function explicitHistoryTitle(root?: Element | null): string | null {
  if (!root) return null;
  const own = root.getAttribute('data-history-title');
  const nested = root.querySelector<HTMLElement>('[data-history-title]')?.dataset.historyTitle;
  const value = own || nested;
  return value?.replace(/\s+/g, ' ').trim() || null;
}

function anchorHistoryLabel(root: Element | null | undefined, anchorId: string): string | null {
  if (!root) return null;
  const target = Array.from(root.querySelectorAll<HTMLElement>('[id]')).find((element) => element.id === anchorId);
  if (!target) return null;

  const questionKind = target.querySelector<HTMLElement>('.pq-kind')?.textContent
    ?.replace(/\s+/g, ' ').trim();
  if (questionKind) {
    const match = questionKind.match(/^(.+?)\s+(.+)$/);
    const label = match ? `${match[1]}第 ${match[2]} 题` : questionKind;
    const questionText = (target.textContent ?? '')
      .replace(questionKind, '')
      .replace(/\s+/g, ' ')
      .trim();
    const card = target.closest<HTMLElement>('.practice-q') ?? target;
    const relatedId = card.querySelector<HTMLElement>('.ptag[data-section-id]')?.dataset.sectionId;
    const relatedTitle = relatedId && relatedId !== anchorId
      ? anchorHistoryLabel(root, relatedId)
      : null;
    const questionLabel = questionText ? `${label} · ${questionText.slice(0, 52)}` : label;
    return relatedTitle ? `${relatedTitle} · ${questionLabel}` : questionLabel;
  }

  const heading = target.matches('h1, h2, h3')
    ? target
    : target.querySelector<HTMLElement>('h1, h2, h3');
  if (!heading) return null;
  const number = heading.querySelector<HTMLElement>('.h2-no')?.textContent?.trim();
  const title = (heading.querySelector<HTMLElement>('.h2-title')?.textContent
    ?? heading.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (!title) return null;
  const headingLabel = number ? `${number} ${title}` : title;

  // H3 是 H2 大标题下的小标题；历史记录保留完整的「大标题 - 小标题」层级。
  if (heading.tagName === 'H3') {
    const section = heading.closest('section');
    const parentHeading = section
      ? Array.from(section.children).find((element) => element.tagName === 'H2')
      : null;
    if (parentHeading) {
      const parentNumber = parentHeading.querySelector<HTMLElement>('.h2-no')?.textContent?.trim();
      const parentTitle = (parentHeading.querySelector<HTMLElement>('.h2-title')?.textContent
        ?? parentHeading.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (parentTitle) {
        const parentLabel = parentNumber ? `${parentNumber} ${parentTitle}` : parentTitle;
        return `${parentLabel} - ${headingLabel}`;
      }
    }
  }
  return headingLabel;
}

function questionHistoryLabel(root: Element | null | undefined, questionId: string): string {
  const card = root
    ? Array.from(root.querySelectorAll<HTMLElement>('.practice-q[data-qid]'))
        .find((item) => item.dataset.qid === questionId)
    : undefined;
  const visibleLabel = card?.querySelector('.pq-kind')?.textContent?.replace(/\s+/g, ' ').trim();
  if (visibleLabel) {
    const match = visibleLabel.match(/^(.+?)\s+(.+)$/);
    return match ? `${match[1]}第 ${match[2]} 题` : visibleLabel;
  }

  // 题卡尚未渲染时，按各课程共用的原卷题号格式直接解出题型与序号。
  const idMatch = questionId.match(/^[a-z]\d+-([a-z])(\d+)(?:-(\d+))?$/);
  const simpleMatch = questionId.match(/^([smjfe])(\d+)$/);
  const kindCode = idMatch?.[1] ?? simpleMatch?.[1];
  const number = idMatch ? `${idMatch[2]}${idMatch[3] ? `-${idMatch[3]}` : ''}` : simpleMatch?.[2];
  const kindNames: Record<string, string> = { s: '单选', m: '多选', j: '判断', f: '填空', e: '解答' };
  return kindCode && number && kindNames[kindCode]
    ? `${kindNames[kindCode]}第 ${number} 题`
    : `题目 ${questionId}`;
}

/**
 * 按路径推出一个能看懂的页面标题，供后退键长按菜单使用。
 * contentRoot 是当前路由对应的内容区；有明确标题时优先使用，否则读取主标题或按路径推断。
 * courseName 是调用方已知的课程名：按路径查不到课程时用它拼标题。
 */
export function describeHistoryPath(path: string, contentRoot?: Element | null, courseName?: string): string {
  const pathOnly = path.split(/[?#]/, 1)[0];
  const segments = pathOnly.split('/').filter(Boolean);
  const queryIndex = path.indexOf('?');
  const query = queryIndex >= 0 ? path.slice(queryIndex + 1).split('#', 1)[0] : '';
  const targetQuestionId = new URLSearchParams(query).get('s');
  const targetAnchorId = targetQuestionId;
  const name = findCourseByBase('/' + segments[0])?.name ?? courseName ?? null;
  const fromContent = contentRoot ? headingTitle(contentRoot) : null;
  if (segments.length === 0) return fromContent ?? '首页';
  if (segments[0] === 'account') return segments.length === 1 ? '账号设置' : '找回密码';
  if (!name) return segmentLabel(segments, path);

  const section = segments[1];
  if (section === 'practice') {
    if (segments.length === 2) return `${name} · 在线练习首页`;
    if (segments[2] === 'wrongbook') return `${name} · 错题本`;
    if (segments[2] === 'favorites') return `${name} · 收藏本`;

    // 试卷页由页面本身提供准确标题，避免把旧页面残留的「在线练习」误认成试卷名。
    const explicitTitle = explicitHistoryTitle(contentRoot);
    if (explicitTitle) return `${name} · ${explicitTitle}`;

    const paperTitle = fromContent && fromContent !== '在线练习' && !fromContent.startsWith(name)
      ? fromContent
      : '';
    if (targetQuestionId) {
      const questionLabel = questionHistoryLabel(contentRoot, targetQuestionId);
      return paperTitle
        ? `${name} · ${paperTitle} · ${questionLabel}`
        : `${name} · 在线练习 · ${questionLabel}`;
    }
    return paperTitle
      ? `${name} · ${paperTitle}`
      : `${name} · 在线练习 · 试卷`;
  }

  if (section === 'deck' || section === 'unit' || section === 'chapter') {
    // 优先读取章节自身明确提供的 H1，避免页面刚切换时把内部路由 ID（如 ch2）当标题。
    const pageTitle = explicitHistoryTitle(contentRoot)
      ?? (fromContent && !fromContent.startsWith(name) ? fromContent : segmentLabel(segments.slice(1), path));
    const anchorLabel = targetAnchorId ? anchorHistoryLabel(contentRoot, targetAnchorId) : null;
    return anchorLabel ? `${name} · ${pageTitle} · ${anchorLabel}` : `${name} · ${pageTitle}`;
  }
  // 课程根页：主标题本身可能已经带着课程名（如「计算机网络 · 2025 课件复习手册」），
  // 只在标题里还没有课程名时才补前缀，避免拼成「计算机网络 · 计算机网络 · …」
  if (segments.length === 1) {
    if (!fromContent || fromContent === name) return `${name} · 总目录`;
    return fromContent.includes(name) ? fromContent : `${name} · ${fromContent}`;
  }
  if (section === 'attachments') return `${name} · 附件`;
  // 内容首标题已经包含课程名时直接用它，避免重复前缀
  if (fromContent) return fromContent.includes(name) ? fromContent : `${name} · ${fromContent}`;
  return `${name} · ${segmentLabel(segments.slice(1), path)}`;
}

/** 路由 state 里记下当前条目的页面标题（history.replaceState 写进当前条目） */
export function setHistoryEntryTitle(title: string) {
  const normalized = title.trim();
  if (!normalized) return;
  const state = window.history.state;
  if (state && typeof state === 'object') {
    window.history.replaceState({ ...state, histTitle: normalized }, '');
  }
  // 进入知识点页后，最近记录列表展示的是刚离开的试卷条目；必须同步更新持久化标题。
  const idx = currentIndex();
  if (idx !== null) {
    titles.set(idx, normalized);
    writeTitle(idx, normalized);
  }
}

/**
 * 内容区主标题上报（挂在页面内容根节点上）：先按页面内容推出标题记进历史栈当前条目，
 * 标题随后随数据加载/切换变化时（MutationObserver）再更新一次。
 * 根节点里还没有任何标题的是数据未加载或占满版心的页面（练习 / 附件），标题直接按路径推出。
 */
export function useReportHistoryTitle(ref: React.RefObject<HTMLElement | null>, courseName?: string) {
  const { pathname, search, hash } = useLocation();
  const nameRef = useRef(courseName);
  nameRef.current = courseName;
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let current = '';
    const report = () => {
      // 只读取与当前 pathname 对应的路由节点。AnimatePresence mode="wait" 切页时，
      // 旧页面可能还在退出动画中，不能把它的标题写进新页面的历史记录。
      const pageRoot = Array.from(root.querySelectorAll<HTMLElement>('[data-history-path]'))
        .find((page) => page.dataset.historyPath === pathname);
      if (!pageRoot) return;
      const title = describeHistoryPath(pathname + search + hash, pageRoot, nameRef.current);
      if (!title || title === current) return;
      current = title;
      setHistoryEntryTitle(title);
      recordHistoryEntry({ pathname, search, hash, state: title });
    };
    report();
    // 稳定容器跨路由保留；等待新路由节点挂载，并监听题目深链标题的变化。
    const observer = new MutationObserver(report);
    observer.observe(root, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-history-title'],
    });
    return () => observer.disconnect();
  }, [ref, pathname, search, hash]);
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

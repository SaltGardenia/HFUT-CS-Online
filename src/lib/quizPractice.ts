/**
 * 学习通题库 · 练习会话（对齐 Qbank 的刷题 / 背题 / 错题攻坚 / 收藏夹）。
 *
 * 与 lib/maoquiz 的分工：
 *   - maoquiz 管「背题排期」（学习 → 复习 → 薄弱 → 毕业），是背单词式的调度账；
 *   - 这里管「刷题会话」：按章节 / 题型 / 模式选一组题，顺序或乱序作答，
 *     记录每题作答次数与连对、按自动掌握阈值维护「已掌握」标记。
 *
 * 参与判分的数据：
 *   - 三本账（hb-qmarks:<slug>）：错题 wrong、收藏 fav、已掌握 mastered；
 *   - 背题账（hb-maquiz:<slug>）：学过即视为「已刷」，用于「未做」筛选；
 *   - 作答统计（hb-maquiz-attempts:<slug>）：本机累计，不进云端。
 * 三本账在同步范围内，登录后跨设备一致；作答统计只在本机。
 */
import { useSyncExternalStore } from 'react';
import { emitQuizDirty, readQMarks, readRaw, writeRaw } from './sync/local';
import { qmarksKey, quizCardsKey } from './sync/keys';
import type { QuizCardMap, QMarkKind } from './sync/types';
import type { QuizKind, QuizQuestion } from '../content/quizbank/types';
import { QUIZ_KINDS } from '../content/quizbank/consts';

/* ------------------------------------------------ 本地订阅（原始值） */

const rawCache = new Map<string, string>();
const rawListeners = new Map<string, Set<() => void>>();

function readRawValue(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function rawKey(key: string): string {
  // 快照：未变化时返回同一字符串，避免 useSyncExternalStore 无限重渲染
  if (!rawCache.has(key)) rawCache.set(key, readRawValue(key) ?? '');
  return rawCache.get(key)!;
}

function invalidate(key: string) {
  rawCache.delete(key);
  rawListeners.get(key)?.forEach((l) => l());
}

function subscribeKey(key: string, l: () => void): () => void {
  if (!rawListeners.has(key)) rawListeners.set(key, new Set());
  rawListeners.get(key)!.add(l);
  return () => {
    rawListeners.get(key)?.delete(l);
  };
}

function useRaw(key: string): string {
  return useSyncExternalStore(
    (l) => subscribeKey(key, l),
    () => rawKey(key),
    () => rawKey(key),
  );
}

/** 其他标签页写入时同样刷新快照 */
let crossTabBound = false;
function bindCrossTab() {
  if (crossTabBound || typeof window === 'undefined') return;
  crossTabBound = true;
  window.addEventListener('storage', (e) => {
    if (e.key) invalidate(e.key);
  });
}
bindCrossTab();

/* ------------------------------------------------ 三本账（收藏 / 错题 / 已掌握） */

export const MASTERED_KIND: QMarkKind = 'mastered';

export interface QuizBooks {
  fav: Set<string>;
  wrong: Set<string>;
  mastered: Set<string>;
}

/** 订阅一门课的三本账（同步层云端合并落盘后同样会刷新） */
export function useQuizBooks(slug: string): QuizBooks {
  const snap = useRaw(qmarksKey(slug));
  return parseBooks(snap, slug);
}

function parseBooks(_snap: string, slug: string): QuizBooks {
  const marks = readQMarks(slug);
  const on = (meta: Record<string, { on: boolean }>) =>
    new Set(Object.entries(meta).filter(([, v]) => v.on).map(([id]) => id));
  return { fav: on(marks.fav), wrong: on(marks.wrong), mastered: on(marks.mastered) };
}

/** 订阅一门课的背题账（「已刷」判断用；写入仍走 lib/maoquiz） */
export function useQuizCardMap(slug: string): QuizCardMap {
  const snap = useRaw(quizCardsKey(slug));
  try {
    return snap ? ((JSON.parse(snap) as { cards?: QuizCardMap }).cards ?? {}) : {};
  } catch {
    return {};
  }
}

/** 写一道题的标记（同态重写不落盘；与两本账共用 hb-qmarks，走同步层） */
export function writeQMark(slug: string, kind: QMarkKind, qid: string, on: boolean) {
  const key = qmarksKey(slug);
  const books = readQMarks(slug);
  const prev = books[kind][qid];
  if (prev && prev.on === on) return;
  books[kind] = { ...books[kind], [qid]: { t: Date.now(), on } };
  writeRaw(key, JSON.stringify(books));
  emitQuizDirty(slug);
  invalidate(key);
}

/** 一键清空一本账（全部改为墓碑，云端同样删除） */
export function clearBook(slug: string, kind: QMarkKind) {
  const key = qmarksKey(slug);
  const books = readQMarks(slug);
  const ids = Object.keys(books[kind]).filter((id) => books[kind][id]?.on);
  if (!ids.length) return;
  const t = Date.now();
  const next: Record<string, { t: number; on: boolean }> = { ...books[kind] };
  for (const id of ids) next[id] = { t, on: false };
  books[kind] = next;
  writeRaw(key, JSON.stringify(books));
  emitQuizDirty(slug);
  invalidate(key);
}

/* ------------------------------------------------ 作答统计（本机累计） */

export interface AttemptStat {
  /** 累计作答次数 */
  n: number;
  /** 答对次数 */
  ok: number;
  /** 最近一次作答时间（毫秒） */
  last: number;
  /** 连续答对次数（自动掌握用；答错或看答案清零） */
  streak: number;
}

const attemptsKey = (slug: string) => `hb-maquiz-attempts:${slug}`;

function parseAttempts(raw: string): Record<string, AttemptStat> {
  try {
    const parsed = raw ? (JSON.parse(raw) as Record<string, Partial<AttemptStat>>) : {};
    return Object.fromEntries(
      Object.entries(parsed).map(([id, v]) => [
        id,
        { n: Number(v.n) || 0, ok: Number(v.ok) || 0, last: Number(v.last) || 0, streak: Number(v.streak) || 0 },
      ]),
    );
  } catch {
    return {};
  }
}

export function readAttempts(slug: string): Record<string, AttemptStat> {
  return parseAttempts(rawKey(attemptsKey(slug)));
}

export function useAttempts(slug: string): Record<string, AttemptStat> {
  const snap = useRaw(attemptsKey(slug));
  return parseAttempts(snap);
}

function writeAttempts(slug: string, map: Record<string, AttemptStat>) {
  const key = attemptsKey(slug);
  try {
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    /* 配额满：内存里生效（下次读取会丢，可接受） */
  }
  invalidate(key);
}

/** 一键清空一门课的作答统计 */
export function clearAttempts(slug: string) {
  writeAttempts(slug, {});
}

/* ------------------------------------------------ 自动掌握阈值（全局偏好） */

export const MASTER_THRESHOLD_KEY = 'hb-maquiz-master-threshold';
export const MASTER_THRESHOLD_DEFAULT = 2;
export const MASTER_THRESHOLD_MIN = 1;
export const MASTER_THRESHOLD_MAX = 99;

export const clampThreshold = (n: number): number =>
  Number.isFinite(n)
    ? Math.min(MASTER_THRESHOLD_MAX, Math.max(MASTER_THRESHOLD_MIN, Math.round(n)))
    : MASTER_THRESHOLD_DEFAULT;

export function readMasterThreshold(): number {
  const raw = readRawValue(MASTER_THRESHOLD_KEY);
  return raw === null ? MASTER_THRESHOLD_DEFAULT : clampThreshold(Number(raw));
}

export function writeMasterThreshold(n: number): number {
  const v = clampThreshold(n);
  try {
    localStorage.setItem(MASTER_THRESHOLD_KEY, String(v));
  } catch {
    /* 写失败：本会话仍按调用方传入的值判分 */
  }
  invalidate(MASTER_THRESHOLD_KEY);
  return v;
}

export function useMasterThreshold(): number {
  const raw = useRaw(MASTER_THRESHOLD_KEY);
  return raw === '' ? MASTER_THRESHOLD_DEFAULT : clampThreshold(Number(raw));
}

/**
 * 记录一次作答（刷题判分后调用）：
 *   答对 → 连对 +1，达到阈值自动标「已掌握」；
 *   答错 / 看答案 → 连对清零，并取消已掌握（需连续答对重新达标）；
 *   用过逐字提示的填空答对：countMastery=false，只记作答、不推进连对。
 * 返回 { mastered, unmastered } 表示这次是否触发了掌握状态变化。
 */
export function recordAttempt(
  slug: string,
  qid: string,
  good: boolean,
  opts: { countMastery?: boolean } = {},
): { mastered: boolean; unmastered: boolean } {
  const map = readAttempts(slug);
  const prev = map[qid] ?? { n: 0, ok: 0, last: 0, streak: 0 };
  const counts = good && opts.countMastery !== false;
  map[qid] = {
    n: prev.n + 1,
    ok: prev.ok + (good ? 1 : 0),
    last: Date.now(),
    streak: counts ? prev.streak + 1 : 0,
  };
  writeAttempts(slug, map);

  const isMastered = !!readQMarks(slug).mastered[qid]?.on;
  if (counts && !isMastered && map[qid].streak >= readMasterThreshold()) {
    writeQMark(slug, MASTERED_KIND, qid, true);
    return { mastered: true, unmastered: false };
  }
  if (!good && isMastered) {
    writeQMark(slug, MASTERED_KIND, qid, false);
    return { mastered: false, unmastered: true };
  }
  return { mastered: false, unmastered: false };
}

/** 手动标记已掌握（取消时同时清零连对，避免马上被自动重新判为掌握） */
export function setMastered(slug: string, qid: string, on: boolean) {
  writeQMark(slug, MASTERED_KIND, qid, on);
  if (!on) {
    const map = readAttempts(slug);
    if (map[qid]?.streak) {
      map[qid] = { ...map[qid], streak: 0 };
      writeAttempts(slug, map);
    }
  }
}

/* ------------------------------------------------ 练习配置（按课程保存） */

export type PracticeMode = 'quiz' | 'memorize' | 'mistakes' | 'favorites';

export type FilterKind = 'all' | 'new' | 'unmastered' | 'mastered' | 'wrong' | 'favorite';

export type CountKind = 10 | 20 | 50 | 'all';

export const FILTER_OPTIONS: readonly { value: FilterKind; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'new', label: '未做' },
  { value: 'unmastered', label: '未掌握' },
  { value: 'mastered', label: '已掌握' },
  { value: 'wrong', label: '错题' },
  { value: 'favorite', label: '收藏' },
];

export const COUNT_OPTIONS: readonly CountKind[] = [10, 20, 50, 'all'];

export interface PracticeConfig {
  /** 章节（题库原章节标签；'all' 全部） */
  chapter: string;
  /** 题型（'all' 全部） */
  type: 'all' | QuizKind;
  /** 模式筛选 */
  filter: FilterKind;
  /** 本组题数 */
  count: CountKind;
  /** 乱序（默认按题库顺序） */
  shuffle: boolean;
  /** 精简选项（选择题只显示字母） */
  plainOptions: boolean;
}

export const DEFAULT_PRACTICE_CONFIG: PracticeConfig = {
  chapter: 'all',
  type: 'all',
  filter: 'all',
  count: 20,
  shuffle: false,
  plainOptions: false,
};

const configKey = (slug: string) => `hb-maquiz-practice:${slug}`;

export function readPracticeConfig(slug: string): PracticeConfig {
  try {
    const raw = localStorage.getItem(configKey(slug));
    if (!raw) return DEFAULT_PRACTICE_CONFIG;
    const p = JSON.parse(raw) as Partial<PracticeConfig>;
    return {
      chapter: typeof p.chapter === 'string' && p.chapter ? p.chapter : 'all',
      type: QUIZ_KINDS.some((k) => k.kind === p.type) ? (p.type as QuizKind) : 'all',
      filter: FILTER_OPTIONS.some((f) => f.value === p.filter) ? (p.filter as FilterKind) : 'all',
      count: p.count === 'all' || [10, 20, 50].includes(Number(p.count)) ? (p.count as CountKind) : 20,
      shuffle: p.shuffle === true,
      plainOptions: p.plainOptions === true,
    };
  } catch {
    return DEFAULT_PRACTICE_CONFIG;
  }
}

export function writePracticeConfig(slug: string, cfg: PracticeConfig) {
  try {
    localStorage.setItem(configKey(slug), JSON.stringify(cfg));
  } catch {
    /* 隐私模式：仅本次会话生效 */
  }
}

/* ------------------------------------------------ 选题（纯函数，供测试） */

/** 章节列表（按题库首次出现顺序） */
export function chapterListOf(bank: readonly QuizQuestion[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const q of bank) {
    const name = q.chapter || '未分类';
    if (!seen.has(name)) {
      seen.add(name);
      out.push(name);
    }
  }
  return out;
}

/** 已刷 = 背题账有记录（学过）或作答过 */
export function brushedIdsOf(cards: QuizCardMap, attempts: Record<string, AttemptStat>): Set<string> {
  const out = new Set<string>(Object.keys(cards));
  for (const [id, s] of Object.entries(attempts)) if (s.n > 0) out.add(id);
  return out;
}

export interface SelectFacts extends QuizBooks {
  /** 已刷（背题账有记录或作答过） */
  brushed: Set<string>;
}

/**
 * 按配置筛题：章节 → 题型 → 模式（错题攻坚/收藏夹先收窄）→ 筛选条件。
 * 「未做」= 没进过背题账也没作答过；背题模式下「未做」＝还没背过。
 */
export function selectQuestions(
  bank: readonly QuizQuestion[],
  cfg: Pick<PracticeConfig, 'chapter' | 'type' | 'filter'>,
  facts: SelectFacts,
  opts: { mode?: PracticeMode } = {},
): QuizQuestion[] {
  return bank.filter((q) => {
    if (cfg.chapter !== 'all' && (q.chapter || '未分类') !== cfg.chapter) return false;
    if (cfg.type !== 'all' && q.kind !== cfg.type) return false;
    if (opts.mode === 'mistakes' && !facts.wrong.has(q.id)) return false;
    if (opts.mode === 'favorites' && !facts.fav.has(q.id)) return false;
    switch (cfg.filter) {
      case 'new':
        return !facts.brushed.has(q.id);
      case 'unmastered':
        return !facts.mastered.has(q.id);
      case 'mastered':
        return facts.mastered.has(q.id);
      case 'wrong':
        return facts.wrong.has(q.id);
      case 'favorite':
        return facts.fav.has(q.id);
      default:
        return true;
    }
  });
}

/** 取前 n（'all' 不限量） */
export function takeCount<T>(items: readonly T[], count: CountKind): T[] {
  return count === 'all' ? items.slice() : items.slice(0, count);
}

/** Fisher–Yates 乱序（返回新数组，不改入参） */
export function shuffleItems<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 原题号表（题库位置，1 起）：速览目录、跳转与练习页角标共用 */
export function numberById(bank: readonly QuizQuestion[]): Map<string, number> {
  return new Map(bank.map((q, i) => [q.id, i + 1]));
}

/** 练习统计里「已作答」题数（去重） */
export function attemptedCount(attempts: Record<string, AttemptStat>): number {
  return Object.values(attempts).filter((s) => s.n > 0).length;
}
/* ------------------------------------------------ 数据报表（作答统计 + 趋势） */

export interface BookStats {
  /** 累计已刷（作答次数） */
  attempted: number;
  /** 累计答对 */
  correct: number;
}

const dayStartOf = (t: number): number => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const DAY_MS = 86_400_000;

/** 累计已刷 / 答对：取作答统计（作答次数、答对次数） */
export function bookStatsOf(attempts: Record<string, AttemptStat>): BookStats {
  let attempted = 0;
  let correct = 0;
  for (const s of Object.values(attempts)) {
    attempted += s.n;
    correct += s.ok;
  }
  return { attempted, correct };
}

export const STAT_DAYS = 14;

/**
 * 最近 span 天（末位为今天）每天作答的题次：
 * 作答统计只留最近一次时间，按「每题最近一次作答日」计，同一天不论做几次记 1 次。
 */
export function attemptDaysOf(attempts: Record<string, AttemptStat>, now = Date.now(), span = STAT_DAYS): number[] {
  const days = new Array<number>(span).fill(0);
  const today = dayStartOf(now);
  for (const s of Object.values(attempts)) {
    if (!(s.last > 0)) continue;
    const idx = Math.floor((dayStartOf(s.last) - today) / DAY_MS) + span - 1;
    if (idx >= 0 && idx < span) days[idx] += 1;
  }
  return days;
}

/** 最近 span 天每天新增的标记（错题 / 收藏 / 已掌握，按标记时间；三本账合计） */
export function markDaysOf(slug: string, now = Date.now(), span = STAT_DAYS): number[] {
  const marks = readQMarks(slug);
  const days = new Array<number>(span).fill(0);
  const today = dayStartOf(now);
  for (const kind of ['wrong', 'fav', 'mastered'] as const) {
    for (const stamp of Object.values(marks[kind])) {
      if (!stamp || !stamp.on) continue;
      const idx = Math.floor((dayStartOf(stamp.t) - today) / DAY_MS) + span - 1;
      if (idx >= 0 && idx < span) days[idx] += 1;
    }
  }
  return days;
}

/* ------------------------------------------------ 题库速览：阅读设置与位置 */

export interface BrowseSetting {
  /** 逐题浏览（原始顺序）/ 相似题聚合 */
  order: 'original' | 'similar';
  /** 显示答案 / 显示选项 / 显示解析 */
  showAnswers: boolean;
  showOptions: boolean;
  showAnalysis: boolean;
  /** 筛选（刷新后保持） */
  keyword: string;
  type: 'all' | QuizKind;
  chapter: string;
  status: 'all' | 'favorite' | 'wrong' | 'unmastered' | 'mastered';
  /** 乱序 */
  shuffle: boolean;
}

export const DEFAULT_BROWSE_SETTING: BrowseSetting = {
  order: 'original',
  showAnswers: true,
  showOptions: true,
  showAnalysis: false,
  keyword: '',
  type: 'all',
  chapter: 'all',
  status: 'all',
  shuffle: false,
};

const browseKey = (slug: string) => `hb-maquiz-browse:${slug}`;
const browsePosKey = (slug: string) => `hb-maquiz-browse-pos:${slug}`;

export function readBrowseSetting(slug: string): BrowseSetting {
  const p = readJSONSetting<Partial<BrowseSetting>>(browseKey(slug)) ?? {};
  return {
    order: p.order === 'similar' ? 'similar' : 'original',
    showAnswers: p.showAnswers !== false,
    showOptions: p.showOptions !== false,
    showAnalysis: p.showAnalysis === true,
    keyword: typeof p.keyword === 'string' ? p.keyword : '',
    type: QUIZ_KINDS.some((k) => k.kind === p.type) ? (p.type as QuizKind) : 'all',
    chapter: typeof p.chapter === 'string' && p.chapter ? p.chapter : 'all',
    status: (['favorite', 'wrong', 'unmastered', 'mastered'] as const).includes(p.status as 'favorite')
      ? (p.status as BrowseSetting['status'])
      : 'all',
    shuffle: p.shuffle === true,
  };
}

export function writeBrowseSetting(slug: string, setting: BrowseSetting) {
  writeSetting(browseKey(slug), setting);
}

/** 阅读位置（原题号）：只在「原始顺序、无筛选」时记录与恢复 */
export function readBrowsePosition(slug: string): number | null {
  const v = readJSONSetting<number>(browsePosKey(slug));
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
}

export function writeBrowsePosition(slug: string, number: number) {
  if (number > 0) writeSetting(browsePosKey(slug), number);
}

function readJSONSetting<T>(key: string): T | null {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeSetting(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 隐私模式：仅本次会话生效 */
  }
}

/* ------------------------------------------------ 速览：相似题聚合 */

const STOP_WORDS = new Set(
  '以下 下列 关于 哪个 哪些 正确 错误 说法 属于 选项 答案 判断 不是 是否 主要 题目 本题 一项 的是 我们 可以 这个 对于'.split(' '),
);

/** 题干 + 选项切出的二元 / 三元中文词组与英文词 */
function termsOf(text: string): Set<string> {
  const out = new Set<string>();
  const normalized = text.normalize('NFKC').toLowerCase();
  for (const s of normalized.match(/[\p{Script=Han}]+|[a-z][a-z0-9-]{1,}|\d{3,4}/gu) ?? []) {
    if (!/\p{Script=Han}/u.test(s)) {
      if (!STOP_WORDS.has(s)) out.add(s);
      continue;
    }
    const chars = Array.from(s);
    for (const n of [2, 3]) {
      for (let i = 0; i <= chars.length - n; i += 1) {
        const t = chars.slice(i, i + n).join('');
        if (!STOP_WORDS.has(t)) out.add(t);
      }
    }
  }
  return out;
}

export interface SimilarRow<T> {
  /** 组号（≥1 为相似组；0 = 未归组） */
  group: number;
  item: T;
}

/**
 * 相似题聚合：同题型的题干 / 选项词组重叠度达到阈值即归为一组
 * （并查集，重叠度按较短一方的词组数算）。只影响展示，不动题库与作答状态。
 */
export function groupSimilar<T extends Pick<QuizQuestion, 'question' | 'options' | 'kind'>>(
  items: readonly T[],
  threshold = 0.34,
): SimilarRow<T>[] {
  const terms = items.map((q) => termsOf([q.question, ...(q.options ?? [])].join(' ')));
  const parent = items.map((_, i) => i);
  const find = (i: number): number => {
    let r = i;
    while (parent[r] !== r) r = parent[r];
    let c = i;
    while (parent[c] !== r) {
      const next = parent[c];
      parent[c] = r;
      c = next;
    }
    return r;
  };
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      if (items[i].kind !== items[j].kind) continue;
      const ta = terms[i];
      const tb = terms[j];
      if (!ta.size || !tb.size) continue;
      const [small, big] = ta.size < tb.size ? [ta, tb] : [tb, ta];
      let overlap = 0;
      for (const t of small) if (big.has(t)) overlap += 1;
      if (overlap / small.size >= threshold) {
        const ra = find(i);
        const rb = find(j);
        if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb);
      }
    }
  }
  const sizes = new Map<number, number>();
  for (let i = 0; i < items.length; i += 1) {
    const r = find(i);
    sizes.set(r, (sizes.get(r) ?? 0) + 1);
  }
  const label = new Map<number, number>();
  let n = 0;
  return items.map((item, i) => {
    const r = find(i);
    if ((sizes.get(r) ?? 0) < 2) return { group: 0, item };
    if (!label.has(r)) label.set(r, (n += 1));
    return { group: label.get(r)!, item };
  });
}

/** 相似组展示顺序：组按首次出现位置、组内保持原顺序，未归组题目接在后面 */
export function arrangeSimilar<T>(rows: readonly SimilarRow<T>[]): SimilarRow<T>[] {
  return rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      const ga = a.row.group || Number.MAX_SAFE_INTEGER;
      const gb = b.row.group || Number.MAX_SAFE_INTEGER;
      return ga - gb || a.i - b.i;
    })
    .map((x) => x.row);
}

/** 速览搜索：题干 / 选项 / 答案 / 章节里包含关键词（或输入题号） */
export function matchKeyword(q: QuizQuestion, number: number, keyword: string): boolean {
  const term = keyword.normalize('NFKC').toLowerCase().trim();
  if (!term) return true;
  if (String(number) === term) return true;
  const answer = Array.isArray(q.answer) ? q.answer.join(',') : q.answer;
  return [q.question, ...q.options, String(answer), q.chapter]
    .join('\n')
    .normalize('NFKC')
    .toLowerCase()
    .includes(term);
}

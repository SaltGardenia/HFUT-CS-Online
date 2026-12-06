/** 同步层共用的数据形状（本地与云端两侧都按这些结构走） */

export type ProgressValue = string;

export type ProgressMap = Record<string, ProgressValue>;

/** 单题本地时间戳；r 为 null 表示「已清空」的墓碑 */
export interface ProgressStamp {
  t: number;
  r: ProgressValue | null;
}

export type ProgressMeta = Record<string, ProgressStamp>;

export interface FavoriteStamp {
  t: number;
  on: boolean;
}

export type FavoriteMeta = Record<string, FavoriteStamp>;

/** 题目级标记的三本账：收藏本（fav）、错题本（wrong）与已掌握（mastered） */
export type QMarkKind = 'fav' | 'wrong' | 'mastered';

/** 云端/本地都认的账本列表（遍历、合并用） */
export const QMARK_KINDS: readonly QMarkKind[] = ['fav', 'wrong', 'mastered'];

/** 一道题的标记：on=false 为「移出」墓碑 */
export interface QMarkStamp {
  t: number;
  on: boolean;
}

export type QMarkMeta = Record<string, QMarkStamp>;

/**
 * 一门课的三本账；键为课程 slug（localStorage：`hb-qmarks:<course>`）。
 * mastered 为后加的一本：旧客户端只读写 fav / wrong，多余的键原样保留。
 */
export interface CourseQMarks {
  fav: QMarkMeta;
  wrong: QMarkMeta;
  mastered: QMarkMeta;
}

/** 最近查看：课程名 → 最近一次查看时间（毫秒） */
export type RecentMeta = Record<string, number>;

/**
 * 阅读进度：一页一条，本地键是路由 pathname（如 `/algo/deck/deck3`）。
 * y 用于同设备精确恢复，p（0~1）用于跨设备换算（屏幕尺寸不同）。
 */
export interface ReadingEntry {
  /** 课程 slug（路由首段，与云端 course 字段一致） */
  c: string;
  /** 滚动位置（px） */
  y: number;
  /** 页面进度 0~1 */
  p: number;
  /** 最近的小节标题 */
  s?: string;
  /** 本地更新时间（毫秒） */
  t: number;
}

export type ReadingMap = Record<string, ReadingEntry>;

export interface RemoteProgressRow {
  course: string;
  question_id: string;
  result: string | null;
  updated_at: string;
}

export interface RemoteFavoriteRow {
  course: string;
  favorited: boolean;
  updated_at: string;
}

export interface RemoteQMarkRow {
  course: string;
  question_id: string;
  kind: string;
  marked: boolean;
  updated_at: string;
}

/** 学习通题库：一张卡的调度状态（自带更新时间，跨设备取新） */
export interface QuizCardState {
  /** 0 学习中 / 1 复习中 / 2 薄弱 / 3 毕业 */
  st: number;
  streak: number;
  fails: number;
  ivl: number;
  due: number;
  rv: number;
  /** 本地更新时间（毫秒） */
  t: number;
}

export type QuizCardMap = Record<string, QuizCardState>;

export interface RemoteQuizRow {
  course: string;
  question_id: string;
  st: number;
  streak: number;
  fails: number;
  ivl: number;
  due: number;
  rv: number;
  updated_at: string;
}

export interface PushQuizRow extends RemoteQuizRow {
  device_id: string;
}

export interface RemoteRecentRow {
  course: string;
  viewed_at: string;
}

export interface RemoteReadingRow {
  course: string;
  page: string;
  scroll_y: number;
  percent: number;
  section: string | null;
  updated_at: string;
}

export interface PushReadingRow extends RemoteReadingRow {
  device_id: string;
}

export interface PushProgressRow {
  course: string;
  question_id: string;
  result: string | null;
  updated_at: string;
  device_id: string;
}

export interface PushFavoriteRow {
  course: string;
  favorited: boolean;
  updated_at: string;
}

export interface PushQMarkRow extends RemoteQMarkRow {
  device_id: string;
}

export interface PushRecentRow {
  course: string;
  viewed_at: string;
}

export interface PushPayload {
  progress: PushProgressRow[];
  favorites: PushFavoriteRow[];
  recent: PushRecentRow[];
  reading: PushReadingRow[];
  qmarks: PushQMarkRow[];
  quiz: PushQuizRow[];
}

export interface SyncUser {
  id: string;
  email: string | null;
  createdAt?: string;
  /** profiles.display_name；未拉到资料时为 undefined */
  displayName?: string;
}

export type SyncStatus = 'disabled' | 'guest' | 'syncing' | 'synced' | 'offline' | 'error';

export interface SyncState {
  /** 是否配置了 Supabase 环境变量（未配置时账号入口整体隐藏） */
  enabled: boolean;
  /** 是否已完成会话检查 */
  ready: boolean;
  status: SyncStatus;
  user: SyncUser | null;
  lastSyncedAt: number | null;
  error: string | null;
}

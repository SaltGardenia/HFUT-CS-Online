import type { ReadingEntry, ReadingMap } from './sync/types';

export interface ResumeReading {
  page: string;
  entry: ReadingEntry;
}

/** 每门课独立按实际保存时间取最新正文页，搜索临时查阅不会改变此结果。 */
export function latestCourseReading(reading: ReadingMap, base: string): ResumeReading | null {
  const prefix = base.replace(/\/$/, '');
  let latest: ResumeReading | null = null;
  for (const [page, entry] of Object.entries(reading)) {
    if (!page.startsWith(prefix + '/') || !/^\/(deck|chapter)\/[^/?#]+\/?$/.test(page.slice(prefix.length))) continue;
    if (!entry || !Number.isFinite(entry.t) || entry.t <= 0 || !Number.isFinite(entry.p) ||
        !Number.isFinite(entry.y) || entry.y < 0) continue;
    if (!latest || entry.t > latest.entry.t) latest = { page, entry };
  }
  return latest;
}

export function getResumeReading(state: unknown, pathname: string): ReadingEntry | null {
  if (!state || typeof state !== 'object') return null;
  const resume = (state as { resumeReading?: ResumeReading }).resumeReading;
  if (!resume || typeof resume.page !== 'string' || resume.page.replace(/\/$/, '') !== pathname.replace(/\/$/, '') ||
      !resume.entry || !Number.isFinite(resume.entry.p) || !Number.isFinite(resume.entry.y)) return null;
  return resume.entry;
}

/** 同样版心优先精确像素；跨设备或文档高度变化时按百分比换算。 */
export function resumeScrollTop(entry: Pick<ReadingEntry, 'p' | 'y'>, max: number): number {
  if (!Number.isFinite(max) || max <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, entry.p));
  const proportional = ratio * max;
  return Math.round(Math.max(0, Math.min(max, Math.abs(entry.y - proportional) <= 12 ? entry.y : proportional)));
}

export function readingChapterLabel(page: string): string {
  const id = page.replace(/\/$/, '').split('/').at(-1) ?? '';
  const numbered = /^(ch|deck|unit)(\d+)$/i.exec(id);
  if (numbered) return '第 ' + Number(numbered[2]) + (numbered[1].toLowerCase() === 'ch' ? ' 章' : numbered[1].toLowerCase() === 'deck' ? ' 讲' : ' 单元');
  return '上次阅读篇目';
}

/** 卡片只显示定位摘要，作业题不把整道题干搬进首页；原始记录仍原样用于恢复。 */
export function compactReadingSection(section?: string): string {
  if (typeof section !== 'string') return '';
  const text = section.replace(/\s+/g, ' ').trim();
  const question = /^(简答|单选|多选|判断|填空|计算|综合|论述)(?:题)?\s*(\d+(?:-\d+)?)/.exec(text);
  if (question) return '课程作业 · ' + question[1] + '题 ' + question[2];
  return text.length > 40 ? text.slice(0, 39) + '…' : text;
}

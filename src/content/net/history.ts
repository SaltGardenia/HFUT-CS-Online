import { netChapters } from './index';
import { netHomework } from './homework';
import { buildSlideReview } from './slide-review';
import { buildNetSupplement } from './supplement';
import { decodeEntities } from '../../lib/text';

type HistoryView = 'main' | 'extra' | 'supplement';

function topicHistoryLabel(
  entries: Array<{ id: string; text: string; level: 2 | 3 }>,
  id: string | null,
): string {
  if (!id) return '';
  const index = entries.findIndex((entry) => entry.id === id);
  if (index < 0) return '';
  const entry = entries[index];
  const title = decodeEntities(entry.text);
  if (entry.level !== 3) return title;
  const parent = [...entries.slice(0, index)].reverse().find((item) => item.level === 2);
  return parent ? `${decodeEntities(parent.text)} - ${title}` : title;
}

/**
 * 计算机网络历史标题唯一解析入口。
 * 历年作业的 related 使用旧讲义锚点，课件主线已重映射，因此必须先经过 review.resolve。
 */
export function resolveNetworkHistoryTitle(path: string): string | null {
  const pathname = path.split(/[?#]/, 1)[0];
  const match = pathname.match(/^\/net\/deck\/(ch[1-8])$/);
  if (!match) return null;

  const chapter = netChapters.find((item) => item.id === match[1]);
  if (!chapter) return null;

  const queryIndex = path.indexOf('?');
  const rawSearch = queryIndex >= 0 ? path.slice(queryIndex + 1).split('#', 1)[0] : '';
  const params = new URLSearchParams(rawSearch);
  const view = (params.get('view') as HistoryView | null) ?? 'main';
  const review = buildSlideReview(chapter);
  const entries = view === 'supplement'
    ? buildNetSupplement(chapter).toc
    : view === 'extra'
      ? chapter.toc
      : review.chapter.toc;

  const anchorId = params.get('s');
  let topicId = anchorId;
  let questionNo: number | null = null;
  const homeworkMatch = anchorId?.match(/^sec-ch[1-8]-hw-(\d+)$/);
  if (homeworkMatch) {
    questionNo = Number(homeworkMatch[1]);
    const question = (netHomework[Number(match[1].slice(2))] ?? [])
      .find((item) => item.no === questionNo);
    if (question) {
      topicId = view === 'main'
        ? review.resolve(question.related) ?? question.related
        : question.related;
    }
  } else if (anchorId && view === 'main') {
    topicId = review.resolve(anchorId) ?? anchorId;
  }

  const topicTitle = topicHistoryLabel(entries, topicId);
  const chapterTitle = decodeEntities(chapter.title);
  return `计算机网络 · ${chapterTitle}${topicTitle ? ` · ${topicTitle}` : ''}${questionNo !== null ? ` · 作业第 ${questionNo} 题` : ''}`;
}

/** 作业题卡与历史菜单共用完全相同的章节 / H2 / H3 标题解析。 */
export function networkHomeworkHistoryTitle(chapterNo: number, questionNo: number): string {
  return resolveNetworkHistoryTitle(
    `/net/deck/ch${chapterNo}?s=sec-ch${chapterNo}-hw-${questionNo}`,
  ) ?? `计算机网络 · 第 ${chapterNo} 章 · 作业第 ${questionNo} 题`;
}

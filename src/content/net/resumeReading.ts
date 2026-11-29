import { netChapters } from './index';
import { buildNetSupplement } from './supplement';
import { buildSlideReview } from './slide-review';
import type { ResumeReading } from '../../lib/continueReading';
import { decodeEntities } from '../../lib/text';

/** 旧阅读记录未保存复习模式，凭实际小节标题识别独有的补充讲义。 */
export function resolveNetResumePath({ page, entry }: ResumeReading): string {
  const chapter = netChapters.find(c => c.id === page.split('/').filter(Boolean).at(-1));
  if (!chapter || !entry.s) return page;
  const normalize = (text: string) => decodeEntities(text).replace(/[\s.、．★]/g, '').slice(0, 60);
  const saved = normalize(entry.s);
  const matches = (title: string) => normalize(title) === saved;
  const supplement = buildNetSupplement(chapter).toc.some(e => matches(e.text));
  if (!supplement) return page;
  const main = buildSlideReview(chapter).chapter.toc.some(e => matches(e.text));
  return main ? page : page + '?view=supplement';
}


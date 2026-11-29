import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight, IconBookmark } from './icons';
import { READING_KEY } from '../lib/sync/keys';
import { readReading, subscribeStore } from '../lib/sync/local';
import { latestCourseReading, readingChapterLabel, compactReadingSection, type ResumeReading } from '../lib/continueReading';
import { decodeEntities } from '../lib/text';

interface Chapter {
  id: string;
  title: string;
}

/** 总目录标题下的继续阅读入口，复用本机合并记录，不额外访问云端。 */
export default function ContinueReading({ base, chapters, resolvePath }: {
  base: string;
  chapters?: readonly Chapter[];
  resolvePath?: (record: ResumeReading) => string;
}) {
  const [reading, setReading] = useState(readReading);
  useEffect(() => {
    const refresh = () => setReading(readReading());
    const unsubscribe = subscribeStore(READING_KEY, refresh);
    refresh();
    return unsubscribe;
  }, []);
  const latest = latestCourseReading(reading, base);
  if (!latest) return null;
  const { page, entry } = latest;
  const id = page.replace(/\/$/, '').split('/').at(-1);
  const chapter = chapters?.find(c => c.id === id);
  const title = chapter ? decodeEntities(chapter.title) : '';
  const number = readingChapterLabel(page);
  const label = title && /^第\s*[\d一二三四五六七八九十]+\s*[章讲单]/.test(title)
    ? title : title && number !== '上次阅读篇目' ? number + ' · ' + title : title || number;
  const section = compactReadingSection(entry.s);
  const percent = Math.round(Math.max(0, Math.min(1, entry.p)) * 100);
  return (
    <Link className="continue-reading" to={resolvePath?.(latest) ?? page} state={{ resumeReading: latest }}
      aria-label={'继续阅读：' + label + (entry.s ? '，' + entry.s : '')}>
      <span className="continue-reading-icon"><IconBookmark size={20} /></span>
      <span className="continue-reading-body">
        <span className="continue-reading-label">继续阅读</span>
        <strong className="continue-reading-title">{label}</strong>
        {section && <span className="continue-reading-section" title={entry.s}>{section}</span>}
      </span>
      <span className="continue-reading-progress">
        <span className="continue-reading-percent"><strong>{percent}%</strong><span>阅读位置</span></span>
        <span className="continue-reading-track" aria-hidden="true"><span style={{ width: percent + '%' }} /></span>
      </span>
      <span className="continue-reading-arrow"><IconArrowRight size={16} /></span>
    </Link>
  );
}

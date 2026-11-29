import { describe, expect, it } from 'vitest';
import { latestCourseReading, getResumeReading, resumeScrollTop, compactReadingSection } from '../lib/continueReading';
import type { ReadingEntry } from '../lib/sync/types';

const record = (t: number, p = 0.4): ReadingEntry => ({ c: 'net', t, p, y: 400, s: '知识点' });
describe('继续阅读', () => {
  it('按课程和最后阅读时间取正文记录，不按章节序号或阅读百分比', () => {
    const reading = { '/net/deck/ch6': record(20, 0.2), '/net/deck/ch7': record(10, 0.9),
      '/os/chapter/ch2': record(50), '/net/practice/p1': record(60), '/network/deck/ch1': record(100) };
    expect(latestCourseReading(reading, '/net')?.page).toBe('/net/deck/ch6');
    expect(latestCourseReading(reading, '/algo')).toBeNull();
  });
  it('仅恢复对应路径，旧记录跨设备按比例换算', () => {
    const resume = { page: '/net/deck/ch6', entry: record(20) };
    expect(getResumeReading({ resumeReading: resume }, '/net/deck/ch6')).toEqual(resume.entry);
    expect(getResumeReading({ resumeReading: resume }, '/net/deck/ch7')).toBeNull();
    expect(resumeScrollTop(resume.entry, 1000)).toBe(400);
    expect(resumeScrollTop(resume.entry, 2000)).toBe(800);
    expect(resumeScrollTop(resume.entry, 0)).toBe(0);
  });
});

describe('继续阅读卡片摘要', () => {
  it('长题干只展示题型与题号，不改原始阅读记录', () => {
    expect(compactReadingSection('简答 5在因特网中将IP数据报分片传送')).toBe('课程作业 · 简答题 5');
    expect(compactReadingSection('IP 数据报的分片与重组')).toBe('IP 数据报的分片与重组');
    expect(compactReadingSection('很长的标题'.repeat(20)).length).toBe(40);
  });
});

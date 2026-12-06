import { beforeEach, describe, expect, it } from 'vitest';
import { currentAccuracy, readAccountStats, accountCourseSlug, scopedAccountStats, accountBookPath, accountBookCourses } from '../lib/sync/accountStats';
import { PROGRESS_STORES, quizCardsKey } from '../lib/sync/keys';
import { applyProgress, applyReading, applyQMarks, writeOwner, writeRaw } from '../lib/sync/local';

describe('账户学习统计', () => {
  beforeEach(() => { localStorage.clear(); writeOwner('user-a'); });

  it('只统计当前账号，避免跨账号缓存泄漏', () => {
    applyProgress(PROGRESS_STORES[0].key, { a: 'right' }, {});
    expect(readAccountStats('user-b').available).toBe(false);
    expect(readAccountStats('user-b').totals.recorded).toBe(0);
    expect(readAccountStats('user-a').totals.recorded).toBe(1);
  });

  it('按最新作答状态计数，排除墓碑，正确率不包含已看答案', () => {
    applyProgress(PROGRESS_STORES[0].key, { a: 'right', b: 'wrong', c: 'revealed' }, { d: { t: 100, r: null } });
    const { totals } = readAccountStats('user-a');
    expect(totals.recorded).toBe(3);
    expect(totals.revealed).toBe(1);
    expect(currentAccuracy(totals)).toBe(50);
    expect(currentAccuracy({ right: 0, wrong: 0 })).toBeNull();
  });

  it('阅读仅展示最新页面位置，收藏和错题忽略移除墓碑', () => {
    applyReading({
      '/algo/deck/1': { c: 'algo', y: 50, p: 0.8, s: '旧小节', t: 10 },
      '/algo/deck/2': { c: 'algo', y: 40, p: 0.3, s: '新小节', t: 20 },
    });
    applyQMarks('algo', { fav: { a: { t: 1, on: true }, b: { t: 2, on: false } }, wrong: { c: { t: 3, on: true } }, mastered: {} });
    const { totals, latestReading } = readAccountStats('user-a');
    expect(totals.reading).toBe(2);
    expect(latestReading?.readingPercent).toBe(30);
    expect(latestReading?.latestSection).toBe('新小节');
    expect(totals.questionFavorites).toBe(1);
    expect(totals.wrongMarks).toBe(1);
  });

  it('按背题阶段分组且不混入普通答题数', () => {
    const cards = Object.fromEntries([0, 1, 2, 3].map((st) => ['q' + st, { st, t: 10, streak: 1, fails: 0, ivl: 1, due: 100, rv: 1 }]));
    writeRaw(quizCardsKey('demo'), JSON.stringify({ v: 1, cards }));
    const stats = readAccountStats('user-a');
    expect(stats.totals.quiz).toEqual([1, 1, 1, 1]);
    expect(stats.quizCount).toBe(4);
    expect(stats.totals.recorded).toBe(0);
  });
});

describe('账户统计范围及书本跳转', () => {
  beforeEach(() => { localStorage.clear(); writeOwner('user-a'); });
  it('课程页只统计本课，首页统计全站，无记录课程仍保持独立零值', () => {
    applyProgress(PROGRESS_STORES[0].key, { a: 'right' }, {});
    applyProgress(PROGRESS_STORES[2].key, { b: 'wrong', c: 'revealed' }, {});
    const stats = readAccountStats('user-a');
    expect(accountCourseSlug('/')).toBeNull();
    expect(accountCourseSlug('/net/deck/ch6')).toBe('net');
    expect(scopedAccountStats(stats, null).recorded).toBe(3);
    expect(scopedAccountStats(stats, 'net').recorded).toBe(2);
    expect(scopedAccountStats(stats, 'os').recorded).toBe(0);
  });
  it('学习通错题与收藏归入对应题库，不分裂成另一个课程', () => {
    applyQMarks('maogai', { fav: { a: {t: 1, on: true} }, wrong: { b: {t: 1, on: true} }, mastered: {} });
    applyQMarks('net', { fav: {}, wrong: { c: {t: 2, on: true} }, mastered: {} });
    const stats = readAccountStats('user-a');
    expect(accountCourseSlug('/quiz/maogai/book/wrong')).toBe('quiz/maogai');
    expect(scopedAccountStats(stats, 'quiz/maogai').questionFavorites).toBe(1);
    expect(accountBookCourses(stats, 'wrong').map(c => c.slug).sort()).toEqual(['net', 'quiz/maogai']);
    expect(accountBookPath('quiz/maogai', 'fav')).toBe('/quiz/maogai/book/fav');
    expect(accountBookPath('net', 'wrong')).toBe('/net/practice/wrongbook');
    expect(accountBookPath('net', 'fav')).toBe('/net/practice/favorites');
    expect(accountBookPath('sa', 'wrong')).toBeNull();
  });
});

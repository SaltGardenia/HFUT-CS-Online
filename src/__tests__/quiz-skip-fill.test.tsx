/**
 * 学习通题库「不学填空题」：
 * 1) 全局开关的默认值、读写与脏数据兜底；
 * 2) studyBank 过滤，学习/复习队列与统计随之不含填空题；
 * 3) 课程总览页的开关：开启后总题量与题型进度立即剔除填空题。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import QuizHome from '../pages/quiz/QuizHome';
import type { QuizCourse } from '../content/quizbank';
import type { QuizQuestion } from '../content/quizbank/types';
import type { QuizState } from '../lib/maoquiz';
import {
  QUIZ_SKIP_FILL_KEY,
  countsOf,
  emptyState,
  learnQueue,
  readSkipFill,
  reviewPool,
  studyBank,
  writeSkipFill,
} from '../lib/maoquiz';

const q = (id: string, kind: QuizQuestion['kind']): QuizQuestion => ({
  id,
  chapter: '第一章',
  kind,
  question: `${id} 题`,
  options: kind === 'fill' ? [] : ['甲', '乙'],
  answer: kind === 'fill' ? '甲' : [0],
  explanation: '',
});

const BANK = [q('S1', 'single'), q('F1', 'fill'), q('J1', 'judge'), q('F2', 'fill')];
const NO_FILL_BANK = [q('S1', 'single'), q('J1', 'judge')];

const courseOf = (slug: string, bank: QuizQuestion[]): QuizCourse => ({
  slug,
  name: '测试课',
  count: bank.length,
  load: async () => bank,
});

const NOW = Date.now();

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('不学填空题开关', () => {
  it('默认关闭；写入后读回，存到全局键', () => {
    expect(readSkipFill()).toBe(false);
    expect(writeSkipFill(true)).toBe(true);
    expect(readSkipFill()).toBe(true);
    expect(localStorage.getItem(QUIZ_SKIP_FILL_KEY)).toBe('1');
    expect(writeSkipFill(false)).toBe(false);
    expect(readSkipFill()).toBe(false);
  });

  it('存储里是脏数据时按关闭处理', () => {
    localStorage.setItem(QUIZ_SKIP_FILL_KEY, 'yes');
    expect(readSkipFill()).toBe(false);
  });
});

describe('studyBank', () => {
  it('关闭时原样返回（同一数组，不做多余拷贝）', () => {
    expect(studyBank(BANK, false)).toBe(BANK);
  });

  it('开启时剔除填空题，其余题型保持题库顺序', () => {
    expect(studyBank(BANK, true).map((x) => x.id)).toEqual(['S1', 'J1']);
  });
});

describe('队列与统计跟随开关', () => {
  const dueState = (): QuizState => ({
    v: 1,
    cards: {
      S1: { st: 1, streak: 1, fails: 0, ivl: 1, due: NOW - 1, rv: 1, t: 0 },
      F1: { st: 1, streak: 1, fails: 0, ivl: 1, due: NOW - 1, rv: 1, t: 0 },
    },
  });

  it('学习队列不含填空题', () => {
    expect(learnQueue(studyBank(BANK, true), emptyState()).map((x) => x.id)).toEqual(['S1', 'J1']);
  });

  it('复习队列不含到期的填空题', () => {
    expect(reviewPool(studyBank(BANK, true), dueState(), NOW).map((x) => x.id)).toEqual(['S1']);
  });

  it('总题量与已学数按生效题库统计', () => {
    const stats = countsOf(studyBank(BANK, true), dueState(), NOW);
    expect(stats.total).toBe(2);
    expect(stats.learned).toBe(1);
  });
});

describe('课程总览页开关', () => {
  it('默认关闭，开启后总题量与题型进度剔除填空题', async () => {
    render(
      <MemoryRouter>
        <QuizHome course={courseOf('testquiz', BANK)} />
      </MemoryRouter>,
    );

    const sw = await screen.findByRole('switch', { name: '不学填空题' });
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(screen.getByText('总题量').previousElementSibling?.textContent).toBe('4');
    // 题型胶囊（「题目类型」筛选）随开关剔除填空
    const typeGroup = screen.getByRole('group', { name: '题目类型' });
    expect(within(typeGroup).getByText('填空')).toBeTruthy();

    fireEvent.click(sw);

    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(localStorage.getItem(QUIZ_SKIP_FILL_KEY)).toBe('1');
    expect(screen.getByText('总题量').previousElementSibling?.textContent).toBe('2');
    expect(within(typeGroup).queryByText('填空')).toBeNull();
  });

  it('题库没有填空题时不显示开关', async () => {
    render(
      <MemoryRouter>
        <QuizHome course={courseOf('testquiz-nofill', NO_FILL_BANK)} />
      </MemoryRouter>,
    );

    // 等题库加载完（总题量落位数）再断言开关不存在
    await waitFor(() => expect(screen.getByText('总题量').previousElementSibling?.textContent).toBe('2'));
    expect(screen.queryByRole('switch', { name: '不学填空题' })).toBeNull();
  });
});

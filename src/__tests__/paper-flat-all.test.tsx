// @vitest-environment jsdom
/**
 * 全站试卷页：整卷题目必须一次性铺开，左侧热力图只做跳转。
 *
 * 此前 Ca / Db / Math / Se / St / Gen 六个页面沿用「按题型过滤右侧」的写法，
 * 点左侧题型就把右侧换成只剩那一类；操作系统页也有同样问题（已在前一个 PR 修正）。
 * 这里把七个页面一起钉住，防止回退。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ComponentType } from 'react';
import CaPaperPage from '../pages/CaPaperPage';
import DbPaperPage from '../pages/DbPaperPage';
import MathPaperPage from '../pages/MathPaperPage';
import OsPaperPage from '../pages/OsPaperPage';
import SePaperPage from '../pages/SePaperPage';
import StPaperPage from '../pages/StPaperPage';
import GenPaperPage from '../pages/courses/GenPaperPage';
import CoursePaperView from '../components/course/CoursePaperView';
import { caPapers } from '../content/ca';
import { dbPapers } from '../content/db';
import { mathPapers } from '../content/math';
import { osPapers } from '../content/os';
import { sePapers } from '../content/se';
import { stPapers } from '../content/st';
import type { CourseSpec, GenQuizKind } from '../content/courses/types';
import type { CourseConfig, CoursePaper, CourseQuizKind } from '../content/course-types';

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.getBoundingClientRect = () =>
    ({ top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

interface PaperLike {
  id: string;
  questions: { id: string }[];
  sections: { questionIds: string[] }[];
}

const CASES: { name: string; base: string; Page: ComponentType; paper: PaperLike }[] = [
  { name: 'ca', base: '/ca/practice', Page: CaPaperPage, paper: caPapers[0] as PaperLike },
  { name: 'db', base: '/db/practice', Page: DbPaperPage, paper: dbPapers[0] as PaperLike },
  { name: 'math', base: '/math/practice', Page: MathPaperPage, paper: mathPapers[0] as PaperLike },
  { name: 'os', base: '/os/practice', Page: OsPaperPage, paper: osPapers[0] as PaperLike },
  { name: 'se', base: '/se/practice', Page: SePaperPage, paper: sePapers[0] as PaperLike },
  { name: 'st', base: '/st/practice', Page: StPaperPage, paper: stPapers[0] as PaperLike },
];

describe.each(CASES)('$name 试卷页：整卷铺开', ({ base, Page, paper }) => {
  const show = () => {
    const view = render(
      <MemoryRouter initialEntries={[`${base}/${paper.id}`]}>
        <Routes>
          <Route path={`${base}/:paperId`} element={<Page />} />
        </Routes>
      </MemoryRouter>,
    );
    const cards = () => [...view.container.querySelectorAll<HTMLElement>('.practice-q[data-qid]')];
    const heatBlocks = () => [...view.container.querySelectorAll<HTMLElement>('.pq-heat')];
    return { view, cards, heatBlocks };
  };

  it('初次进入渲染整卷所有题目', () => {
    const { cards } = show();
    expect(cards()).toHaveLength(paper.questions.length);
  });

  it('点左侧题型标题不裁剪右侧题目', () => {
    const { cards, heatBlocks } = show();
    const before = cards().map((c) => c.dataset.qid);
    const blocks = heatBlocks();
    expect(blocks.length).toBeGreaterThan(0);
    const label = blocks[blocks.length - 1].querySelector<HTMLButtonElement>('.pq-heat-label')!;
    fireEvent.click(label);
    expect(cards().map((c) => c.dataset.qid)).toEqual(before);
  });

  it('点左侧格子也不裁剪右侧题目', () => {
    const { cards, heatBlocks } = show();
    const before = cards().length;
    const blocks = heatBlocks();
    const cell = blocks[blocks.length - 1].querySelector<HTMLButtonElement>('.pq-heat-cell')!;
    fireEvent.click(cell);
    expect(cards()).toHaveLength(before);
  });
});

/** 通用课程壳：用最小 spec 覆盖 GenPaperPage（12 门课共用） */
const KINDS: GenQuizKind[] = ['single', 'judge', 'essay'];
const QUESTION_IDS = KINDS.flatMap((k) => [1, 2].map((n) => `${k}-${n}`));

const SPEC: CourseSpec = {
  key: 'testshell',
  base: '/testshell',
  name: '测试课',
  tip: '测试课',
  unit: '章',
  chapters: [],
  home: { lede: '', cards: [], blurbs: {} },
  papers: [
    {
      id: 'p1',
      title: '测试卷',
      source: '测试资料',
      answerSource: '本站整理',
      sections: KINDS.map((k) => ({ title: `${k} 大题`, questionIds: [`${k}-1`, `${k}-2`] })),
      questions: KINDS.flatMap((k) =>
        [1, 2].map((n) => ({
          id: `${k}-${n}`,
          kind: k,
          question: `${k} 第 ${n} 题`,
          options: k === 'single' ? ['A', 'B'] : undefined,
          answer: k === 'single' ? 'A' : '参考答案',
          explanation: '解析',
          tags: [],
        })),
      ),
    },
  ],
};

describe('通用课程壳（CourseShell）的试卷页：整卷铺开', () => {
  const show = () => {
    const view = render(
      <MemoryRouter initialEntries={['/testshell/practice/p1']}>
        <Routes>
          <Route
            path="/testshell/practice/:paperId"
            element={<GenPaperPage spec={SPEC} storeKey="paper-flat-shell-scratch" />}
          />
        </Routes>
      </MemoryRouter>,
    );
    const cards = () => [...view.container.querySelectorAll<HTMLElement>('.practice-q[data-qid]')];
    return { view, cards };
  };

  it('初次进入渲染整卷所有题目', () => {
    const { cards } = show();
    expect(cards()).toHaveLength(QUESTION_IDS.length);
    expect(cards().map((c) => c.dataset.qid)).toEqual(QUESTION_IDS);
  });

  it('点左侧题型标题不裁剪右侧题目', () => {
    const { view, cards } = show();
    const before = cards().map((c) => c.dataset.qid);
    const blocks = [...view.container.querySelectorAll<HTMLElement>('.pq-heat')];
    fireEvent.click(blocks[blocks.length - 1].querySelector<HTMLButtonElement>('.pq-heat-label')!);
    expect(cards().map((c) => c.dataset.qid)).toEqual(before);
  });
});

/** 旧课程配置体系（CoursePaperView）：概率论、线代等 11 门课走这条路 */
const COURSE_KINDS: CourseQuizKind[] = ['single', 'judge', 'essay'];
const COURSE_QIDS = COURSE_KINDS.flatMap((k) => [1, 2].map((n) => `${k}-${n}`));

const COURSE_PAPER: CoursePaper = {
  id: 'p1',
  title: '测试卷',
  source: '测试资料',
  answerSource: '本站整理',
  sections: COURSE_KINDS.map((k) => ({ title: `${k} 大题`, questionIds: [`${k}-1`, `${k}-2`] })),
  questions: COURSE_KINDS.flatMap((k) =>
    [1, 2].map((n) => ({
      id: `${k}-${n}`,
      kind: k,
      question: `${k} 第 ${n} 题`,
      options: k === 'single' ? ['A', 'B'] : undefined,
      answer: k === 'single' ? 'A' : '参考答案',
      explanation: '解析',
      tags: [],
    })),
  ),
} as unknown as CoursePaper;

const COURSE_CONFIG = {
  name: '测试课',
  base: '/testcourse',
  deckKey: 'teststilldeck',
  tip: '测试课',
  source: '测试',
  chapters: [],
  papers: [COURSE_PAPER],
  storeKey: 'paper-flat-scratch-store',
  kindLabel: { single: '单选题', multi: '多选题', judge: '判断题', fill: '填空题', essay: '解答题' },
  tagSections: {},
} as unknown as CourseConfig;

describe('CoursePaperView（旧配置体系）：整卷铺开', () => {
  const show = () => {
    const view = render(
      <MemoryRouter initialEntries={['/testcourse/practice/p1']}>
        <CoursePaperView config={COURSE_CONFIG} paper={COURSE_PAPER} />
      </MemoryRouter>,
    );
    const cards = () => [...view.container.querySelectorAll<HTMLElement>('.practice-q[data-qid]')];
    return { view, cards };
  };

  it('初次进入渲染整卷所有题目', () => {
    const { cards } = show();
    expect(cards().map((c) => c.dataset.qid)).toEqual(COURSE_QIDS);
  });

  it('点左侧题型标题与格子都不裁剪右侧题目', () => {
    const { view, cards } = show();
    const blocks = [...view.container.querySelectorAll<HTMLElement>('.pq-heat')];
    expect(blocks.length).toBeGreaterThan(1);
    fireEvent.click(blocks[0].querySelector<HTMLButtonElement>('.pq-heat-label')!);
    expect(cards().map((c) => c.dataset.qid)).toEqual(COURSE_QIDS);
    fireEvent.click(blocks[blocks.length - 1].querySelector<HTMLButtonElement>('.pq-heat-cell')!);
    expect(cards().map((c) => c.dataset.qid)).toEqual(COURSE_QIDS);
  });
});

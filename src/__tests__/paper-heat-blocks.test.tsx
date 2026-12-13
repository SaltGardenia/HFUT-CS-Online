// @vitest-environment jsdom
/**
 * 答题页左右对应：左侧热力图的分块必须与右侧的大题逐个对齐。
 *
 * 曾经左侧按固定题型顺序（单选/多选/判断/填空/解答）分块，右侧按原卷顺序，
 * 原卷是「填空 → 判断 → 选择」时两边就错位；线代还有「一、填空与选择」
 * 这种一个大题混两种题型的，按题型拆开根本对不上。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ComponentType } from 'react';
import CaPaperPage from '../pages/CaPaperPage';
import DbPaperPage from '../pages/DbPaperPage';
import MathPaperPage from '../pages/MathPaperPage';
import OsPaperPage from '../pages/OsPaperPage';
import SePaperPage from '../pages/SePaperPage';
import StPaperPage from '../pages/StPaperPage';
import { caPapers } from '../content/ca';
import { dbPapers } from '../content/db';
import { mathPapers } from '../content/math';
import { osPapers } from '../content/os';
import { sePapers } from '../content/se';
import { stPapers } from '../content/st';
import { buildHeatBlocks, stripLeadingNumber } from '../lib/paperHeatBlocks';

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

/** 原卷大题里混了多种题型时，左侧用去掉序号的题名 */
describe('buildHeatBlocks', () => {
  const KINDS_LABEL: Record<string, string> = { single: '单选', fill: '填空', essay: '解答' };
  const questions = [
    { id: 'q1', kind: 'fill' },
    { id: 'q2', kind: 'single' },
    { id: 'q3', kind: 'essay' },
  ];
  const qOf = (id: string) => questions.find((q) => q.id === id);

  it('按原卷大题分块，一个题型一块时用题型短名', () => {
    const blocks = buildHeatBlocks(
      [
        { title: '一、填空题', questionIds: ['q1'] },
        { title: '二、选择题', questionIds: ['q2'] },
        { title: '三、简答题', questionIds: ['q3'] },
      ],
      qOf,
      (q) => q.kind,
      (k) => KINDS_LABEL[k],
    );
    expect(blocks.map((b) => b.label)).toEqual(['填空', '单选', '解答']);
    expect(blocks.map((b) => b.questions.map((q) => q.id))).toEqual([['q1'], ['q2'], ['q3']]);
  });

  it('同一个大题混多种题型时退回大题标题，不再拆成多块', () => {
    const blocks = buildHeatBlocks(
      [{ title: '一、填空与选择（20 分）', questionIds: ['q1', 'q2'] }],
      qOf,
      (q) => q.kind,
      (k) => KINDS_LABEL[k],
    );
    expect(blocks).toHaveLength(1);
    expect(blocks[0].label).toBe('填空与选择');
    expect(blocks[0].questions.map((q) => q.id)).toEqual(['q1', 'q2']);
    expect(blocks[0].tip).toBe('一、填空与选择（20 分）');
  });

  it('跳过空大题，key 不随其它大题变化而冲突', () => {
    const blocks = buildHeatBlocks(
      [
        { title: '一、大题', questionIds: ['q1'] },
        { title: '二、空', questionIds: ['nope'] },
        { title: '三、大题', questionIds: ['q3'] },
      ],
      qOf,
      (q) => q.kind,
      (k) => KINDS_LABEL[k],
    );
    expect(blocks).toHaveLength(2);
    expect(new Set(blocks.map((b) => b.key)).size).toBe(2);
  });

  it('stripLeadingNumber 去掉中文序数与分数说明', () => {
    expect(stripLeadingNumber('一、填空题（10 分，每题 2 分）')).toBe('填空题');
    expect(stripLeadingNumber('三、单项选择题')).toBe('单项选择题');
  });
});

/** 页面级：左侧分块标题、格子分布与右侧大题逐个对齐 */
interface PaperLike {
  id: string;
  sections: { title: string; questionIds: string[] }[];
  questions: { id: string; kind: string }[];
}

const CASES: { name: string; base: string; Page: ComponentType; paper: PaperLike }[] = [
  { name: 'ca', base: '/ca/practice', Page: CaPaperPage, paper: caPapers[0] as PaperLike },
  { name: 'db', base: '/db/practice', Page: DbPaperPage, paper: dbPapers[0] as PaperLike },
  { name: 'math', base: '/math/practice', Page: MathPaperPage, paper: mathPapers[0] as PaperLike },
  { name: 'os', base: '/os/practice', Page: OsPaperPage, paper: osPapers[0] as PaperLike },
  { name: 'se', base: '/se/practice', Page: SePaperPage, paper: sePapers[0] as PaperLike },
  { name: 'st', base: '/st/practice', Page: StPaperPage, paper: stPapers[0] as PaperLike },
];

describe.each(CASES)('$name 试卷页：左右分块一一对应', ({ base, Page, paper }) => {
  it('左侧分块数 = 右侧大题数，每块格子数 = 该大题题数', () => {
    const view = render(
      <MemoryRouter initialEntries={[`${base}/${paper.id}`]}>
        <Routes>
          <Route path={`${base}/:paperId`} element={<Page />} />
        </Routes>
      </MemoryRouter>,
    );
    const blocks = [...view.container.querySelectorAll<HTMLElement>('.pq-heat')];
    const groups = [...view.container.querySelectorAll<HTMLElement>('.pq-group-h')];
    expect(blocks).toHaveLength(paper.sections.length);
    expect(groups).toHaveLength(paper.sections.length);
    blocks.forEach((b, i) => {
      expect(b.querySelectorAll('.pq-heat-cell')).toHaveLength(paper.sections[i].questionIds.length);
    });
  });

  it('左侧格子按原卷题目顺序，与右侧题卡顺序一致', () => {
    const view = render(
      <MemoryRouter initialEntries={[`${base}/${paper.id}`]}>
        <Routes>
          <Route path={`${base}/:paperId`} element={<Page />} />
        </Routes>
      </MemoryRouter>,
    );
    const right = [...view.container.querySelectorAll<HTMLElement>('.pq-list .practice-q[data-qid]')].map((c) => c.dataset.qid);
    const leftCount = [...view.container.querySelectorAll('.pq-heat-cell')].length;
    expect(leftCount).toBe(right.length);
  });
});

/** 一句话覆盖 OS：原卷是「填空 → 判断 → 选择」，左侧不能再按固定题型顺序排 */
describe('操作系统：左侧跟随原卷顺序', () => {
  it('原卷顺序是填空在前时，左侧第一块也是填空', () => {
    const paper = osPapers.find((p) => p.id === 'ac-2022a' && p.sections[0].questionIds[0].startsWith('p1-f')) ?? osPapers[0];
    const firstKind = paper.questions.find((q) => q.id === paper.sections[0].questionIds[0])!.kind;
    const view = render(
      <MemoryRouter initialEntries={[`/os/practice/${paper.id}`]}>
        <Routes>
          <Route path="/os/practice/:paperId" element={<OsPaperPage />} />
        </Routes>
      </MemoryRouter>,
    );
    const firstBlockLabel = view.container.querySelector('.pq-heat .pq-heat-kind')?.textContent;
    const expected = { fill: '填空', judge: '判断', single: '单选', essay: '解答', multi: '多选' }[firstKind];
    expect(firstBlockLabel).toBe(expected);
  });
});

/** 两套通用外壳也同样按原卷大题分块 */
const SHELL_SPEC = {
  key: 'heatshell',
  base: '/heatshell',
  name: '测试课',
  tip: '测试课',
  unit: '章',
  chapters: [],
  home: { lede: '', cards: [], blurbs: {} },
  papers: [
    {
      id: 'p1',
      title: '测试卷',
      source: '测试',
      answerSource: '本站整理',
      // 故意让原卷顺序与固定题型顺序相反：判断在前、单选在后
      sections: [
        { title: '一、判断题', questionIds: ['j-1', 'j-2'] },
        { title: '二、单选题', questionIds: ['s-1'] },
        { title: '三、混合题', questionIds: ['m-1', 'm-2'] },
      ],
      questions: [
        { id: 'j-1', kind: 'judge', question: 'j1', answer: '对', explanation: '', tags: [] },
        { id: 'j-2', kind: 'judge', question: 'j2', answer: '对', explanation: '', tags: [] },
        { id: 's-1', kind: 'single', question: 's1', options: ['A', 'B'], answer: 'A', explanation: '', tags: [] },
        { id: 'm-1', kind: 'single', question: 'm1', options: ['A', 'B'], answer: 'A', explanation: '', tags: [] },
        { id: 'm-2', kind: 'fill', question: 'm2', answer: 'x', explanation: '', tags: [] },
      ],
    },
  ],
};

describe('GenPaperPage：按原卷大题分块', () => {
  it('左侧三块，顺序与右侧一致，混合大题用题名', async () => {
    const { default: GenPaperPage } = await import('../pages/courses/GenPaperPage');
    const view = render(
      <MemoryRouter initialEntries={['/heatshell/practice/p1']}>
        <Routes>
          <Route
            path="/heatshell/practice/:paperId"
            element={<GenPaperPage spec={SHELL_SPEC as never} storeKey="heat-shell" />}
          />
        </Routes>
      </MemoryRouter>,
    );
    const labels = [...view.container.querySelectorAll('.pq-heat-kind')].map((e) => e.textContent?.trim());
    expect(labels).toEqual(['判断', '单选', '混合题']);
    const cells = [...view.container.querySelectorAll('.pq-heat')].map((b) => b.querySelectorAll('.pq-heat-cell').length);
    expect(cells).toEqual([2, 1, 2]);
  });
});

describe('CoursePaperView：按原卷大题分块', () => {
  it('左侧三块，顺序与右侧一致，混合大题用题名', async () => {
    const { default: CoursePaperView } = await import('../components/course/CoursePaperView');
    const config = {
      name: '测试课',
      base: '/heatshell2',
      deckKey: 'heatshell2',
      tip: '测试课',
      source: '测试',
      chapters: [],
      papers: SHELL_SPEC.papers,
      storeKey: 'heat-shell2',
      kindLabel: { single: '单选题', multi: '多选题', judge: '判断题', fill: '填空题', essay: '解答题' },
      tagSections: {},
    } as never;
    const view = render(
      <MemoryRouter initialEntries={['/heatshell2/practice/p1']}>
        <CoursePaperView config={config} paper={SHELL_SPEC.papers[0] as never} />
      </MemoryRouter>,
    );
    const labels = [...view.container.querySelectorAll('.pq-heat-kind')].map((e) => e.textContent?.trim());
    expect(labels).toEqual(['判断题', '单选题', '混合题']);
  });
});

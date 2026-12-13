// @vitest-environment jsdom
/**
 * 操作系统试卷页：整卷题目全部铺开，左侧热力图只做跳转。
 *
 * 与计网试卷页保持一致——左侧点一下只滚动到对应题，右侧不按题型裁剪，
 * 否则翻卷时看不到其它题型，也跳不出当前题型的范围。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OsPaperPage from '../pages/OsPaperPage';
import { osPapers } from '../content/os';

const paper = osPapers.find((p) => p.id === 'ac-2022a')!;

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
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  // 热力图跳转按 getBoundingClientRect 算目标位置；jsdom 全为 0 也能跑通
  Element.prototype.getBoundingClientRect = () =>
    ({ top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const show = () => {
  const view = render(
    <MemoryRouter initialEntries={[`/os/practice/${paper.id}`]}>
      <Routes>
        <Route path="/os/practice/:paperId" element={<OsPaperPage />} />
      </Routes>
    </MemoryRouter>,
  );
  const cards = () => [...view.container.querySelectorAll<HTMLElement>('.practice-q[data-qid]')];
  const blocks = () => [...view.container.querySelectorAll<HTMLElement>('.pq-heat')];
  /** 按分块下标取：左侧现在按原卷大题分块，不再按题型名找 */
  const heat = (i: number) => blocks()[i]!;
  return { view, cards, heat, blocks };
};

describe('操作系统试卷页：整卷铺开，左侧只做跳转', () => {
  it('初次进入就渲染整卷所有题目，不只显示当前题型', () => {
    const { cards } = show();
    expect(cards()).toHaveLength(paper.questions.length);
    expect(cards().map((c) => c.dataset.qid)).toEqual(paper.sections.flatMap((s) => s.questionIds));
  });

  it('点击左侧题型标题只滚动，右侧题目集合保持不变', () => {
    const { cards, heat, blocks } = show();
    const before = cards().map((c) => c.dataset.qid);

    // 点最后一个分块（问答题）：以前会把右侧换成只剩那一类
    const label = heat(blocks().length - 1).querySelector<HTMLButtonElement>('.pq-heat-label')!;
    fireEvent.click(label);

    const after = cards().map((c) => c.dataset.qid);
    expect(after).toEqual(before);
    expect(after).toHaveLength(paper.questions.length);
  });

  it('点击左侧格子也不裁剪右侧，只定位到该题', () => {
    const { cards, heat, blocks } = show();
    const before = cards().length;
    const cell = heat(blocks().length - 1).querySelector<HTMLButtonElement>('.pq-heat-cell')!;
    fireEvent.click(cell);
    expect(cards()).toHaveLength(before);
  });

  it('每种题型的题都在页面上，分组标题按原卷大题铺开', () => {
    const { view } = show();
    const heads = [...view.container.querySelectorAll('.pq-group-h')].map((h) => h.textContent ?? '');
    // 每道大题各有一个分组标题（含题型名）
    expect(heads).toHaveLength(paper.sections.length);
    for (const sec of paper.sections) {
      expect(heads.some((h) => h.includes(sec.title))).toBe(true);
    }
  });
});

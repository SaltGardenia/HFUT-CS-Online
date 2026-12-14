// @vitest-environment jsdom
/**
 * 左栏「单元」分组（讲次较多、按单元归拢的课程）。
 *
 * 子章节恒常展开在左栏内，只作展示：既不弹浮层面板，也不提供收起交互。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EeCourse from '../courses/EeCourse';
import { TocProvider } from '../lib/toc';

beforeEach(() => {
  // jsdom 没有 ResizeObserver / matchMedia：侧栏溢出检测与平滑滚动会用到
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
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
  Element.prototype.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = () =>
  render(
    <MemoryRouter initialEntries={['/ee']}>
      <TocProvider>
        <Routes>
          <Route path="/ee/*" element={<EeCourse />} />
        </Routes>
      </TocProvider>
    </MemoryRouter>,
  );

const groups = (container: HTMLElement) => container.querySelectorAll<HTMLElement>('.deck-tab-group');

describe('左栏单元分组只展开、不可收起', () => {
  it('子章节恒常展开，没有开合按钮', () => {
    const { container } = show();
    const all = [...groups(container)];
    expect(all.length).toBeGreaterThan(0);

    for (const g of all) {
      // 恒常展开：子列表始终在，且标记为展开态
      expect(g.getAttribute('data-expanded')).toBe('true');
      expect(g.querySelector('.rail-sublist')).not.toBeNull();
      // 单元标题是纯展示（div），不再是可点击的开合按钮
      const title = g.querySelector(':scope > .deck-tab')!;
      expect(title.tagName).toBe('DIV');
      expect(title.hasAttribute('aria-expanded')).toBe(false);
      // 也不再有折角提示
      expect(g.querySelector('.tab-caret')).toBeNull();
    }

    // 不再有浮层面板
    expect(document.querySelector('.deck-menu')).toBeNull();
  });

  it('子项是该单元的全部讲次，且是可跳转的链接', () => {
    const { container } = show();
    const items = container.querySelectorAll('.rail-sublist .rail-subitem');
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].tagName).toBe('A');
    expect(items[0].getAttribute('href')).toMatch(/^\/ee/);
  });

  it('所有单元同时可见，互不影响', () => {
    const { container } = show();
    const all = [...groups(container)];
    const perGroup = all.map((g) => g.querySelectorAll('.rail-subitem').length);
    // 每组都有子项，没有一组被藏起来
    expect(perGroup.every((n) => n > 0)).toBe(true);
    // 左栏里可见的子项总数等于各组之和
    expect(container.querySelectorAll('.rail-sublist .rail-subitem').length).toBe(
      perGroup.reduce((a, b) => a + b, 0),
    );
  });
});

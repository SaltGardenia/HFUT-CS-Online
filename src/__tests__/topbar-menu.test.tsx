// @vitest-environment jsdom
/**
 * 左栏「单元」分组（讲次较多、按单元归拢的课程）。
 *
 * 子章节直接在左栏内展开成链接，不再弹出浮层面板：
 * 点单元标题开合，子项列在标题下方；当前单元默认展开。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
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

const groupButton = (container: HTMLElement, i = 0) =>
  container.querySelectorAll<HTMLButtonElement>('.deck-tab-group > button')[i];

const sublist = (container: HTMLElement, i = 0) =>
  container.querySelectorAll<HTMLElement>('.deck-tab-group')[i]?.querySelector('.rail-sublist') ?? null;

describe('左栏单元分组在栏内展开', () => {
  it('单元默认展开，点标题可收起再展开', () => {
    const { container } = show();
    const btn = groupButton(container);

    // 左栏是翻页列表：进来就能看到各章，不用先点开
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(sublist(container)).not.toBeNull();
    // 不再有浮层面板
    expect(document.querySelector('.deck-menu')).toBeNull();

    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(sublist(container)).toBeNull();

    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(sublist(container)).not.toBeNull();
  });

  it('子项是该单元的全部讲次，且是链接而不是按钮', () => {
    const { container } = show();
    const items = container.querySelectorAll('.rail-sublist .rail-subitem');
    expect(items.length).toBeGreaterThan(0);
    // 子项直接是可跳转的链接：不再「点按钮 → navigate → 收面板」
    expect(items[0].tagName).toBe('A');
    expect(items[0].getAttribute('href')).toMatch(/^\/ee/);
    expect(document.querySelector('.deck-menu')).toBeNull();
  });

  it('按 Esc 收起展开的单元', () => {
    const { container } = show();
    const btn = groupButton(container);
    expect(sublist(container)).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(sublist(container)).toBeNull();
  });

  it('两个单元各自独立开合', () => {
    const { container } = show();
    const first = groupButton(container, 0);
    const second = groupButton(container, 1);

    // 默认都展开
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('true');

    // 收起第一个不影响第二个
    fireEvent.click(first);
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });
});

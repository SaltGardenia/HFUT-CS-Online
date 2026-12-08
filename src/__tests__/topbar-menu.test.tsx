// @vitest-environment jsdom
/**
 * 顶栏「单元」下拉菜单（讲次较多、按单元分组的课程）。
 *
 * 按钮与面板互斥不共存：点一下展开、再点一下收起；点面板外、按 Esc、
 * 选中某一讲都收起。不再有鼠标悬停的宽限期那套。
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

describe('顶栏单元下拉菜单', () => {
  it('点一下展开、再点一下收起', () => {
    const { container } = show();
    const btn = groupButton(container);
    expect(document.querySelector('.deck-menu')).toBeNull();

    fireEvent.click(btn);
    expect(document.querySelector('.deck-menu')).not.toBeNull();
    expect(btn.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(btn);
    expect(document.querySelector('.deck-menu')).toBeNull();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
  });

  it('面板列出该单元的全部讲次', () => {
    const { container } = show();
    fireEvent.click(groupButton(container));
    const items = document.querySelectorAll('.deck-menu-item');
    expect(items.length).toBeGreaterThan(0);
    // 条目是按钮而不是链接：选中后由 navigate 跳转，面板随即收起
    expect(items[0].tagName).toBe('BUTTON');
  });

  it('按 Esc 收起', () => {
    const { container } = show();
    fireEvent.click(groupButton(container));
    expect(document.querySelector('.deck-menu')).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('.deck-menu')).toBeNull();
  });

  it('点面板外收起，点面板内不收起', () => {
    const { container } = show();
    fireEvent.click(groupButton(container));
    const menu = document.querySelector('.deck-menu')!;

    // 面板内部的按下不算外面
    fireEvent.mouseDown(menu);
    expect(document.querySelector('.deck-menu')).not.toBeNull();

    // 页面别处按下才收起
    fireEvent.mouseDown(document.body);
    expect(document.querySelector('.deck-menu')).toBeNull();
  });

  it('两个单元各自独立开合', () => {
    const { container } = show();
    const first = groupButton(container, 0);
    const second = groupButton(container, 1);
    fireEvent.click(first);
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(second);
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });
});

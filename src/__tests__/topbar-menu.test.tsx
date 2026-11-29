// @vitest-environment jsdom
/**
 * 顶栏「单元」下拉菜单（讲次较多、按单元分组的课程）：
 * 按钮与菜单之间有 8px 间距，指针经过时分组会先触发 mouseleave；
 * 菜单需要保留一段宽限期，进入菜单后取消收起，否则会「还没点到就收回」。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EeCourse from '../courses/EeCourse';
import { ErrataProvider } from '../lib/errata/context';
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
        <ErrataProvider>
          <Routes>
            <Route path="/ee/*" element={<EeCourse />} />
          </Routes>
        </ErrataProvider>
      </TocProvider>
    </MemoryRouter>,
  );

const openMenu = (container: HTMLElement) => {
  const group = container.querySelector<HTMLElement>('.deck-tab-group')!;
  fireEvent.mouseEnter(group);
  return { group, menu: () => container.querySelector('.deck-menu') };
};

describe('顶栏单元下拉菜单', () => {
  it('指针跨过按钮与菜单之间的空隙时不收起，进入菜单后仍可点击', async () => {
    const view = show();
    const { group, menu } = openMenu(view.container);
    expect(menu()).not.toBeNull();
    const item = menu()!.querySelector<HTMLElement>('.deck-menu-item')!;

    // 离开分组（模拟指针进入 8px 间距）：宽限期内菜单应保持
    fireEvent.mouseLeave(group);
    expect(menu()).not.toBeNull();

    // 指针到达菜单项：取消收起
    fireEvent.mouseOver(item);
    await new Promise((r) => setTimeout(r, 300));
    expect(menu()).not.toBeNull();

    // 点进菜单项后收起
    fireEvent.click(item);
    expect(menu()).toBeNull();
  });

  it('移出后停留超过宽限期才收起', async () => {
    const view = show();
    const { group, menu } = openMenu(view.container);

    fireEvent.mouseLeave(group);
    expect(menu()).not.toBeNull(); // 立即仍在（留给指针跨越的时间）
    await waitFor(() => expect(menu()).toBeNull(), { timeout: 1000 });
  });

  it('同一时刻只展开一个单元的菜单', () => {
    const view = show();
    const groups = [...view.container.querySelectorAll<HTMLElement>('.deck-tab-group')];
    const menus = () => [...view.container.querySelectorAll<HTMLElement>('.deck-menu')];
    expect(groups.length).toBeGreaterThanOrEqual(2);

    fireEvent.mouseEnter(groups[0]);
    expect(menus()).toHaveLength(1);
    expect(menus()[0].getAttribute('aria-label')).toBe('电路部分');

    // 移到另一个单元：前一个菜单立即收起，而不是在宽限期里和新的同时挂着
    fireEvent.mouseEnter(groups[1]);
    expect(menus()).toHaveLength(1);
    expect(menus()[0].getAttribute('aria-label')).toBe('模电部分');
  });
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DsCourse from '../courses/DsCourse';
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
    <MemoryRouter initialEntries={['/ds']}>
      <TocProvider>
        <Routes>
          <Route path="/ds/*" element={<DsCourse />} />
        </Routes>
      </TocProvider>
    </MemoryRouter>,
  );

describe('知识清单左栏的页签指示器', () => {
  it('左栏只有一枚指示器：悬停时跟到鼠标所在页签，移出后滑回当前页签', () => {
    const view = show();
    // 总目录与各章现在在左栏；顶栏只留知识清单 / 练习 / 附件三个入口
    const nav = view.container.querySelector<HTMLElement>('.nav-rail .deck-tabs')!;
    expect(nav).not.toBeNull();
    // 指示器按导航条各自唯一：顶栏与左栏各一枚，互不干扰
    const pills = () => [...nav.querySelectorAll('.deck-tab-pill')];
    const pillTab = () => {
      const pill = pills()[0];
      if (!pill) return null;
      const target = pill.getAttribute('data-pill-for');
      return (
        [...nav.querySelectorAll<HTMLElement>('.deck-tab')].find(
          (t) => t.getAttribute('data-pill-target') === target,
        ) ?? null
      );
    };

    // 初始：指示器停在当前页签（aria-current="page"），左栏只有一枚
    const active = nav.querySelector<HTMLElement>('.deck-tab[aria-current="page"]');
    expect(active).not.toBeNull();
    expect(pills()).toHaveLength(1);
    expect(pillTab()).toBe(active);
    expect(active!.classList.contains('has-pill')).toBe(true);

    // 悬停另一个页签：指示器整体移过去（而不是多出一枚），当前页签同时失去高亮
    const other = [...nav.querySelectorAll<HTMLElement>('.deck-tab')].find((t) => t !== active)!;
    fireEvent.mouseEnter(other);
    expect(pills()).toHaveLength(1);
    expect(pillTab()).toBe(other);
    expect(other.classList.contains('has-pill')).toBe(true);
    expect(active!.classList.contains('has-pill')).toBe(false);
    // 悬停不再铺色底，避免「药丸 + 色块」两处指示
    expect(other.style.background).toBe('');

    // 移出导航：指示器回到当前页签
    fireEvent.mouseLeave(nav);
    expect(pills()).toHaveLength(1);
    expect(pillTab()).toBe(active);
    expect(active!.classList.contains('has-pill')).toBe(true);
  });
});

describe('顶栏课程入口的页签指示器', () => {
  it('顶栏只有一枚指示器：跟着悬停项移动，移出后回到当前项，不铺静态色底', () => {
    const view = show();
    const nav = view.container.querySelector<HTMLElement>('.topbar .deck-tabs')!;
    expect(nav).not.toBeNull();
    const pills = () => [...nav.querySelectorAll('.deck-tab-pill')];
    const pillTab = () => {
      const pill = pills()[0];
      if (!pill) return null;
      const target = pill.getAttribute('data-pill-for');
      return (
        [...nav.querySelectorAll<HTMLElement>('.deck-tab')].find(
          (t) => t.getAttribute('data-pill-target') === target,
        ) ?? null
      );
    };

    // 当前项可能是 <button>（知识清单）而非路由链接，所以以指示器初始落点为准
    const active = pillTab();
    expect(active).not.toBeNull();
    expect(pills()).toHaveLength(1);

    // 悬停另一项：指示器移过去，且只有一枚
    const other = [...nav.querySelectorAll<HTMLElement>('.deck-tab')].find((t) => t !== active)!;
    fireEvent.mouseEnter(other);
    expect(pills()).toHaveLength(1);
    expect(pillTab()).toBe(other);
    expect(other.classList.contains('has-pill')).toBe(true);
    expect(active!.classList.contains('has-pill')).toBe(false);
    // 不再用静态色底做第二处指示
    expect(other.style.background).toBe('');

    fireEvent.mouseLeave(nav);
    expect(pills()).toHaveLength(1);
    expect(pillTab()).toBe(active);
  });
});

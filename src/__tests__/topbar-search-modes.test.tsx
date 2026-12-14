// @vitest-environment jsdom
/**
 * 顶栏搜索的归属：只有一个入口，且永远不是重复的那一个。
 *
 * 布局约定：
 * - 电脑 / 平板：搜索框在左栏顶部（NavRail 的 .nav-rail-search），顶栏不放搜索。
 * - 手机 / 平板竖屏（≤1020px，左栏收进抽屉）：左栏不可见，顶栏留一枚搜索按钮，
 *   点了打开全屏面板。
 *
 * 回归：`.topbar-search-btn` 起初只写了裸类名的 `display:none`，压不过
 * `.topbar-ctl` 的 `inline-flex`，导致搜索框和搜索按钮同时出现；
 * 后来又一度出现过「顶栏搜索框 + 左栏搜索框」两份。
 *
 * jsdom 没有布局层、不跑媒体查询，这里断言的是结构契约——顶栏里只能有按钮、
 * 不能有搜索框；按钮必须带 .topbar-ctl，display:none 才压得过它。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LayoutPrefsProvider } from '../lib/layoutPrefs';
import { TocProvider } from '../lib/toc';
import TopBar from '../components/TopBar';

const TABS = [
  { to: '/x', full: '总目录', short: '目录', active: true, tip: '课程首页' },
  { to: '/x/practice', full: '在线练习', short: '练习', active: false, tip: '在线练习' },
];

const INDEX = [{ kind: '章节', unit: null, unitTitle: '首页', sectionId: 'a', text: 'a' }] as never;

beforeEach(() => {
  localStorage.clear();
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
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = (searchIndex: unknown[]) =>
  render(
    <MemoryRouter>
      <LayoutPrefsProvider>
        <TocProvider>
          <TopBar
            courseName="测试课"
            courseBase="/x"
            courseTip="测试课"
            tabs={TABS}
            searchIndex={searchIndex as never}
            searchLinkTo={() => '/x'}
            onOpenSidebar={() => {}}
          />
        </TocProvider>
      </LayoutPrefsProvider>
    </MemoryRouter>,
  );

describe('顶栏搜索只留手机端那枚按钮', () => {
  it('有索引时顶栏渲染搜索按钮', () => {
    const { container } = show(INDEX);
    expect(container.querySelector('button.topbar-search-btn')).not.toBeNull();
  });

  it('顶栏不再渲染搜索框（搜索框在左栏顶部）', () => {
    const { container } = show(INDEX);
    // 顶栏里出现 .search-box 就说明同一页面有两个搜索入口
    expect(container.querySelector('.topbar .search-box')).toBeNull();
    expect(container.querySelector('.topbar-search-field')).toBeNull();
  });

  it('搜索按钮带 .topbar-ctl，display:none 才压得过它的 inline-flex', () => {
    const { container } = show(INDEX);
    const btn = container.querySelector('.topbar-search-btn')!;
    // 这条类名是桌面端隐藏按钮的唯一依据，少了它按钮会与左栏搜索框同时出现
    expect(btn.classList.contains('topbar-ctl')).toBe(true);
    expect(btn.classList.contains('nav-pill')).toBe(true);
  });

  it('没有可检索索引时按钮也不出现', () => {
    const { container } = show([]);
    expect(container.querySelector('.topbar-search-btn')).toBeNull();
  });

  it('面板默认关闭', () => {
    show(INDEX);
    expect(document.querySelector('.mobile-search-panel')).toBeNull();
  });
});

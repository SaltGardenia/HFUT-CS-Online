// @vitest-environment jsdom
/**
 * 侧栏折叠的往返契约。
 *
 * 回归的是这样一个真实 bug：折叠按钮原本放在 `.nav-rail` / `.toc-rail` 内部，
 * 而收起时整个栏被 `display: none`，按钮跟着消失，用户再也展不回来。
 * jsdom 没有布局层，无法断言「可见」，所以这里断言的是结构契约：
 * 收起后折叠按钮仍在文档里、aria-expanded 为 false，点一下能回到展开。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEffect, useRef } from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LayoutPrefsProvider } from '../lib/layoutPrefs';
import { TocProvider, useToc } from '../lib/toc';
import { NavRail, TocRail } from '../components/Sidebar';
import type { CourseTab } from '../components/TopBar';

const TABS: CourseTab[] = [
  { to: '/x', full: '总目录', short: '目录', active: true, tip: '课程首页' },
  { to: '/x/chapter/1', full: '第1章', short: '1', active: false, tip: '第一章' },
];

/** 右栏的「本页内容」由页面通过 useToc 上报；这里在挂载时塞一份。
 * 不能在渲染期调用 report——那会触发父组件 setState，形成无限渲染；
 * 也不能依赖 report（它每次渲染都是新引用），只在挂载时跑一次。 */
function SeedToc() {
  const { report } = useToc();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    report([{ id: 'a', text: '1. 第一节', level: 2 }], () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.navRail;
  delete document.documentElement.dataset.tocRail;
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Element.prototype.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const showNav = () =>
  render(
    <MemoryRouter>
      <LayoutPrefsProvider>
        <TocProvider>
          <NavRail tabs={TABS} />
        </TocProvider>
      </LayoutPrefsProvider>
    </MemoryRouter>,
  );

const showToc = () =>
  render(
    <MemoryRouter>
      <LayoutPrefsProvider>
        <TocProvider>
          <SeedToc />
          <TocRail />
        </TocProvider>
      </LayoutPrefsProvider>
    </MemoryRouter>,
  );

describe('侧栏折叠可以往返', () => {
  it('左栏收起后折叠按钮仍在，且能再展开', () => {
    const view = showNav();
    const toggle = () => view.container.querySelector<HTMLElement>('[data-rail-toggle="nav"]')!;

    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(toggle());

    // 关键断言：收起后按钮还在（旧实现里整栏 display:none，按钮一起消失）
    const collapsed = view.container.querySelector<HTMLElement>('[data-rail-toggle="nav"]');
    expect(collapsed).not.toBeNull();
    expect(collapsed!.getAttribute('aria-expanded')).toBe('false');
    // 内容让位
    expect(view.container.querySelector('.nav-rail-body')).toBeNull();

    fireEvent.click(collapsed!);
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(view.container.querySelector('.nav-rail-body')).not.toBeNull();
  });

  it('右栏收起后折叠按钮仍在，且能再展开', () => {
    const view = showToc();
    const toggle = () => view.container.querySelector<HTMLElement>('[data-rail-toggle="toc"]')!;

    expect(toggle()).not.toBeNull();
    fireEvent.click(toggle());

    const collapsed = view.container.querySelector<HTMLElement>('[data-rail-toggle="toc"]');
    expect(collapsed).not.toBeNull();
    expect(collapsed!.getAttribute('aria-expanded')).toBe('false');
    expect(view.container.querySelector('.toc-rail-body')).toBeNull();

    fireEvent.click(collapsed!);
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(view.container.querySelector('.toc-rail-body')).not.toBeNull();
  });
});

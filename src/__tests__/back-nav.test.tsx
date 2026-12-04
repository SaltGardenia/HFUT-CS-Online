// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import BackNav from '../components/BackNav';
import { recordHistoryEntry, resetHistoryPathMemory } from '../lib/navigationHistory';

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
  resetHistoryPathMemory();
  window.history.replaceState({ idx: 0 }, '');
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetHistoryPathMemory();
});

/** 把当前 pathname 与这一跳的导航类型（PUSH / POP）渲染出来，便于区分「压栈」与「退历史」 */
function Probe() {
  const location = useLocation();
  const type = useNavigationType();
  return (
    <span data-testid="where">
      {location.pathname}|{type}
    </span>
  );
}

function show(entries: string[], index = entries.length - 1) {
  const view = render(
    <MemoryRouter initialEntries={entries} initialIndex={index}>
      <BackNav />
      <Probe />
      <Routes>
        <Route path="*" element={<div />} />
      </Routes>
    </MemoryRouter>,
  );
  const where = () => view.getByTestId('where').textContent;
  const up = () => view.container.querySelector<HTMLButtonElement>('.topbar-up')!;
  const back = () => view.container.querySelector<HTMLButtonElement>('.topbar-back')!;
  return { view, where, up, back };
}

describe('顶栏两枚返回胶囊', () => {
  it('首页：层级返回不可用，说明已在站点首页', () => {
    const { up } = show(['/']);
    expect(up().disabled).toBe(true);
    expect(up().getAttribute('aria-label')).toBe('已在站点首页');
  });

  it('深层页面：层级返回可用，说明返回上一级', () => {
    const { up } = show(['/net', '/net/deck/ch1']);
    expect(up().disabled).toBe(false);
    expect(up().getAttribute('aria-label')).toBe('返回上一级');
  });

  it('上一步不是父页面时，层级返回把父级页面压进历史', () => {
    const { up, where } = show(['/net/practice/paper-2024', '/net/deck/ch1']);
    fireEvent.click(up());
    expect(where()).toBe('/net|PUSH');
  });

  it('上一步恰好就是父页面时直接退历史，不重复压栈', () => {
    // 让「历史栈」记下：序号 1 是 /net，序号 2 是当前章节页
    window.history.replaceState({ ...window.history.state, idx: 1 }, '');
    recordHistoryEntry({ pathname: '/net', search: '', hash: '' });
    window.history.replaceState({ ...window.history.state, idx: 2 }, '');
    recordHistoryEntry({ pathname: '/net/deck/ch1', search: '', hash: '' });

    const { up, where } = show(['/', '/net', '/net/deck/ch1']);
    fireEvent.click(up());
    expect(where()).toBe('/net|POP');
  });

  it('两枚胶囊的悬停提示：左边是返回上一级（点名目的地），右边是后退并说明可长按', () => {
    window.history.replaceState({ idx: 2 }, '');
    const { up, back } = show(['/', '/net', '/net/deck/ch1']);
    expect(up().getAttribute('title')).toBe('返回：计算机网络');
    expect(back().getAttribute('title')).toContain('后退');
    expect(back().getAttribute('title')).toContain('按住查看最近记录');
    expect(back().getAttribute('aria-haspopup')).toBe('menu');
  });

  it('后退键轻按后退一步', () => {
    window.history.replaceState({ idx: 2 }, '');
    const { back, where } = show(['/', '/net', '/net/deck/ch1']);
    fireEvent.click(back());
    expect(where()).toBe('/net|POP');
  });

  it('后退键长按弹出最近记录，松开不后退，点条目退到那一步', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], now: 1_700_000_000_000 });
    // 历史栈：0 首页 → 1 计网总目录 → 2 第1章 → 3 第2章（当前）
    for (const [idx, pathname, state] of [
      [0, '/', '站点首页'],
      [1, '/net', '计算机网络 · 总目录'],
      [2, '/net/deck/ch1', '计算机网络 · 第 1 章 概述'],
      [3, '/net/deck/ch2', '计算机网络 · 第 2 章 物理层'],
    ] as const) {
      window.history.replaceState({ idx }, '');
      recordHistoryEntry({ pathname, state });
    }

    const { view, back, where } = show(['/', '/net', '/net/deck/ch1', '/net/deck/ch2']);
    expect(back().disabled).toBe(false);
    window.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, detail: 1 }));
    fireEvent.pointerDown(back(), { button: 0, detail: 1, pointerType: 'mouse' });
    act(() => {
      vi.advanceTimersByTime(520);
    });


    const items = Array.from(view.container.querySelectorAll<HTMLButtonElement>('.history-item'));
    expect(items.map((i) => i.textContent)).toEqual([
      '计算机网络 · 第 1 章 概述',
      '计算机网络 · 总目录',
      '站点首页',
    ]);
    // 最近一条加粗标出
    expect(items[0].classList.contains('nearest')).toBe(true);
    // 弹出菜单后松开：这次不算后退（随后浏览器补的 click 落在按键上，不改变页面）
    fireEvent.pointerUp(back(), { button: 0, pointerType: 'mouse' });
    expect(where()).toBe('/net/deck/ch2|POP');

    fireEvent.click(items[1]); // 回到计网总目录，跨两步
    expect(where()).toBe('/net|POP');
    expect(view.container.querySelector('.history-menu')).toBeNull();
    vi.useRealTimers();
  });

  it('后退键按住不足时长：按普通单击后退', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], now: 1_700_000_000_000 });
    window.history.replaceState({ idx: 2 }, '');
    const { back, where } = show(['/', '/net', '/net/deck/ch1']);
    fireEvent.pointerDown(back(), { button: 0, detail: 1, pointerType: 'mouse' });
    vi.advanceTimersByTime(200);
    fireEvent.pointerUp(back(), { button: 0, pointerType: 'mouse' });
    fireEvent.click(back());
    expect(where()).toBe('/net|POP');
    vi.useRealTimers();
  });

  it('后退键在首条历史里置灰；有历史时点按退回上一步', () => {
    const first = show(['/net/deck/ch1']);
    expect(first.back().disabled).toBe(true);
    first.view.unmount();

    window.history.replaceState({ idx: 2 }, '');
    const second = show(['/', '/net/deck/ch1']);
    fireEvent.click(second.back());
    expect(second.where()).toBe('/|POP');
  });
});

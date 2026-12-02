// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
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

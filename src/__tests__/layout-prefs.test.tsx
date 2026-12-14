// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import {
  LayoutPrefsProvider,
  NAV_RAIL_KEY,
  TOC_RAIL_KEY,
  useLayoutPrefs,
} from '../lib/layoutPrefs';

/** 把 context 摊平成可断言的 DOM，避免测试依赖真实侧栏布局 */
function Probe() {
  const { navRail, tocRail, toggleNavRail, toggleTocRail } = useLayoutPrefs();
  return (
    <div>
      <span data-testid="nav">{navRail}</span>
      <span data-testid="toc">{tocRail}</span>
      <button type="button" onClick={toggleNavRail}>toggle-nav</button>
      <button type="button" onClick={toggleTocRail}>toggle-toc</button>
    </div>
  );
}

const show = () =>
  render(
    <LayoutPrefsProvider>
      <Probe />
    </LayoutPrefsProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.navRail;
  delete document.documentElement.dataset.tocRail;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.navRail;
  delete document.documentElement.dataset.tocRail;
});

describe('LayoutPrefs', () => {
  it('默认两侧栏都展开', () => {
    const view = show();
    expect(view.getByTestId('nav').textContent).toBe('shown');
    expect(view.getByTestId('toc').textContent).toBe('shown');
    expect(document.documentElement.dataset.navRail).toBe('shown');
    expect(document.documentElement.dataset.tocRail).toBe('shown');
  });

  it('两栏各自独立切换，互不影响', () => {
    const view = show();
    fireEvent.click(view.getByText('toggle-nav'));

    expect(view.getByTestId('nav').textContent).toBe('hidden');
    expect(view.getByTestId('toc').textContent).toBe('shown');
    // 样式钩子跟着同步
    expect(document.documentElement.dataset.navRail).toBe('hidden');
    expect(document.documentElement.dataset.tocRail).toBe('shown');

    fireEvent.click(view.getByText('toggle-toc'));
    expect(view.getByTestId('nav').textContent).toBe('hidden');
    expect(view.getByTestId('toc').textContent).toBe('hidden');
  });

  it('切换结果写进 localStorage，重挂载后恢复', () => {
    const first = show();
    fireEvent.click(first.getByText('toggle-toc'));
    expect(localStorage.getItem(TOC_RAIL_KEY)).toBe('hidden');
    expect(localStorage.getItem(NAV_RAIL_KEY)).toBe('shown');
    cleanup();

    const second = show();
    expect(second.getByTestId('toc').textContent).toBe('hidden');
    expect(second.getByTestId('nav').textContent).toBe('shown');
  });

  it('localStorage 里是脏值时退回默认展开', () => {
    localStorage.setItem(NAV_RAIL_KEY, 'whatever');
    localStorage.setItem(TOC_RAIL_KEY, '');
    const view = show();
    expect(view.getByTestId('nav').textContent).toBe('shown');
    expect(view.getByTestId('toc').textContent).toBe('shown');
  });

  it('localStorage 抛异常时不崩，按默认展开', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const view = show();
    expect(view.getByTestId('nav').textContent).toBe('shown');
    spy.mockRestore();
  });
});

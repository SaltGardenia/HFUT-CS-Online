// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';

beforeEach(() => {
  // motion 的 useReducedMotion 与滚动行为都会读 matchMedia；jsdom 没有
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
  vi.restoreAllMocks();
});

const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader />
    </MemoryRouter>,
  );

describe('站点顶栏品牌胶囊', () => {
  it('已在首页时点击回到顶部', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const view = show('/');
    fireEvent.click(view.getByText('HFUT-CS-Online'));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('不在首页时照常导航回首页', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const view = show('/ds');
    fireEvent.click(view.getByText('HFUT-CS-Online'));
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

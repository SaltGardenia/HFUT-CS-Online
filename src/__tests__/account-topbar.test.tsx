// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AccountPage from '../pages/AccountPage';
import { resetHistoryPathMemory } from '../lib/navigationHistory';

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

describe('账号设置页顶栏', () => {
  it('左上角与课程页同构：层级返回 + 历史后退 + 页面名，共三枚胶囊', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/', '/account']} initialIndex={1}>
        <AccountPage />
      </MemoryRouter>,
    );
    const left = container.querySelector('.hub-topbar-left');
    expect(left).not.toBeNull();
    // 三枚胶囊：层级返回 / 历史后退 / 页面名。顶栏按钮改用液态玻璃组件后，
    // 页面名是 GlassButton 包住的 Link（.topbar-glass），返回键是 GlassButton
    const pills = left!.querySelectorAll('.topbar-glass, [data-glass-host]');
    expect(pills.length).toBeGreaterThanOrEqual(3);

    const [backNav, title] = Array.from(left!.children) as HTMLElement[];
    // 两枚返回胶囊套在 .back-nav 里（后退键与长按历史菜单共用一个定位框）
    expect(backNav.classList.contains('back-nav')).toBe(true);
    const up = backNav.querySelector<HTMLButtonElement>('.topbar-up')!;
    const back = backNav.querySelector('.topbar-back');
    expect(up).not.toBeNull();
    expect(back).not.toBeNull();
    expect(title.classList.contains('topbar-title')).toBe(true);
    expect(title.querySelector('[data-glass-host]')).not.toBeNull();
    // 标题胶囊不再自带返回箭头，图标只出现在两枚返回胶囊里
    expect(title.querySelector('svg')).toBeNull();
    expect(title.textContent?.trim()).toBe('账号设置');

    // 账号设置的上一级就是站点首页，因此层级返回可用
    expect((up as HTMLButtonElement).disabled).toBe(false);
    expect(up.getAttribute('aria-label')).toBe('返回上一级');
  });
});
